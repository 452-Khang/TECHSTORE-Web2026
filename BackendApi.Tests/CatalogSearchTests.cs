using System.ComponentModel.DataAnnotations;
using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Services;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Tests;

public partial class ProductServiceTests
{
    private async Task<Product> CatalogProductAsync(long categoryId, string name, decimal price = 100,
        decimal? salePrice = null, string? brand = null, bool visible = true, long stock = 5)
    {
        var product = new Product
        {
            CategoryId = categoryId, Name = name, Slug = Guid.NewGuid().ToString("N"),
            Price = price, SalePrice = salePrice, Brand = brand, IsVisible = visible, StockQuantity = stock
        };
        _db.Products.Add(product);
        await _db.SaveChangesAsync();
        return product;
    }

    [Fact]
    public async Task Catalog_PaginatesFilteredResultsOnServer_WithNoDuplicateOrMissingProducts()
    {
        var categoryId = await AddCategoryAsync();
        var expected = new List<long>();
        for (var index = 0; index < 25; index++)
            expected.Add((await CatalogProductAsync(categoryId, $"Match {index:00}")).Id);
        await CatalogProductAsync(categoryId, "Other product");
        await CatalogProductAsync(categoryId, "Match hidden", visible: false);
        // Equal timestamps must still yield a stable order across page boundaries.
        await _db.Products.ExecuteUpdateAsync(s => s.SetProperty(p => p.CreatedAt, new DateTime(2026, 1, 1)));

        var actual = new List<long>();
        var catalog = new CatalogService(_db);
        for (var page = 1; page <= 3; page++)
        {
            var data = await catalog.SearchAsync(new CatalogQuery { Keyword = "Match", CategoryId = categoryId, Page = page });
            Assert.Equal(25, data.TotalCount);
            Assert.Equal(page, data.Page);
            Assert.Equal(12, data.PageSize);
            Assert.Equal(page == 3 ? 1 : 12, data.Items.Count);
            actual.AddRange(data.Items.Select(product => product.Id));
        }
        Assert.Equal(expected.OrderDescending(), actual);
        Assert.Equal(25, actual.Distinct().Count());
    }

    [Fact]
    public async Task Catalog_CombinesKeywordCategoryAndPriceBeforeCounting()
    {
        var categoryId = await AddCategoryAsync();
        var otherCategory = new Category { Name = "Phone", Slug = "phone" };
        _db.Categories.Add(otherCategory);
        await _db.SaveChangesAsync();
        var matching = await CatalogProductAsync(categoryId, "Laptop matching", 900, 150);
        await CatalogProductAsync(categoryId, "Laptop expensive", 901);
        await CatalogProductAsync(categoryId, "Mouse", 150);
        await CatalogProductAsync(otherCategory.Id, "Laptop other category", 150);
        await CatalogProductAsync(categoryId, "Laptop hidden", 150, visible: false);

        var result = await new CatalogService(_db).SearchAsync(new CatalogQuery
        {
            Keyword = "  Laptop  ", CategoryId = categoryId, MinPrice = 100, MaxPrice = 200
        });
        Assert.Equal(1, result.TotalCount);
        Assert.Equal(matching.Id, Assert.Single(result.Items).Id);
        Assert.Equal(150, result.Items[0].Price);
    }

    [Fact]
    public async Task Catalog_SearchMatchesBrandAsWellAsProductName()
    {
        var categoryId = await AddCategoryAsync();
        var byBrand = await CatalogProductAsync(categoryId, "Wireless device", brand: "Logitech");
        var byName = await CatalogProductAsync(categoryId, "Logitech keyboard");
        await CatalogProductAsync(categoryId, "Unrelated");
        var result = await new CatalogService(_db).SearchAsync(new CatalogQuery { Keyword = "Logitech" });
        Assert.Equal(new[] { byName.Id, byBrand.Id }, result.Items.Select(product => product.Id));
    }

    [Theory]
    [InlineData("%")]
    [InlineData("_")]
    [InlineData("' OR 1=1 --")]
    public async Task Catalog_TreatsSearchCharactersAsLiteralText(string keyword)
    {
        var categoryId = await AddCategoryAsync();
        var matching = await CatalogProductAsync(categoryId, $"Product {keyword} text");
        await CatalogProductAsync(categoryId, "Unrelated product");
        var result = await new CatalogService(_db).SearchAsync(new CatalogQuery { Keyword = keyword });
        Assert.Equal(matching.Id, Assert.Single(result.Items).Id);
    }

