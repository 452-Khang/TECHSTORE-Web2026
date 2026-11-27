using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Services;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Tests;

public partial class ProductServiceTests
{
    private const string Thumbnail = "/images/products/front.jpg";
    private static readonly string[] SecondaryPaths = [
        "/images/products/back.jpg", "/images/products/side.jpg", "/images/products/detail.jpg"
    ];

    [Fact]
    public async Task Images_ThreeSecondaryPathsPersistAsOrderedRowsAndReachAllResponses()
    {
        var categoryId = await AddCategoryAsync();
        var created = await _service.CreateAsync(new ProductUpsertRequest(
            "Gallery laptop", "Brand", null, categoryId, 1000, 5,
            ImagePath: Thumbnail, ImagesUrl: SecondaryPaths));
        Assert.Null(created.Error);
        var id = created.Data!.Id;
        var slug = created.Data.Slug;
        _db.ChangeTracker.Clear();
        var stored = await _db.ProductImages.Where(image => image.ProductId == id)
            .OrderBy(image => image.SortOrder).ToListAsync();
        Assert.Equal(SecondaryPaths, stored.Select(image => image.ImageUrl));
        Assert.Equal(new[] { 1, 2, 3 }, stored.Select(image => image.SortOrder));
        Assert.Equal(Thumbnail, (await _db.Products.FindAsync(id))!.ImagePath);
        var expected = new[] { Thumbnail }.Concat(SecondaryPaths).ToArray();
        var admin = (await _service.GetByIdAsync(id))!;
        Assert.Equal(SecondaryPaths, admin.ImagesUrl);
        Assert.Equal(expected, admin.Images);
        Assert.Equal(expected, Assert.Single((await _service.GetPageAsync(new())).Items).Images);
        var catalog = new CatalogService(_db);
        Assert.Equal(SecondaryPaths, (await catalog.GetProductAsync(id))!.ImagesUrl);
        Assert.Equal(expected, (await catalog.GetProductBySlugAsync(slug))!.Images);
        Assert.Equal(expected, Assert.Single((await catalog.SearchAsync(new())).Items).Images);
        Assert.Equal(expected, Assert.Single((await catalog.GetHomeAsync()).NewestProducts).Images);
    }

    [Fact]
    public async Task Images_SortOrderIsPreservedAndThumbnailIsNotDuplicated()
    {
        var product = await CatalogProductAsync(await AddCategoryAsync(), "Ordered gallery");
        product.ImagePath = Thumbnail;
        _db.ProductImages.AddRange(
            new ProductImage { ProductId = product.Id, ImageUrl = SecondaryPaths[0], SortOrder = 3 },
            new ProductImage { ProductId = product.Id, ImageUrl = SecondaryPaths[1], SortOrder = 1 },
            new ProductImage { ProductId = product.Id, ImageUrl = Thumbnail, SortOrder = 2 });
        await _db.SaveChangesAsync();
        _db.ChangeTracker.Clear();
        var result = (await new CatalogService(_db).GetProductAsync(product.Id))!;
        Assert.Equal(new[] { Thumbnail, SecondaryPaths[1], SecondaryPaths[0] }, result.Images);
    }

    [Fact]
    public async Task Images_ExistingThumbnailWorksWithoutGalleryRow()
    {
        var product = await CatalogProductAsync(await AddCategoryAsync(), "Legacy image");
        product.ImagePath = Thumbnail;
        await _db.SaveChangesAsync();
        var result = (await _service.GetByIdAsync(product.Id))!;
        Assert.Empty(result.ImagesUrl);
        Assert.Equal(new[] { Thumbnail }, result.Images);
        product.ImagePath = null;
        await _db.SaveChangesAsync();
        Assert.Empty((await new CatalogService(_db).GetProductAsync(product.Id))!.Images);
    }

