using System.Text.Json;
using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Repositories;
using BackendApi.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Configuration;

namespace BackendApi.Tests;

public class AdminUserServiceTests : IDisposable
{
    private readonly SqliteConnection _connection = new("DataSource=:memory:");
    private readonly TestAppDbContext _db;
    private readonly AdminUserService _service;
    private readonly AuthService _auth;
    private readonly MemoryCache _cache = new(new MemoryCacheOptions());
    private static readonly string PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password123@", workFactor: 4);

    public AdminUserServiceTests()
    {
        _connection.Open();
        _db = new TestAppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseSqlite(_connection).Options);
        _db.Database.EnsureCreated();
        var repository = new UserRepository(_db);
        _service = new AdminUserService(repository);
        _auth = new AuthService(repository, new ConfigurationBuilder().Build(), _cache);
    }

    private async Task<User> AddUserAsync(string email, string role = "customer", bool isActive = true)
    {
        var user = new User
        {
            FullName = "Người dùng kiểm thử", Email = email, Role = role, IsActive = isActive,
            PasswordHash = PasswordHash, Phone = "0900000000", CreatedAt = new DateTime(2026, 1, 1)
        };
        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        _db.ChangeTracker.Clear();
        return user;
    }

    [Fact]
    public async Task List_IncludesActiveAndLockedUsers_WithoutPasswordHashes()
    {
        await AddUserAsync("admin@example.com", "admin");
        await AddUserAsync("locked@example.com", isActive: false);
        var result = await _service.GetUsersAsync(new());

        Assert.Equal(2, result.TotalCount);
        Assert.Contains(result.Items, user => !user.IsActive);
        Assert.Contains(result.Items, user => user.Role == "admin");
        Assert.DoesNotContain("password", JsonSerializer.Serialize(result), StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Search_ByPartialEmail_TrimsWhitespace_IgnoresCase_AndPaginatesMatches()
    {
        await AddUserAsync("First.Match@Example.com");
        var second = await AddUserAsync("second.match@example.com");
        await AddUserAsync("other@example.com");

        var firstPage = await _service.GetUsersAsync(new() { Email = "  MATCH@EXAMPLE  ", PageSize = 1 });
        var secondPage = await _service.GetUsersAsync(new() { Email = "match@example", PageSize = 1, Page = 2 });

        Assert.Equal(2, firstPage.TotalCount);
        Assert.Equal(2, firstPage.TotalPages);
        Assert.Equal(second.Id, Assert.Single(firstPage.Items).Id);
        Assert.NotEqual(Assert.Single(firstPage.Items).Id, Assert.Single(secondPage.Items).Id);
        Assert.Empty((await _service.GetUsersAsync(new() { Email = "không tồn tại" })).Items);
    }

    [Theory]
    [InlineData("%")]
    [InlineData("_")]
    public async Task Search_TreatsWildcardCharactersAsLiteralEmailText(string keyword)
    {
        var expected = await AddUserAsync($"name{keyword}test@example.com");
        await AddUserAsync("nameXtest@example.com");
        var result = await _service.GetUsersAsync(new() { Email = keyword });
        Assert.Equal(expected.Id, Assert.Single(result.Items).Id);
    }

    [Fact]
    public async Task Search_DoesNotMatchFullName_AndHugePageDoesNotOverflow()
    {
        await AddUserAsync("someone@example.com");
        Assert.Empty((await _service.GetUsersAsync(new() { Email = "Người dùng" })).Items);
        var result = await _service.GetUsersAsync(new() { Page = int.MaxValue, PageSize = 100 });
        Assert.Empty(result.Items);
        Assert.Equal(1, result.TotalCount);
    }

    [Theory]
    [InlineData("customer", "/")]
    [InlineData("admin", "/admin")]
    public async Task Lock_BlocksLogin_UnlockRestoresLogin_AndPreservesRole(string role, string redirect)
    {
        var user = await AddUserAsync("managed@example.com", role);
        var login = new LoginRequestDto { Email = user.Email, Password = "Password123@" };
        Assert.True((await _auth.LoginAsync(login)).Success);

        var locked = await _service.SetActiveAsync(user.Id, false, currentAdminId: 999);
        Assert.Null(locked.Error);
        Assert.False(locked.Data!.IsActive);
        _db.ChangeTracker.Clear();
        Assert.False((await _db.Users.SingleAsync()).IsActive);
        var denied = await _auth.LoginAsync(login);
        Assert.False(denied.Success);
        Assert.Null(denied.Data);
        Assert.Contains("bị khóa", denied.Message);

        var unlocked = await _service.SetActiveAsync(user.Id, true, currentAdminId: 999);
        Assert.Null(unlocked.Error);
        Assert.True(unlocked.Data!.IsActive);
        Assert.Equal(role, unlocked.Data.Role);
        _db.ChangeTracker.Clear();
        var restored = await _auth.LoginAsync(login);
        Assert.True(restored.Success);
        Assert.False(string.IsNullOrEmpty(restored.Data!.Token));
        Assert.Equal(redirect, restored.Data.RedirectUrl);
        Assert.Equal(role, restored.Data.User.Role);
    }

    [Fact]
    public async Task Lock_CurrentAdmin_IsRejectedWithoutChangingAccount()
    {
        var admin = await AddUserAsync("admin@example.com", "admin");
        var result = await _service.SetActiveAsync(admin.Id, false, admin.Id);
        Assert.Equal("self_lock", result.Error);
        Assert.True((await _db.Users.SingleAsync()).IsActive);
    }

    [Fact]
    public async Task SetStatus_UnknownUser_ReturnsNotFound()
    {
        Assert.Equal("not_found", (await _service.SetActiveAsync(123, false, 1)).Error);
    }

    [Fact]
    public async Task LockedAccount_WithWrongPassword_UsesGenericCredentialError()
    {
        await AddUserAsync("locked@example.com", isActive: false);
        var result = await _auth.LoginAsync(new() { Email = "locked@example.com", Password = "wrong" });
        Assert.False(result.Success);
        Assert.Equal("Email hoặc mật khẩu không chính xác.", result.Message);
        Assert.Null(result.Data);
    }

    [Fact]
    public async Task NewlyRegisteredUser_IsActive_AndCanLogIn()
    {
        var result = await _auth.RegisterAsync(new()
        {
            FullName = "Tài khoản mới", Email = "new@example.com", Password = "Password123@"
        });
        Assert.True(result.Success);
        _db.ChangeTracker.Clear();
        Assert.True((await _db.Users.SingleAsync()).IsActive);
        Assert.True((await _auth.LoginAsync(new() { Email = "new@example.com", Password = "Password123@" })).Success);
    }

    public void Dispose()
    {
        _db.Dispose();
        _connection.Dispose();
        _cache.Dispose();
    }
}
