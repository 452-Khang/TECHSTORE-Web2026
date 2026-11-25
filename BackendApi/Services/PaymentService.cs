using System.Globalization;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services;

public sealed class PaymentService(AppDbContext context, IConfiguration configuration)
{
    public const decimal MinimumVnpayAmount = 5000;
    private static readonly TimeSpan PaymentWindow = TimeSpan.FromMinutes(15);

    public bool IsVnpayAvailable =>
        !string.IsNullOrWhiteSpace(configuration["Vnpay:TmnCode"])
        && !string.IsNullOrWhiteSpace(configuration["Vnpay:HashSecret"])
        && Uri.TryCreate(configuration["Vnpay:BaseUrl"], UriKind.Absolute, out var gateway)
        && gateway.Scheme == Uri.UriSchemeHttps
        && Uri.TryCreate(configuration["Vnpay:ReturnUrl"], UriKind.Absolute, out var returnUrl)
        && returnUrl.Scheme is "https" or "http";

    public async Task<(PaymentUrlResponse? Data, string? Error)> CreateVnpayUrlAsync(long userId,
        long orderId, string ipAddress, CancellationToken cancellationToken = default)
    {
        if (!IsVnpayAvailable) return (null, "unavailable");
        var order = await context.Orders.AsNoTracking()
            .SingleOrDefaultAsync(o => o.Id == orderId && o.UserId == userId, cancellationToken);
        if (order == null) return (null, "order_not_found");
        if (order.TotalAmount < MinimumVnpayAmount) return (null, "amount_too_small");

        await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);
        // Lock the order while selecting or creating its active payment.
        var changed = await context.Orders
            .Where(o => o.Id == orderId && o.PaymentMethod == "VNPAY"
                && (o.Status == OrderStatus.Pending || o.Status == OrderStatus.LegacyPending)
                && (o.PaymentStatus == "unpaid" || o.PaymentStatus == "failed" || o.PaymentStatus == "pending"))
            .ExecuteUpdateAsync(s => s
                .SetProperty(o => o.PaymentStatus, "pending")
                .SetProperty(o => o.UpdatedAt, DateTime.UtcNow), cancellationToken);
        if (changed == 0) return (null, "not_payable");

        var now = DateTimeOffset.FromUnixTimeSeconds(DateTimeOffset.UtcNow.ToUnixTimeSeconds()).UtcDateTime;
        var payment = await context.Payments.FirstOrDefaultAsync(p => p.OrderId == orderId && p.Provider == "VNPAY"
            && p.Status == "pending" && p.GatewayRequestId != null && p.GatewayRequestId.Length == 32, cancellationToken);
        if (payment != null && payment.CreatedAt + PaymentWindow <= now)
            return (null, "awaiting_confirmation");
        if (payment == null)
        {
            payment = new Payment
            {
                OrderId = orderId,
                Provider = "VNPAY",
                Amount = (long)order.TotalAmount,
                GatewayRequestId = Guid.NewGuid().ToString("N"),
                CreatedAt = now,
                UpdatedAt = now
            };
            context.Payments.Add(payment);
            await context.SaveChangesAsync(cancellationToken);
        }
        await transaction.CommitAsync(cancellationToken);