    [Fact]
    public async Task Images_OmittedListPreservesGallery_ExplicitListReplacesOrClearsOnlySecondaryImages()
    {
        var categoryId = await AddCategoryAsync();
        var request = new ProductUpsertRequest("Gallery", "Brand", null, categoryId, 1000, 5);
        var created = await _service.CreateAsync(request with { ImagePath = Thumbnail, ImagesUrl = SecondaryPaths });
        var id = created.Data!.Id;
        _db.ChangeTracker.Clear();
        var edited = await _service.UpdateAsync(id, request with { Name = "Renamed gallery" });
        Assert.Equal(SecondaryPaths, edited.Data!.ImagesUrl);
        var replaced = await _service.UpdateAsync(id, request with { ImagesUrl = [SecondaryPaths[2], SecondaryPaths[0]] });
        Assert.Null(replaced.Error);
        Assert.Equal(new[] { SecondaryPaths[2], SecondaryPaths[0] }, replaced.Data!.ImagesUrl);
        Assert.Equal(Thumbnail, replaced.Data.ImagePath);
        Assert.Equal(2, await _db.ProductImages.CountAsync(image => image.ProductId == id));
        var cleared = await _service.UpdateAsync(id, request with { ImagesUrl = [] });
        Assert.Null(cleared.Error);
        Assert.Empty(cleared.Data!.ImagesUrl);
        Assert.Equal(new[] { Thumbnail }, cleared.Data.Images);
        Assert.False(await _db.ProductImages.AnyAsync(image => image.ProductId == id));
    }

    [Fact]
    public async Task Images_InvalidSecondaryListsAreRejectedWithoutCreatingProducts()
    {
        var categoryId = await AddCategoryAsync();
        var request = new ProductUpsertRequest("Gallery", "Brand", null, categoryId, 1000, 5);
        IReadOnlyList<string>[] invalid = [
            [.. SecondaryPaths, "/images/products/fourth-secondary.jpg"],
            [" "], [null!], [new string('a', 501)], [SecondaryPaths[0], SecondaryPaths[0]]
        ];
        foreach (var paths in invalid)
            Assert.Equal("invalid_images", (await _service.CreateAsync(request with { ImagesUrl = paths })).Error);
        Assert.Empty(await _db.Products.ToListAsync());
    }

    [Fact]
    public async Task Images_ThumbnailUploadPreservesSecondaryImages()
    {
        var created = await _service.CreateAsync(new ProductUpsertRequest(
            "Gallery", "Brand", null, await AddCategoryAsync(), 1000, 5,
            ImagePath: Thumbnail, ImagesUrl: SecondaryPaths));
        _db.ChangeTracker.Clear();
        var updated = await _service.SetImageAsync(created.Data!.Id, "/images/products/new-front.jpg");
        Assert.Null(updated.Error);
        Assert.Equal(SecondaryPaths, updated.Data!.ImagesUrl);
        Assert.Equal(new[] { "/images/products/new-front.jpg" }.Concat(SecondaryPaths), updated.Data.Images);
        Assert.Equal(SecondaryPaths.Length, await _db.ProductImages.CountAsync());
    }

    [Fact]
    public async Task Images_DeleteProductAlsoDeletesItsGallery()
    {
        var created = await _service.CreateAsync(new ProductUpsertRequest(
            "Gallery", "Brand", null, await AddCategoryAsync(), 1000, 5, ImagesUrl: SecondaryPaths));
        _db.ChangeTracker.Clear();
        Assert.Null(await _service.DeleteAsync(created.Data!.Id));
        Assert.Empty(await _db.ProductImages.ToListAsync());
        Assert.Empty(await _db.Products.ToListAsync());
    }

    [Fact]
    public async Task Images_EqualSortOrdersUseImageIdAsTieBreaker()
    {
        var product = await CatalogProductAsync(await AddCategoryAsync(), "Gallery with equal sort orders");
        _db.ProductImages.Add(new ProductImage { ProductId = product.Id, ImageUrl = SecondaryPaths[1] });
        await _db.SaveChangesAsync();
        _db.ProductImages.Add(new ProductImage { ProductId = product.Id, ImageUrl = SecondaryPaths[0] });
        await _db.SaveChangesAsync();
        var result = (await new CatalogService(_db).GetProductAsync(product.Id))!;
        Assert.Equal(new[] { SecondaryPaths[1], SecondaryPaths[0] }, result.ImagesUrl);
    }
}
