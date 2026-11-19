using System.Globalization;
using System.Text.Json;
using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Repositories;
using BackendApi.Services;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Tests;

public partial class ProductServiceTests
{
    private static ProductUpsertRequest Request(long categoryId) =>
        new("Điện thoại Test", "Apple", "Mô tả", categoryId, 1000.99m, 12,
            Slug: "dien-thoai-test", Specifications: JsonSerializer.Deserialize<JsonElement>(
                """{"ram":"8GB","storage":"256GB","ports":["USB-C"]}"""),
            SalePrice: 850.50m, ImagePath: "/images/test.jpg");

    [Fact]
    public async Task Create_NewSchema_RoundTripsAllFields()
    {
        var request = Request(await AddCategoryAsync());
        var result = await _service.CreateAsync(request);
        Assert.Null(result.Error);
        var data = Assert.IsType<AdminProductDto>(result.Data);
        Assert.Equal(request.Name, data.Name);
        Assert.Equal(request.Slug, data.Slug);
        Assert.Equal(request.Brand, data.Brand);
        Assert.Equal(request.Price, data.Price);
        Assert.Equal(request.SalePrice, data.SalePrice);
        Assert.Equal(request.StockQuantity, data.StockQuantity);
        Assert.Equal(request.ImagePath, data.ImagePath);
        Assert.Equal("8GB", data.Specifications!.Value.GetProperty("ram").GetString());
        Assert.Equal(data.CreatedAt, data.UpdatedAt);
    }

    [Theory]
    [InlineData("0")]
    [InlineData("-1")]
    [InlineData("10000000000")]
    [InlineData("1000.999")]
    public async Task Create_InvalidDecimalPrice_IsRejected(string price)
    {
        var request = Request(await AddCategoryAsync()) with
        {
            Price = decimal.Parse(price, CultureInfo.InvariantCulture), SalePrice = null
        };
        Assert.Equal("invalid_price", (await _service.CreateAsync(request)).Error);
        Assert.Empty(await _db.Products.ToListAsync());
    }

    [Theory]
    [InlineData("-0.01")]
    [InlineData("1000.99")]
    [InlineData("1001")]
    [InlineData("850.501")]
    public async Task Create_InvalidSalePrice_IsRejected(string sale)
    {
        var request = Request(await AddCategoryAsync()) with
        {
            SalePrice = decimal.Parse(sale, CultureInfo.InvariantCulture)
        };
        Assert.Equal("invalid_sale_price", (await _service.CreateAsync(request)).Error);
    }

    [Theory]
    [InlineData(-1L)]
    [InlineData(4294967296L)]
    public async Task Create_StockOutsideUnsignedRange_IsRejected(long stock)
    {
        var request = Request(await AddCategoryAsync()) with { StockQuantity = stock };
        Assert.Equal("invalid_stock_quantity", (await _service.CreateAsync(request)).Error);
    }

    [Fact]
    public async Task Create_FullUnsignedStockAndMaximumPrice_AreAccepted()
    {
        var request = Request(await AddCategoryAsync()) with
        {
            Price = 9999999999.99m, SalePrice = null, StockQuantity = uint.MaxValue
        };
        var result = await _service.CreateAsync(request);
        Assert.Null(result.Error);
        Assert.Equal((long)uint.MaxValue, result.Data!.StockQuantity);
    }

    [Fact]
    public async Task Create_DuplicateSlug_IsRejectedWithoutChangingExistingProduct()
    {
        var request = Request(await AddCategoryAsync());
        var created = await _service.CreateAsync(request);
        var duplicate = await _service.CreateAsync(request with { Name = "Different name" });
        Assert.Equal("duplicate_slug", duplicate.Error);
        Assert.Equal(created.Data!.Name, (await _service.GetByIdAsync(created.Data.Id))!.Name);
        Assert.Equal(1, await _db.Products.CountAsync());
    }

    [Fact]
    public async Task Create_MissingSlug_IsGeneratedFromVietnameseName()
    {
        var request = Request(await AddCategoryAsync()) with { Name = "Điện thoại Ánh Dương 256GB", Slug = null };
        var result = await _service.CreateAsync(request);
        Assert.Null(result.Error);
        Assert.Equal("dien-thoai-anh-duong-256gb", result.Data!.Slug);
    }

    [Theory]
    [InlineData("[1,2]")]
    [InlineData("\"8GB\"")]
    [InlineData("true")]
    public async Task Create_SpecificationsMustBeJsonObject(string json)
    {
        var request = Request(await AddCategoryAsync()) with
        {
            Specifications = JsonSerializer.Deserialize<JsonElement>(json)
        };
        Assert.Equal("invalid_specifications", (await _service.CreateAsync(request)).Error);
    }

    [Fact]
    public async Task Create_InvalidCategoryAndOversizedFields_AreRejected()
    {
        var request = Request(await AddCategoryAsync());
        Assert.Equal("invalid_category", (await _service.CreateAsync(request with { CategoryId = long.MaxValue })).Error);
        Assert.Equal("invalid_name", (await _service.CreateAsync(request with { Name = new string('x', 201) })).Error);
        Assert.Equal("invalid_brand", (await _service.CreateAsync(request with { Brand = new string('x', 101) })).Error);
        Assert.Equal("invalid_slug", (await _service.CreateAsync(request with { Slug = new string('x', 221) })).Error);
        Assert.Equal("invalid_image_path", (await _service.CreateAsync(request with { ImagePath = new string('x', 501) })).Error);
    }

