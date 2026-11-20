using BackendApi.Data;
using BackendApi.Models;
using BackendApi.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace BackendApi.Tests;

public sealed class AdminCategoryValidationTests : IDisposable
{
    private readonly SqliteConnection _connection = new("DataSource=:memory:");
    private readonly TestAppDbContext _db;
    private readonly CategoryService _service;

    public AdminCategoryValidationTests()
    {
        _connection.Open();
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite(_connection).Options;
        _db = new TestAppDbContext(options);
        _db.Database.EnsureCreated();
        _service = new CategoryService(_db);
    }

    [Theory]
    [InlineData(null, "invalid_name")]
    [InlineData("  ", "invalid_name")]
    public async Task Create_EmptyName_IsRejected(string? name, string error)
    {
        Assert.Equal(error, (await _service.CreateAsync(new CategoryRequest(name, null))).Error);
        Assert.Empty(await _db.Categories.ToListAsync());
    }

    [Fact]
    public async Task Create_LongNameAndInvalidSlug_AreRejected()
    {
        Assert.Equal("invalid_name", (await _service.CreateAsync(
            new CategoryRequest(new string('A', 101), null))).Error);
        Assert.Equal("invalid_slug", (await _service.CreateAsync(
            new CategoryRequest("Phụ kiện", "---"))).Error);
    }

    [Fact]
    public async Task Create_DuplicateNameOrSlug_IsRejected()
    {
        Assert.Null((await _service.CreateAsync(new CategoryRequest("Laptop", "laptop"))).Error);
        Assert.Equal("duplicate_name", (await _service.CreateAsync(
            new CategoryRequest("  LAPTOP ", "laptop-khac"))).Error);
        Assert.Equal("duplicate_slug", (await _service.CreateAsync(
            new CategoryRequest("Máy tính", "laptop"))).Error);
        Assert.Single(await _db.Categories.ToListAsync());
    }

    [Fact]
    public async Task Delete_CategoryWithProduct_IsRejected()
    {
        var category = (await _service.CreateAsync(
            new CategoryRequest("Laptop", null))).Data!;
        _db.Products.Add(new Product
        {
            CategoryId = category.Id, Name = "Laptop Demo", Slug = "laptop-demo",
            Price = 100m, StockQuantity = 0, IsVisible = false
        });
        await _db.SaveChangesAsync();
        Assert.Equal("has_products", await _service.DeleteAsync(category.Id));
        Assert.NotNull(await _db.Categories.FindAsync(category.Id));
    }

    public void Dispose()
    {
        _db.Dispose();
        _connection.Dispose();
    }
}
