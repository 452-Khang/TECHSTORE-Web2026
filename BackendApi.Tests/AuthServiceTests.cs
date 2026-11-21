using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Repositories;
using BackendApi.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Configuration;
using Xunit;

namespace BackendApi.Tests
{
    public class AuthServiceTests : IDisposable
    {
        private readonly SqliteConnection _connection;
        private readonly TestAppDbContext _context;
        private readonly AuthService _authService;

        public AuthServiceTests()
        {
            _connection = new SqliteConnection("DataSource=:memory:");
            _connection.Open();

            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseSqlite(_connection)
                .Options;

            _context = new TestAppDbContext(options);
            _context.Database.EnsureCreated();

            var userRepository = new UserRepository(_context);
            var configuration = new ConfigurationBuilder()
                .AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["JwtSettings:SecretKey"] = "TechStore2026_SuperSecretKey_JwtAuth_Minimum32Chars!",
                    ["JwtSettings:Issuer"] = "TechStoreBackendApi",
                    ["JwtSettings:Audience"] = "TechStoreFrontend",
                    ["JwtSettings:ExpiryMinutes"] = "120"
                })
                .Build();
            var memoryCache = new MemoryCache(new MemoryCacheOptions());

            _authService = new AuthService(userRepository, configuration, memoryCache);
        }

        // UNIT TEST 1 (TM-04): Đăng ký email trùng bị từ chối
        [Fact]
        public async Task RegisterAsync_DuplicateEmail_ReturnsFailure()
        {
            // Arrange: Tạo sẵn 1 tài khoản trong DB
            _context.Users.Add(new User
            {
                FullName = "Người Dùng Cũ",
                Email = "duplicate@techstore.vn",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password123@"),
                Role = "customer",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            });
            await _context.SaveChangesAsync();

            var dto = new RegisterRequestDto
            {
                FullName = "Người Dùng Mới",
                Email = "  DUPLICATE@techstore.vn ", // Cố tình nhập hoa & khoảng trắng để kiểm tra chuẩn hóa email
                Password = "Password123@",
                Phone = "0901234567"
            };

            // Act
            var result = await _authService.RegisterAsync(dto);

            // Assert
            Assert.False(result.Success);
            Assert.Null(result.Data);
            Assert.Contains("đã được sử dụng", result.Message);
            Assert.Equal(1, await _context.Users.CountAsync());
        }

        // UNIT TEST 2 (TM-04): Đăng nhập tài khoản bị khóa bị từ chối
        [Fact]
        public async Task LoginAsync_LockedAccount_ReturnsFailure()
        {
            // Arrange: Tạo tài khoản có IsActive = false (bị khóa)
            _context.Users.Add(new User
            {
                FullName = "Tài Khoản Bị Khóa",
                Email = "locked@techstore.vn",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password123@"),
                Role = "customer",
                IsActive = false,
                CreatedAt = DateTime.UtcNow
            });
            await _context.SaveChangesAsync();

            var dto = new LoginRequestDto
            {
                Email = "locked@techstore.vn",
                Password = "Password123@"
            };

            // Act
            var result = await _authService.LoginAsync(dto);

            // Assert
            Assert.False(result.Success);
            Assert.Null(result.Data);
            Assert.Contains("bị khóa", result.Message);
        }

        public void Dispose()
        {
            _context.Dispose();
            _connection.Dispose();
        }
    }
}