    [Fact]
    public async Task Update_PreservesUrlImageAndCreatedAt_AndUpdatesTimestamp()
    {
        var request = Request(await AddCategoryAsync());
        var before = (await _service.CreateAsync(request)).Data!;
        var result = await _service.UpdateAsync(before.Id, request with
        {
            Name = "Renamed phone", Slug = null, ImagePath = null
        });
        Assert.Null(result.Error);
        Assert.Equal(before.Slug, result.Data!.Slug);
        Assert.Equal(before.ImagePath, result.Data.ImagePath);
        Assert.Equal(before.CreatedAt, result.Data.CreatedAt);
        Assert.True(result.Data.UpdatedAt > before.UpdatedAt);
    }

    [Fact]
    public async Task VisibilityAndImage_UpdateTimestamps()
    {
        var before = (await _service.CreateAsync(Request(await AddCategoryAsync()))).Data!;
        var hidden = (await _service.SetVisibilityAsync(before.Id, false)).Data!;
        Assert.False(hidden.IsVisible);
        Assert.True(hidden.UpdatedAt > before.UpdatedAt);
        var image = new string('a', 500);
        var changed = (await _service.SetImageAsync(before.Id, image)).Data!;
        Assert.Equal(image, changed.ImagePath);
        Assert.True(changed.UpdatedAt > hidden.UpdatedAt);
        Assert.Equal("invalid_image_path", (await _service.SetImageAsync(before.Id, image + "a")).Error);
    }

    [Fact]
    public void ExistingAdminJson_BindsToNewFields()
    {
        var options = new JsonSerializerOptions(JsonSerializerDefaults.Web);
        var request = JsonSerializer.Deserialize<ProductUpsertRequest>(
            """{"title":"Laptop","author":"Dell","description":"Test","categoryId":1,"price":900.5,"stock":4,"isActive":false}""",
            options)!;
        Assert.Equal("Laptop", request.Name);
        Assert.Equal("Dell", request.Brand);
        Assert.Equal(4, request.StockQuantity);
        Assert.False(request.IsVisible);
        Assert.False(JsonSerializer.Deserialize<ProductVisibilityRequest>("""{"isActive":false}""", options)!.IsVisible);
    }

    [Fact]
    public async Task Catalog_HidesInvisibleProducts_AndUsesSalePriceForFiltering()
    {
        var request = Request(await AddCategoryAsync());
        var visible = (await _service.CreateAsync(request)).Data!;
        await _service.CreateAsync(request with { Slug = "hidden", IsVisible = false });
        var catalog = new CatalogService(_db);
        var page = await catalog.SearchAsync(new CatalogQuery { MinPrice = 850, MaxPrice = 851 });
        var product = Assert.Single(page.Items);
        Assert.Equal(visible.Id, product.Id);
        Assert.Equal(850.50m, product.Price);
        Assert.Equal(1000.99m, product.OriginalPrice);
        Assert.Equal("8GB", product.Specifications!.Value.GetProperty("ram").GetString());
        Assert.Equal(visible.Id, (await catalog.GetProductBySlugAsync(visible.Slug))!.Id);
        Assert.Null(await catalog.GetProductBySlugAsync("hidden"));
        Assert.Equal(1, page.TotalCount);
    }

    [Fact]
    public async Task Cart_LargeProductId_UsesSalePriceAndRejectsHiddenProducts()
    {
        var categoryId = await AddCategoryAsync();
        var product = new Product
        {
            Id = (long)int.MaxValue + 100, CategoryId = categoryId,
            Name = "Big ID", Slug = "big-id", Price = 1000.99m, SalePrice = 850.50m, StockQuantity = 10
        };
        var user = new User { FullName = "Test", Email = "cart@example.local", PasswordHash = "hashed" };
        _db.AddRange(product, user);
        await _db.SaveChangesAsync();
        var cart = new CartService(new CartRepository(_db));
        var result = await cart.AddAsync(user.Id, product.Id, 2);
        Assert.Equal(product.Id, Assert.Single(result.Items).ProductId);
        Assert.Equal(1701m, result.TotalAmount);
        product.IsVisible = false;
        await _db.SaveChangesAsync();
        await Assert.ThrowsAsync<InvalidOperationException>(() => cart.AddAsync(user.Id, product.Id, 1));
    }

    [Fact]
    public async Task Order_SnapshotsSalePriceAndUpdatesStockTimestamp()
    {
        var categoryId = await AddCategoryAsync();
        var created = (await _service.CreateAsync(Request(categoryId))).Data!;
        var user = new User { FullName = "Test", Email = "order@example.local", PasswordHash = "hashed" };
        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        _db.CartItems.Add(new CartItem { UserId = user.Id, ProductId = created.Id, Quantity = 2 });
        await _db.SaveChangesAsync();
        var order = await new OrderService(_db).PlaceOrderAsync(user.Id, new PlaceOrderRequestDto
        {
            ReceiverName = "Test", ReceiverPhone = "0901234567", ShippingAddress = "Test"
        });
        Assert.Equal(1701m, order.TotalAmount);
        Assert.Equal(850.50m, Assert.Single(order.Items).UnitPrice);
        Assert.Equal(850.50m, (await _db.OrderItems.SingleAsync()).UnitPrice);
        var product = (await _db.Products.FindAsync(created.Id))!;
        Assert.Equal(10, product.StockQuantity);
        Assert.True(product.UpdatedAt > created.UpdatedAt);
    }
}
