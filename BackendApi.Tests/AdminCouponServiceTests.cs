using System.ComponentModel.DataAnnotations;
using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Tests;

public sealed class AdminCouponServiceTests : IDisposable
{
    private readonly SqliteConnection _connection = new("DataSource=:memory:");
    private readonly TestAppDbContext _db;
    private readonly CouponService _service;

    public AdminCouponServiceTests()
    {
        _connection.Open();
        _db = new TestAppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseSqlite(_connection).Options);
        _db.Database.EnsureCreated();
        _service = new CouponService(_db);
    }

    private static CreateCouponRequest Request(string code = "TECH50K") => new()
    {
        Code = code, Description = "Ưu đãi", DiscountType = "fixed", DiscountValue = 50000,
        MinOrderAmount = 300000, StartsAt = DateTime.UtcNow.AddDays(-1), ExpiresAt = DateTime.UtcNow.AddDays(1)
    };

    [Theory]
    [InlineData("fixed", 50000, true)]
    [InlineData("fixed", int.MaxValue, true)]
    [InlineData("percent", 100, true)]
    [InlineData("percent", 101, false)]
    [InlineData("fixed", 0, false)]
    public void CreateAndUpdate_ValidateDiscountAccordingToType(string type, int value, bool expected)
    {
        foreach (CouponUpsertRequest request in new CouponUpsertRequest[] { Request(), new UpdateCouponRequest { Code = "TEST" } })
        {
            request.DiscountType = type; request.DiscountValue = value;
            var errors = new List<ValidationResult>();
            Assert.Equal(expected, Validator.TryValidateObject(request, new ValidationContext(request), errors, true));
            if (!expected) Assert.Contains(errors, error => error.MemberNames.Contains(nameof(request.DiscountValue)));
        }
    }

    [Fact]
    public async Task AdminCrud_ChangesCustomerEligibilityAndSoftDeletesCoupon()
    {
        var created = await _service.CreateAsync(Request(" tech50k "));
        Assert.Null(created.Error);
        Assert.Equal("TECH50K", created.Data!.Code);
        Assert.Single(await _service.GetAllAsync());
        var checkedCoupon = await _service.CheckAsync(new CheckCouponRequest("TECH50K", 500000));
        Assert.Equal(50000m, checkedCoupon.Data!.DiscountAmount);
        Assert.Equal(450000m, checkedCoupon.Data.TotalAmount);

        var values = new UpdateCouponRequest { Code = "TECH50K", DiscountType = "percent", DiscountValue = 20,
            MinOrderAmount = 300000, MaxDiscountAmount = 60000, UsageLimit = 20,
            StartsAt = DateTime.UtcNow.AddDays(-1), ExpiresAt = DateTime.UtcNow.AddDays(1), IsActive = false };
        Assert.Null((await _service.UpdateAsync(created.Data.Id, values)).Error);
        Assert.Equal("invalid_coupon", (await _service.CheckAsync(new CheckCouponRequest("TECH50K", 500000))).Error);
        values.IsActive = true;
        Assert.Null((await _service.UpdateAsync(created.Data.Id, values)).Error);
        Assert.Equal(60000m, (await _service.CheckAsync(new CheckCouponRequest("TECH50K", 500000))).Data!.DiscountAmount);

        Assert.Null(await _service.DeleteAsync(created.Data.Id));
        Assert.Empty(await _service.GetAllAsync());
        var saved = await _db.Coupons.SingleAsync();
        Assert.True(saved.IsDeleted);
        Assert.False(saved.IsActive);
        Assert.Equal("invalid_coupon", (await _service.CheckAsync(new CheckCouponRequest("TECH50K", 500000))).Error);
        Assert.Equal("not_found", await _service.DeleteAsync(created.Data.Id));
    }

    [Fact]
    public async Task DuplicateCodeAndInvalidDates_DoNotChangeSavedCoupon()
    {
        var created = (await _service.CreateAsync(Request())).Data!;
        Assert.Equal("duplicate_code", (await _service.CreateAsync(Request(" tech50k "))).Error);
        var invalid = Request("NEWCODE"); invalid.ExpiresAt = invalid.StartsAt;
        Assert.Equal("invalid_dates", (await _service.CreateAsync(invalid)).Error);
        await _service.CreateAsync(Request("OTHER"));
        var edit = new UpdateCouponRequest { Code = "OTHER", DiscountValue = 10,
            StartsAt = DateTime.UtcNow, ExpiresAt = DateTime.UtcNow.AddDays(1) };
        Assert.Equal("duplicate_code", (await _service.UpdateAsync(created.Id, edit)).Error);
        Assert.Equal("TECH50K", (await _db.Coupons.FindAsync(created.Id))!.Code);
        Assert.Equal(2, (await _service.GetAllAsync()).Count);
    }

    public void Dispose() { _db.Dispose(); _connection.Dispose(); }
}
