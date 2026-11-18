namespace BackendApi.Services;

public static class OrderStatus
{
    public const string Pending = "pending";
    public const string Confirmed = "confirmed";
    public const string Shipping = "shipping";
    public const string Completed = "completed";
    public const string Cancelled = "cancelled";

    // OrderService hiện ghi "Chờ xác nhận", còn dữ liệu seed dùng mã tiếng Anh.
    public const string LegacyPending = "Chờ xác nhận";

    public static string Normalize(string? status) => status switch
    {
        null or LegacyPending => Pending,
        "Đã xác nhận" => Confirmed,
        "Đang giao" => Shipping,
        "Hoàn thành" => Completed,
        "Đã hủy" => Cancelled,
        _ => status
    };
}