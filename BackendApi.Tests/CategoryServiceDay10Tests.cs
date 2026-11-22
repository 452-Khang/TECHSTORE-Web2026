using BackendApi.Data;
using BackendApi.Models;
using BackendApi.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace BackendApi.Tests;

/// <summary>
/// TV4 - Ngày 10 (TM-11): bảo toàn dữ liệu khi xóa danh mục.
/// SQLite in-memory dùng cho unit test, không kết nối SQL Server thật.
/// </summary>
public sealed class CategoryServiceDay10Tests : IDisposable
{
    private readonly SqliteConnection _connection = new("DataSource=:memory:");
    private readonly TestAppDbContext _db;
    private readonly CategoryService _service;

    public CategoryServiceDay10Tests()
    {
        _connection.Open();
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite(_connection)
            .Options;
        _db = new TestAppDbContext(options);
        _db.Database.EnsureCreated();
        _service = new CategoryService(_db);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Delete_CategoryWithProduct_IsRejected_AndDataIsPreserved(bool isVisible)
    {
        // Kiểm tra cả sản phẩm hiển thị và sản phẩm đang ẩn.
        var created = await _service.CreateAsync(new CategoryRequest("Laptop", "laptop"));
        Assert.Null(created.Error);
        var categoryId = created.Data!.Id;

        var product = new Product
        {
            Name = "Laptop thử nghiệm",
            Slug = "laptop-thu-nghiem",
            CategoryId = categoryId,
            Price = 1000000m,
            StockQuantity = 0,
            IsVisible = isVisible
        };
        _db.Products.Add(product);
        await _db.SaveChangesAsync();

        var error = await _service.DeleteAsync(categoryId);

        Assert.Equal("has_products", error);
        // Bỏ tracking để kiểm tra dữ liệu thật trong SQLite sau khi service từ chối.
        _db.ChangeTracker.Clear();
        Assert.NotNull(await _db.Categories.AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == categoryId));
        var remaining = await _db.Products.AsNoTracking()
            .SingleAsync(p => p.Id == product.Id);
        Assert.Equal(categoryId, remaining.CategoryId);
        Assert.Equal(isVisible, remaining.IsVisible);
    }

    [Fact]
    public async Task Delete_EmptyCategory_RemovesOnlyThatCategory()
    {
        var toDelete = await _service.CreateAsync(new CategoryRequest("Laptop", "laptop"));
        var keep = await _service.CreateAsync(new CategoryRequest("Điện thoại", "dien-thoai"));
        Assert.Null(toDelete.Error);
        Assert.Null(keep.Error);

        var result = await _service.DeleteAsync(toDelete.Data!.Id);

        Assert.Null(result);
        _db.ChangeTracker.Clear();
        Assert.Null(await _db.Categories.AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == toDelete.Data.Id));
        Assert.NotNull(await _db.Categories.AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == keep.Data!.Id));
        Assert.Equal(1, await _db.Categories.CountAsync());
    }

    [Fact]
    public async Task Delete_NonexistentCategory_ReturnsNotFound()
    {
        var result = await _service.DeleteAsync(999999L);

        Assert.Equal("not_found", result);
        Assert.Equal(0, await _db.Categories.CountAsync());
    }

    public void Dispose()
    {
        _db.Dispose();
        _connection.Dispose();
    }
}
