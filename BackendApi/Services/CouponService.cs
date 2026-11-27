using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services;

public sealed class CouponService(AppDbContext context)
{
    public async Task<List<CouponDto>> GetAllAsync(CancellationToken cancellationToken = default) =>
        await context.Coupons.AsNoTracking()
            .Where(c => !c.IsDeleted)
            .OrderByDescending(c => c.CreatedAt)
            .Select(c => ToDto(c))
            .ToListAsync(cancellationToken);

    public async Task<(CouponDto? Data, string? Error)> CreateAsync(CreateCouponRequest request,
        CancellationToken cancellationToken = default)
    {
        var code = request.Code.Trim().ToUpperInvariant();
        if (await context.Coupons.AnyAsync(c => c.Code == code, cancellationToken))
            return (null, "duplicate_code");
        if (request.ExpiresAt <= request.StartsAt) return (null, "invalid_dates");

        var coupon = new Coupon
        {
            Code = code,
            Description = request.Description?.Trim(),
            DiscountType = request.DiscountType.ToLowerInvariant(),
            DiscountValue = request.DiscountValue,
            MinOrderAmount = request.MinOrderAmount,
            MaxDiscountAmount = request.MaxDiscountAmount,
            StartsAt = request.StartsAt,
            ExpiresAt = request.ExpiresAt,
            UsageLimit = request.UsageLimit,
            IsActive = request.IsActive
        };
        context.Coupons.Add(coupon);
        await context.SaveChangesAsync(cancellationToken);
        return (ToDto(coupon), null);
    }

    public async Task<(CouponDto? Data, string? Error)> UpdateAsync(long id, UpdateCouponRequest request,
        CancellationToken cancellationToken = default)
    {
        var coupon = await context.Coupons.SingleOrDefaultAsync(c => c.Id == id && !c.IsDeleted, cancellationToken);
        if (coupon == null) return (null, "not_found");
        var code = request.Code.Trim().ToUpperInvariant();
        if (await context.Coupons.AnyAsync(c => c.Id != id && c.Code == code, cancellationToken))
            return (null, "duplicate_code");
        if (request.ExpiresAt <= request.StartsAt) return (null, "invalid_dates");

        coupon.Code = code;
        coupon.Description = request.Description?.Trim();
        coupon.DiscountType = request.DiscountType.ToLowerInvariant();
        coupon.DiscountValue = request.DiscountValue;
        coupon.MinOrderAmount = request.MinOrderAmount;
        coupon.MaxDiscountAmount = request.MaxDiscountAmount;
        coupon.StartsAt = request.StartsAt;
        coupon.ExpiresAt = request.ExpiresAt;
        coupon.UsageLimit = request.UsageLimit;
        coupon.IsActive = request.IsActive;
        coupon.UpdatedAt = DateTime.UtcNow;
        await context.SaveChangesAsync(cancellationToken);
        return (ToDto(coupon), null);
    }

    public async Task<string?> DeleteAsync(long id, CancellationToken cancellationToken = default)
    {
        var coupon = await context.Coupons.SingleOrDefaultAsync(c => c.Id == id && !c.IsDeleted, cancellationToken);
        if (coupon == null) return "not_found";
        coupon.IsDeleted = true;
        coupon.IsActive = false;
        coupon.UpdatedAt = DateTime.UtcNow;
        await context.SaveChangesAsync(cancellationToken);
        return null;
    }

    public async Task<(CheckCouponResponse? Data, string? Error)> CheckAsync(CheckCouponRequest request,
        CancellationToken cancellationToken = default)
    {
        var code = request.Code.Trim().ToUpperInvariant();
        var coupon = await context.Coupons.AsNoTracking()
            .SingleOrDefaultAsync(c => c.Code == code && c.IsActive && !c.IsDeleted, cancellationToken);
        if (coupon == null) return (null, "invalid_coupon");
        var now = DateTime.UtcNow;
        if (now < coupon.StartsAt || now > coupon.ExpiresAt) return (null, "coupon_expired");
        if (request.Subtotal < coupon.MinOrderAmount) return (null, "min_order_amount");

        var usedCount = await context.Orders.CountAsync(o => o.CouponId == coupon.Id, cancellationToken);
        if (coupon.UsageLimit.HasValue && usedCount >= coupon.UsageLimit.Value)
            return (null, "usage_limit");

        var discount = CouponDiscount(coupon, request.Subtotal);
        return (new CheckCouponResponse(code, discount, Math.Max(0m, request.Subtotal - discount)), null);
    }

    public static decimal CouponDiscount(Coupon coupon, decimal subtotal)
    {
        decimal discount = coupon.DiscountType == "percent"
            ? subtotal * coupon.DiscountValue / 100m
            : coupon.DiscountValue;
        if (coupon.MaxDiscountAmount.HasValue)
            discount = Math.Min(discount, coupon.MaxDiscountAmount.Value);
        return Math.Min(decimal.Truncate(discount), subtotal);
    }

    private static CouponDto ToDto(Coupon c) => new(c.Id, c.Code, c.Description, c.DiscountType,
        c.DiscountValue, c.MinOrderAmount, c.MaxDiscountAmount, c.StartsAt, c.ExpiresAt,
        c.UsageLimit, c.IsActive);
}
