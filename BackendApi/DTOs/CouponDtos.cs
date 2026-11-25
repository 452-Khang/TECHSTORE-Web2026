using System.ComponentModel.DataAnnotations;

namespace BackendApi.DTOs;

public sealed record CouponDto(
    long Id, string Code, string? Description, string DiscountType, int DiscountValue,
    long MinOrderAmount, long? MaxDiscountAmount, DateTime StartsAt, DateTime ExpiresAt,
    int? UsageLimit, bool IsActive);

public sealed class CreateCouponRequest
{
    [Required, MaxLength(40)] public string Code { get; set; } = string.Empty;
    [MaxLength(255)] public string? Description { get; set; }
    [Required, RegularExpression("^(percent|fixed)$")]
    public string DiscountType { get; set; } = "fixed";
    [Range(1, 100)] public int DiscountValue { get; set; }
    [Range(0, 999999999999)] public long MinOrderAmount { get; set; }
    [Range(0, 999999999999)] public long? MaxDiscountAmount { get; set; }
    public DateTime StartsAt { get; set; } = DateTime.UtcNow;
    public DateTime ExpiresAt { get; set; } = DateTime.UtcNow.AddDays(30);
    [Range(1, int.MaxValue)] public int? UsageLimit { get; set; }
    public bool IsActive { get; set; } = true;
}

public sealed class UpdateCouponRequest
{
    [Required, MaxLength(40)] public string Code { get; set; } = string.Empty;
    [MaxLength(255)] public string? Description { get; set; }
    [Required, RegularExpression("^(percent|fixed)$")]
    public string DiscountType { get; set; } = "fixed";
    [Range(1, 100)] public int DiscountValue { get; set; }
    [Range(0, 999999999999)] public long MinOrderAmount { get; set; }
    [Range(0, 999999999999)] public long? MaxDiscountAmount { get; set; }
    public DateTime StartsAt { get; set; } = DateTime.UtcNow;
    public DateTime ExpiresAt { get; set; } = DateTime.UtcNow.AddDays(30);
    [Range(1, int.MaxValue)] public int? UsageLimit { get; set; }
    public bool IsActive { get; set; } = true;
}

public sealed record CheckCouponRequest(
    [Required, StringLength(40)] string Code,
    [Range(typeof(decimal), "0", "99999999999999.99", ParseLimitsInInvariantCulture = true)] decimal Subtotal);
public sealed record CheckCouponResponse(string Code, decimal DiscountAmount, decimal TotalAmount);
