using BackendApi.Data;
using BackendApi.Models;
using BackendApi.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Tests;

public class AdminUserServiceTests : IDisposable
{
    private readonly SqliteConnection _connection;
    private readonly TestAppDbContext _context;
    private readonly AdminUserService _service;

    public AdminUserServiceTests()
    {
        _connection = new SqliteConnection("DataSource=:memory:");
        _connection.Open();
        var options = new DbContextOptionsBuilder<AppDbContext>().UseSqlite(_connection).Options;
        _context = new TestAppDbContext(options);
        _context.Database.EnsureCreated();
        _service = new AdminUserService(_context);
    }

    [Fact]
    public async Task ListAsync_FiltersEmailAndPaginatesOnServer()
    {
        for (var i = 1; i <= 15; i++)
        {
            _context.Users.Add(new User
            {
                FullName = $"Người dùng {i}",
                Email = i % 2 == 0 ? $"even{i}@techstore.vn" : $"other{i}@example.com",
                PasswordHash = "hashed",
                Role = "customer",
                CreatedAt = new DateTime(2026, 1, 1).AddMinutes(i)
            });
        }
        await _context.SaveChangesAsync();

        var page1 = await _service.ListAsync("techstore", 1, 5);
        var page2 = await _service.ListAsync("techstore", 2, 5);

        Assert.Equal(7, page1.TotalCount);
        Assert.Equal(5, page1.Items.Count);
        Assert.All(page1.Items, user => Assert.Contains("techstore", user.Email));
        Assert.Equal(2, page2.Items.Count);
        Assert.Equal(5, page1.PageSize);
    }

    [Fact]
    public async Task SetLockedAsync_LocksCustomerAndUnlocksIt()
    {
        var user = new User
        {
            FullName = "Khách hàng Test",
            Email = "customer@techstore.vn",
            PasswordHash = "hashed",
            Role = "customer",
            CreatedAt = DateTime.UtcNow
        };
        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        var locked = await _service.SetLockedAsync(user.Id, true);
        Assert.True(locked!.IsLocked);
        Assert.Equal("locked", locked.Role);

        var unlocked = await _service.SetLockedAsync(user.Id, false);
        Assert.False(unlocked!.IsLocked);
        Assert.Equal("customer", unlocked.Role);
    }

    [Fact]
    public async Task SetLockedAsync_CannotLockAdmin()
    {
        var admin = new User
        {
            FullName = "Quản trị",
            Email = "admin@techstore.vn",
            PasswordHash = "hashed",
            Role = "admin",
            CreatedAt = DateTime.UtcNow
        };
        _context.Users.Add(admin);
        await _context.SaveChangesAsync();

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.SetLockedAsync(admin.Id, true));
    }

    public void Dispose()
    {
        _context.Dispose();
        _connection.Dispose();
    }
}
