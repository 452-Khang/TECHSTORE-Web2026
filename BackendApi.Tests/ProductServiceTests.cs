using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace BackendApi.Tests;

public partial class ProductServiceTests : IDisposable
{
    private readonly SqliteConnection _connection;
    private readonly TestAppDbContext _db;
    private readonly ProductService _service;

    public ProductServiceTests()
    {
        _connection = new SqliteConnection("DataSource=:memory:");
        _connection.Open();
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite(_connection).Options;
        _db = new TestAppDbContext(options);
        _db.Database.EnsureCreated();
        _service = new ProductService(_db);
    }

    private async Task<long> AddCategoryAsync()
    {
        var category = new Category { Name = "Laptop", Slug = "laptop" };
        _db.Categories.Add(category);
        await _db.SaveChangesAsync();
        return category.Id;
    }

    [Fact]
    public async Task Create_Valid_CreatesProduct()
    {
        var categoryId = await AddCategoryAsync();
        var result = await _service.CreateAsync(new ProductUpsertRequest(
            "MacBook Air M3", "Apple", "Laptop mỏng nhẹ", categoryId,
            250000m, 10, true));

        Assert.Null(result.Error);
        Assert.NotNull(result.Data);
        Assert.Equal("MacBook Air M3", result.Data!.Name);
        Assert.Equal("Laptop", result.Data.CategoryName);
        Assert.Equal(1, await _db.Products.CountAsync());
    }

    [Fact]
    public async Task Create_NegativeStock_IsRejected()
    {
        var categoryId = await AddCategoryAsync();
        var result = await _service.CreateAsync(new ProductUpsertRequest(
            "Laptop test", "Apple", null, categoryId, 150000, -2));
        Assert.Equal("invalid_stock_quantity", result.Error);
        Assert.Empty(await _db.Products.ToListAsync());
    }

    [Fact]
    public async Task Visibility_CanHideAndShow()
    {
        var categoryId = await AddCategoryAsync();
        var created = await _service.CreateAsync(new ProductUpsertRequest(
            "Laptop test", "Apple", null, categoryId, 150000, 5));
        var result = await _service.SetVisibilityAsync(created.Data!.Id, false);
        Assert.Null(result.Error);
        Assert.False(result.Data!.IsVisible);
        Assert.False((await _db.Products.FindAsync(created.Data.Id))!.IsVisible);
    }

    [Fact]
    public async Task Delete_ProductInCart_IsBlocked()
    {
        var categoryId = await AddCategoryAsync();
        var created = await _service.CreateAsync(new ProductUpsertRequest(
            "Laptop test", "Apple", null, categoryId, 150000, 5));
        var user = new User
        {
            FullName = "Người mua thử",
            Email = "customer-tm12@example.local",
            PasswordHash = "hashed",
            Role = "customer"
        };
        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        _db.CartItems.Add(new CartItem { UserId = user.Id, ProductId = created.Data!.Id, Quantity = 1 });
        await _db.SaveChangesAsync();

        Assert.Equal("has_cart", await _service.DeleteAsync(created.Data.Id));
        Assert.NotNull(await _db.Products.FindAsync(created.Data.Id));
    }

    public void Dispose()
    {
        _db.Dispose();
        _connection.Dispose();
    }
}
