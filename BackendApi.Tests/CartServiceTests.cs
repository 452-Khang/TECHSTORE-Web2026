using BackendApi.Data;
using BackendApi.Models;
using BackendApi.Repositories;
using BackendApi.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace BackendApi.Tests;

public class CartServiceTests : IDisposable
{
    private readonly SqliteConnection _connection;
    private readonly TestAppDbContext _context;
    private readonly CartService _service;

    public CartServiceTests()
    {
        _connection = new SqliteConnection("DataSource=:memory:");
        _connection.Open();
        var options = new DbContextOptionsBuilder<AppDbContext>().UseSqlite(_connection).Options;
        _context = new TestAppDbContext(options);
        _context.Database.EnsureCreated();
        _service = new CartService(new CartRepository(_context));
    }

    private async Task<(User user, Product product)> SeedAsync(long stock = 5, bool visible = true)
    {
        var category = new Category { Name = "Tai nghe", Slug = "tai-nghe" };
        var user = new User
        {
            FullName = "Nguyễn Văn Test", Email = "cart@techstore.vn",
            PasswordHash = "hashed_password", Role = "customer"
        };
        _context.AddRange(category, user);
        await _context.SaveChangesAsync();

        var product = new Product
        {
            CategoryId = category.Id, Name = "Tai nghe Sony", Slug = "tai-nghe-sony",
            Price = 5_490_000, StockQuantity = stock, IsVisible = visible
        };
        _context.Products.Add(product);
        await _context.SaveChangesAsync();
        return (user, product);
    }

    [Fact]
    public async Task AddAsync_ThemHopLe_TaoMotDongTrongGio()
    {
        var (user, product) = await SeedAsync();
        var cart = await _service.AddAsync(user.Id, product.Id, 2);

        var item = Assert.Single(cart.Items);
        Assert.Equal(2, item.Quantity);
    }

    [Fact]
    public async Task AddAsync_VuotTonKho_BiTuChoiVaGioKhongDoi()
    {
        var (user, product) = await SeedAsync(stock: 5);

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.AddAsync(user.Id, product.Id, 6));

        Assert.Empty((await _service.GetCartAsync(user.Id)).Items);
    }

    [Fact]
    public async Task AddAsync_CungSanPhamHaiLan_CongDonVaKhongVuotTon()
    {
        var (user, product) = await SeedAsync(stock: 5);
        await _service.AddAsync(user.Id, product.Id, 2);
        var cart = await _service.AddAsync(user.Id, product.Id, 3);

        Assert.Equal(5, Assert.Single(cart.Items).Quantity);
        await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.AddAsync(user.Id, product.Id, 1));
    }

    [Fact]
    public async Task AddAsync_SanPhamDaAn_BiTuChoi()
    {
        var (user, product) = await SeedAsync(visible: false);
        await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.AddAsync(user.Id, product.Id, 1));
    }

    [Fact]
    public async Task UpdateQuantityAsync_VuotTonKho_BiTuChoiVaSoLuongGiuNguyen()
    {
        var (user, product) = await SeedAsync(stock: 5);
        await _service.AddAsync(user.Id, product.Id, 1);

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.UpdateQuantityAsync(user.Id, product.Id, 6));

        Assert.Equal(1, Assert.Single((await _service.GetCartAsync(user.Id)).Items).Quantity);
    }

    [Fact]
    public async Task GetCartAsync_TinhDungTongTienKhongKhuyenMai()
    {
        var (user, product) = await SeedAsync();
        await _service.AddAsync(user.Id, product.Id, 2);

        var cart = await _service.GetCartAsync(user.Id);
        Assert.Equal(10_980_000m, cart.TotalAmount);
        Assert.Equal(2, cart.TotalQuantity);
    }

    [Fact]
    public async Task RemoveAsync_XoaDongKhoiGio()
    {
        var (user, product) = await SeedAsync();
        await _service.AddAsync(user.Id, product.Id, 1);

        var cart = await _service.RemoveAsync(user.Id, product.Id);
        Assert.Empty(cart.Items);
    }

    public void Dispose()
    {
        _context.Dispose();
        _connection.Dispose();
    }
}