        var gatewayTime = payment.CreatedAt.AddHours(7);
        var parameters = new SortedDictionary<string, string>(StringComparer.Ordinal)
        {
            ["vnp_Amount"] = GatewayAmount(payment.Amount),
            ["vnp_Command"] = "pay",
            ["vnp_CreateDate"] = gatewayTime.ToString("yyyyMMddHHmmss", CultureInfo.InvariantCulture),
            ["vnp_ExpireDate"] = (gatewayTime + PaymentWindow).ToString("yyyyMMddHHmmss", CultureInfo.InvariantCulture),
            ["vnp_CurrCode"] = "VND",
            ["vnp_IpAddr"] = ipAddress,
            ["vnp_Locale"] = "vn",
            ["vnp_OrderInfo"] = $"Thanh toan don hang {order.OrderCode}",
            ["vnp_OrderType"] = "other",
            ["vnp_ReturnUrl"] = configuration["Vnpay:ReturnUrl"]!,
            ["vnp_TmnCode"] = configuration["Vnpay:TmnCode"]!,
            ["vnp_TxnRef"] = payment.GatewayRequestId!,
            ["vnp_Version"] = "2.1.0"
        };
        var data = BuildQuery(parameters);
        return (new PaymentUrlResponse($"{configuration["Vnpay:BaseUrl"]}?{data}&vnp_SecureHash={Sign(data)}"), null);
    }

    public async Task<(string Code, long? OrderId)> HandleVnpayCallbackAsync(
        IQueryCollection query, bool updatePayment, CancellationToken cancellationToken)
    {
        if (!IsVnpayAvailable) return ("99", null);
        var parameters = new SortedDictionary<string, string>(StringComparer.Ordinal);
        foreach (var field in query.Where(p => p.Key.StartsWith("vnp_", StringComparison.Ordinal)))
        {
            if (field.Value.Count != 1) return ("97", null);
            if (field.Key is not ("vnp_SecureHash" or "vnp_SecureHashType") && !string.IsNullOrEmpty(field.Value[0]))
                parameters[field.Key] = field.Value[0]!;
        }

        var received = Encoding.ASCII.GetBytes(query["vnp_SecureHash"].ToString().ToLowerInvariant());
        var expected = Encoding.ASCII.GetBytes(Sign(BuildQuery(parameters)));
        if (!CryptographicOperations.FixedTimeEquals(received, expected)
            || query["vnp_TmnCode"].ToString() != configuration["Vnpay:TmnCode"])
            return ("97", null);

        var reference = query["vnp_TxnRef"].ToString();
        if (!Guid.TryParseExact(reference, "N", out _)) return ("01", null);
        var payment = await context.Payments.AsNoTracking()
            .Where(p => p.Provider == "VNPAY" && p.GatewayRequestId == reference && p.Order!.PaymentMethod == "VNPAY")
            .Select(p => new { p.Id, p.OrderId, p.Amount, p.Status, p.Order!.TotalAmount })
            .SingleOrDefaultAsync(cancellationToken);
        if (payment == null) return ("01", null);
        if (query["vnp_Amount"].ToString() != GatewayAmount(payment.Amount) || payment.Amount != payment.TotalAmount)
            return ("04", null);

        // The browser return can identify the order. Only the server notification changes its payment status.
        if (!updatePayment) return ("00", payment.OrderId);
        if (payment.Status != "pending") return ("02", payment.OrderId);

        var responseCode = query["vnp_ResponseCode"].ToString();
        var transactionStatus = query["vnp_TransactionStatus"].ToString();
        var succeeded = responseCode == "00" && transactionStatus == "00";
        var transactionNo = query["vnp_TransactionNo"].ToString();
        if (responseCode.Length != 2 || transactionStatus.Length != 2
            || (succeeded && (transactionNo.Length is < 1 or > 100 || transactionNo == "0")))
            return ("99", null);

        await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);
        var now = DateTime.UtcNow;
        var orderChanged = await context.Orders
            .Where(o => o.Id == payment.OrderId && o.PaymentMethod == "VNPAY" && o.PaymentStatus == "pending"
                && (o.Status == OrderStatus.Pending || o.Status == OrderStatus.LegacyPending))
            .ExecuteUpdateAsync(s => s
                .SetProperty(o => o.PaymentStatus, succeeded ? "paid" : "failed")
                .SetProperty(o => o.UpdatedAt, now), cancellationToken);
        if (orderChanged == 0) return ("02", payment.OrderId);
        var paymentChanged = await context.Payments.Where(p => p.Id == payment.Id && p.Status == "pending")
            .ExecuteUpdateAsync(s => s
                .SetProperty(p => p.Status, succeeded ? "success" : "failed")
                .SetProperty(p => p.GatewayTransactionId, succeeded ? transactionNo : null)
                .SetProperty(p => p.PaidAt, succeeded ? now : (DateTime?)null)
                .SetProperty(p => p.UpdatedAt, now), cancellationToken);
        if (paymentChanged == 0) return ("02", payment.OrderId);

        await transaction.CommitAsync(cancellationToken);
        return ("00", payment.OrderId);
    }

    private static string GatewayAmount(long amount) => (amount * 100m).ToString("0", CultureInfo.InvariantCulture);

    private static string BuildQuery(SortedDictionary<string, string> parameters) =>
        string.Join("&", parameters.Select(p => $"{WebUtility.UrlEncode(p.Key)}={WebUtility.UrlEncode(p.Value)}"));

    private string Sign(string data) => Convert.ToHexString(
        HMACSHA512.HashData(Encoding.UTF8.GetBytes(configuration["Vnpay:HashSecret"]!), Encoding.UTF8.GetBytes(data)))
        .ToLowerInvariant();
}
