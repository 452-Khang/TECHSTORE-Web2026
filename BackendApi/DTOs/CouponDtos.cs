using System.ComponentModel.DataAnnotations;

namespace BackendApi.DTOs;

public sealed record CouponDto(
    long Id, string Code, string? Description, string DiscountType, int DiscountValue,
    long MinOrderAmount, long? MaxDiscountAmount, DateTime StartsAt, DateTime ExpiresAt,
    int? UsageLimit, bool IsActive);

public abstract class CouponUpsertRequest : IValidatableObject
{
    [Required, MaxLength(40)] public string Code { get; set; } = string.Empty;
    [MaxLength(255)] public string? Description { get; set; }
    [Required, RegularExpression("^(percent|fixed)$")]
    public string DiscountType { get; set; } = "fixed";
    [Range(1, int.MaxValue, ErrorMessage = "Mức giảm phải là số nguyên dương không vượt quá 2.147.483.647.")]
    public int DiscountValue { get; set; }
    [Range(0, 999999999999)] public long MinOrderAmount { get; set; }
    [Range(0, 999999999999)] public long? MaxDiscountAmount { get; set; }
    public DateTime StartsAt { get; set; } = DateTime.UtcNow;
    public DateTime ExpiresAt { get; set; } = DateTime.UtcNow.AddDays(30);
    [Range(1, int.MaxValue)] public int? UsageLimit { get; set; }
    public bool IsActive { get; set; } = true;

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (DiscountType == "percent" && DiscountValue > 100)
            yield return new ValidationResult("Mức giảm theo phần trăm phải từ 1 đến 100%.", [nameof(DiscountValue)]);
    }
}

public sealed class CreateCouponRequest : CouponUpsertRequest { }
public sealed class UpdateCouponRequest : CouponUpsertRequest { }

public sealed record CheckCouponRequest(
    [property: Required, StringLength(40)] string Code,
    [property: Range(typeof(decimal), "0", "99999999999999.99", ParseLimitsInInvariantCulture = true)] decimal Subtotal);
public sealed record CheckCouponResponse(string Code, decimal DiscountAmount, decimal TotalAmount);
