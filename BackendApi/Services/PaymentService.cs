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
    public const string SandboxHost = "sandbox.vnpayment.vn";
    private static readonly TimeSpan PaymentWindow = TimeSpan.FromMinutes(15);

    public bool IsVnpayAvailable =>
        !string.IsNullOrWhiteSpace(configuration["Vnpay:TmnCode"])
        && !string.IsNullOrWhiteSpace(configuration["Vnpay:HashSecret"])
        && Uri.TryCreate(configuration["Vnpay:BaseUrl"], UriKind.Absolute, out var gateway)
        && gateway.Scheme == Uri.UriSchemeHttps
        && gateway.Host == SandboxHost && gateway.IsDefaultPort && gateway.UserInfo.Length == 0
        && gateway.AbsolutePath == "/paymentv2/vpcpay.html" && gateway.Query.Length == 0 && gateway.Fragment.Length == 0
        && Uri.TryCreate(configuration["Vnpay:ReturnUrl"], UriKind.Absolute, out var returnUrl)
        && returnUrl.Scheme is "https" or "http" && returnUrl.UserInfo.Length == 0;

    public string GetStorefrontReturnUrl(long? orderId)
    {
        var configured = configuration["Vnpay:StorefrontUrl"];
        if (string.IsNullOrWhiteSpace(configured) && Uri.TryCreate(configuration["Vnpay:ReturnUrl"], UriKind.Absolute, out var callback))
            configured = callback.GetLeftPart(UriPartial.Authority);
        var path = orderId.HasValue ? $"/don-hang-cua-toi/{orderId}?payment=vnpay" : "/don-hang-cua-toi?payment=unverified";
        return Uri.TryCreate(configured, UriKind.Absolute, out var storefront) && storefront.Scheme is "http" or "https"
            && storefront.UserInfo.Length == 0 ? new Uri(storefront, path).AbsoluteUri : path;
    }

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
            ["vnp_IpAddr"] = NormalizeIpAddress(ipAddress),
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
            || (succeeded && (!long.TryParse(transactionNo, NumberStyles.None, CultureInfo.InvariantCulture, out var parsedTransaction) || parsedTransaction <= 0)))
            return ("99", null);

        // Incomplete/review/refund states do not authorize another payment attempt.
        if (!succeeded && transactionStatus != "02") return ("00", payment.OrderId);
        var applied = await ApplyVnpayResultAsync(payment.Id, payment.OrderId, payment.Amount, succeeded, transactionNo, cancellationToken);
        return (applied ? "00" : "02", payment.OrderId);
    }

    internal async Task<bool> ApplyVnpayResultAsync(long paymentId, long orderId, long amount,
        bool succeeded, string? transactionNo, CancellationToken cancellationToken)
    {
        await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);
        var now = DateTime.UtcNow;
        var orderChanged = await context.Orders
            .Where(o => o.Id == orderId && o.PaymentMethod == "VNPAY" && o.PaymentStatus == "pending" && o.TotalAmount == amount
                && (o.Status == OrderStatus.Pending || o.Status == OrderStatus.LegacyPending))
            .ExecuteUpdateAsync(s => s
                .SetProperty(o => o.PaymentStatus, succeeded ? "paid" : "failed")
                .SetProperty(o => o.UpdatedAt, now), cancellationToken);
        if (orderChanged == 0) return false;
        var paymentChanged = await context.Payments.Where(p => p.Id == paymentId && p.OrderId == orderId && p.Status == "pending" && p.Amount == amount)
            .ExecuteUpdateAsync(s => s
                .SetProperty(p => p.Status, succeeded ? "success" : "failed")
                .SetProperty(p => p.GatewayTransactionId, succeeded ? transactionNo : null)
                .SetProperty(p => p.PaidAt, succeeded ? now : (DateTime?)null)
                .SetProperty(p => p.UpdatedAt, now), cancellationToken);
        if (paymentChanged == 0) return false;

        await transaction.CommitAsync(cancellationToken);
        return true;
    }

    internal static string GatewayAmount(long amount) => (amount * 100m).ToString("0", CultureInfo.InvariantCulture);

    internal static string NormalizeIpAddress(string ip) => IPAddress.TryParse(ip, out var address)
        ? IPAddress.IsLoopback(address) ? "127.0.0.1" : address.IsIPv4MappedToIPv6 ? address.MapToIPv4().ToString() : address.ToString()
        : "127.0.0.1";

    private static string BuildQuery(SortedDictionary<string, string> parameters) =>
        string.Join("&", parameters.Select(p => $"{WebUtility.UrlEncode(p.Key)}={WebUtility.UrlEncode(p.Value)}"));

    private string Sign(string data) => Convert.ToHexString(
        HMACSHA512.HashData(Encoding.UTF8.GetBytes(configuration["Vnpay:HashSecret"]!), Encoding.UTF8.GetBytes(data)))
        .ToLowerInvariant();
}