    [Fact]
    public async Task Catalog_ZeroPriceIsInclusiveAndStockZeroRemainsVisible()
    {
        var categoryId = await AddCategoryAsync();
        var free = await CatalogProductAsync(categoryId, "Free promotion", 100, 0, stock: 0);
        await CatalogProductAsync(categoryId, "Paid product", 100);
        var result = await new CatalogService(_db).SearchAsync(new CatalogQuery { MinPrice = 0, MaxPrice = 0 });
        var item = Assert.Single(result.Items);
        Assert.Equal(free.Id, item.Id);
        Assert.Equal(0, item.Price);
        Assert.Equal(0, item.StockQuantity);
    }

    [Fact]
    public async Task Catalog_NameSortUsesIdToBreakTies()
    {
        var categoryId = await AddCategoryAsync();
        var z = await CatalogProductAsync(categoryId, "Z");
        var a1 = await CatalogProductAsync(categoryId, "A");
        var a2 = await CatalogProductAsync(categoryId, "A");
        var result = await new CatalogService(_db).SearchAsync(new CatalogQuery { Sort = "name-asc" });
        Assert.Equal(new[] { a1.Id, a2.Id, z.Id }, result.Items.Select(product => product.Id));
    }

    [Fact]
    public async Task Catalog_EmptyAndVeryLargePagesKeepAccurateMetadataWithoutOverflow()
    {
        var catalog = new CatalogService(_db);
        var empty = await catalog.SearchAsync(new CatalogQuery());
        Assert.Empty(empty.Items);
        Assert.Equal(0, empty.TotalCount);
        await CatalogProductAsync(await AddCategoryAsync(), "Product");
        var result = await catalog.SearchAsync(new CatalogQuery { Page = int.MaxValue });
        Assert.Empty(result.Items);
        Assert.Equal(1, result.TotalCount);
        Assert.Equal(int.MaxValue, result.Page);
    }

    [Fact]
    public async Task Catalog_MultipleBrandsMatchExactlyAndCombineWithPriceBeforePagination()
    {
        var categoryId = await AddCategoryAsync();
        for (var index = 0; index < 14; index++)
            await CatalogProductAsync(categoryId, $"Device {index}", 1000, 100, brand: index % 2 == 0 ? "Sony" : "JBL");
        await CatalogProductAsync(categoryId, "Prefix must not match", 100, brand: "SonyPlus");
        await CatalogProductAsync(categoryId, "Too expensive", 500, brand: "Sony");
        await CatalogProductAsync(categoryId, "Hidden", 100, brand: "JBL", visible: false);
        var catalog = new CatalogService(_db);
        var result = await catalog.SearchAsync(new CatalogQuery
        {
            Brands = ["Sony", "JBL"], CategoryId = categoryId, MinPrice = 0, MaxPrice = 100, Page = 2
        });
        Assert.Equal(14, result.TotalCount);
        Assert.Equal(2, result.Items.Count);
        Assert.All(result.Items, product => { Assert.Contains(product.Brand, new[] { "Sony", "JBL" }); Assert.Equal(100, product.Price); });
        var sony = await catalog.SearchAsync(new CatalogQuery { Brands = ["Sony"] });
        Assert.Equal(8, sony.TotalCount);
    }

    [Fact]
    public async Task Catalog_BrandOptionsAreTrimmedUniqueAndExcludeHiddenOrEmptyProducts()
    {
        var categoryId = await AddCategoryAsync();
        await CatalogProductAsync(categoryId, "One", brand: "Sony");
        await CatalogProductAsync(categoryId, "Two", brand: " Sony ");
        await CatalogProductAsync(categoryId, "Three", brand: "Apple");
        await CatalogProductAsync(categoryId, "Hidden", brand: "Hidden Brand", visible: false);
        await CatalogProductAsync(categoryId, "No brand", brand: null);
        await CatalogProductAsync(categoryId, "Whitespace", brand: "  ");
        Assert.Equal(new[] { "Apple", "Sony" }, await new CatalogService(_db).GetBrandsAsync());
    }

    [Fact]
    public void Catalog_QueryRejectsInvalidFiltersAndClientPageSizes()
    {
        var invalid = new CatalogQuery[]
        {
            new() { Keyword = new string('x', 121) }, new() { CategoryId = 0 },
            new() { MinPrice = -1 }, new() { MaxPrice = 10000000000m },
            new() { MinPrice = 20, MaxPrice = 10 }, new() { Page = 0 },
            new() { PageSize = 24 }, new() { Sort = "unknown" },
            new() { Brands = [""] }, new() { Brands = [new string('x', 101)] },
            new() { Brands = Enumerable.Repeat("Sony", 51).ToArray() }
        };
        foreach (var query in invalid)
            Assert.False(Validator.TryValidateObject(query, new ValidationContext(query), [], validateAllProperties: true));
    }
}
