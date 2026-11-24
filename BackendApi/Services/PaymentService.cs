using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Web;
using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace BackendApi.Services;

public sealed class PaymentService(AppDbContext context, IConfiguration configuration)
{
    public async Task<(PaymentUrlResponse? Data, string? Error)> CreateVnpayUrlAsync(long userId,
        long orderId, HttpRequest request, CancellationToken cancellationToken = default)
    {
        var order = await context.Orders.SingleOrDefaultAsync(o => o.Id == orderId && o.UserId == userId,
            cancellationToken);
        if (order == null) return (null, "order_not_found");
        if (!string.Equals(order.PaymentStatus, "unpaid", StringComparison.OrdinalIgnoreCase))
            return (null, "already_paid");

        var settings = configuration.GetSection("Vnpay");
        var tmnCode = settings["TmnCode"] ?? string.Empty;
        var hashSecret = settings["HashSecret"] ?? string.Empty;
        var baseUrl = settings["BaseUrl"] ?? "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
        var returnUrl = settings["ReturnUrl"] ?? $"{GetOrigin(request)}/api/payments/vnpay-return";

        var now = DateTime.UtcNow.AddHours(7);
        var parameters = new SortedDictionary<string, string>(StringComparer.Ordinal)
        {
            ["vnp_Amount"] = ((long)(order.TotalAmount * 100m)).ToString(CultureInfo.InvariantCulture),
            ["vnp_Command"] = "pay",
            ["vnp_CreateDate"] = now.ToString("yyyyMMddHHmmss", CultureInfo.InvariantCulture),
            ["vnp_CurrCode"] = "VND",
            ["vnp_IpAddr"] = request.HttpContext.Connection.RemoteIpAddress?.ToString() ?? "127.0.0.1",
            ["vnp_Locale"] = "vn",
            ["vnp_OrderInfo"] = $"Thanh toan don hang {order.OrderCode}",
            ["vnp_OrderType"] = "other",
            ["vnp_ReturnUrl"] = returnUrl,
            ["vnp_TmnCode"] = tmnCode,
            ["vnp_TxnRef"] = order.Id.ToString(CultureInfo.InvariantCulture),
            ["vnp_Version"] = "2.1.0"
        };

        var hashData = BuildQuery(parameters, false);
        var secureHash = HmacSha512(hashSecret, hashData);
        var paymentUrl = $"{baseUrl}?{BuildQuery(parameters, true)}&vnp_SecureHash={secureHash}";

        context.Payments.Add(new Payment
        {
            OrderId = order.Id,
            Provider = "VNPAY",
            Amount = (long)order.TotalAmount,
            Status = "pending",
            GatewayRequestId = $"VNPAY-REQ-{order.Id}-{now:yyyyMMddHHmmss}",
            CreatedAt = now,
            UpdatedAt = now
        });
        await context.SaveChangesAsync(cancellationToken);

        return (new PaymentUrlResponse(paymentUrl), null);
    }

    public async Task<(VnpayCallbackResponse Data, string? Error)> HandleVnpayReturnAsync(
        IQueryCollection query, CancellationToken cancellationToken = default)
    {
        var input = query.Where(p => p.Key.StartsWith("vnp_", StringComparison.OrdinalIgnoreCase)
                && p.Key != "vnp_SecureHash" && p.Key != "vnp_SecureHashType")
            .ToDictionary(p => p.Key, p => p.Value.ToString(), StringComparer.Ordinal);
        var sorted = new SortedDictionary<string, string>(input, StringComparer.Ordinal);
        var hashSecret = configuration["Vnpay:HashSecret"] ?? string.Empty;
        var receivedHash = query["vnp_SecureHash"].ToString();
        var expectedHash = HmacSha512(hashSecret, BuildQuery(sorted, false));

        if (!CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(receivedHash),
                Encoding.UTF8.GetBytes(expectedHash)))
        {
            return (new VnpayCallbackResponse(false, "Chữ ký VNPay không hợp lệ", 0, null,
                query["vnp_ResponseCode"].ToString()), "invalid_signature");
        }

        if (!long.TryParse(query["vnp_TxnRef"].ToString(), out var orderId))
            return (new VnpayCallbackResponse(false, "Mã đơn hàng không hợp lệ", 0, null,
                query["vnp_ResponseCode"].ToString()), "invalid_order");

        var order = await context.Orders.SingleOrDefaultAsync(o => o.Id == orderId, cancellationToken);
        if (order == null)
            return (new VnpayCallbackResponse(false, "Không tìm thấy đơn hàng", orderId, null,
                query["vnp_ResponseCode"].ToString()), "order_not_found");

        var transactionNo = query["vnp_TransactionNo"].ToString();
        if (query["vnp_ResponseCode"].ToString() == "00")
        {
            order.PaymentStatus = "paid";
            order.UpdatedAt = DateTime.UtcNow;

            var payment = await context.Payments
                .Where(p => p.OrderId == orderId && p.Provider == "VNPAY" && p.Status == "pending")
                .OrderByDescending(p => p.Id)
                .FirstOrDefaultAsync(cancellationToken);
            if (payment != null)
            {
                payment.Status = "success";
                payment.GatewayTransactionId = transactionNo;
                payment.PaidAt = DateTime.UtcNow;
                payment.UpdatedAt = DateTime.UtcNow;
            }
            await context.SaveChangesAsync(cancellationToken);

            return (new VnpayCallbackResponse(true, "Thanh toán thành công", orderId,
                transactionNo, "00"), null);
        }

        var failedPayment = await context.Payments
            .Where(p => p.OrderId == orderId && p.Provider == "VNPAY" && p.Status == "pending")
            .OrderByDescending(p => p.Id)
            .FirstOrDefaultAsync(cancellationToken);
        if (failedPayment != null)
        {
            failedPayment.Status = "failed";
            failedPayment.UpdatedAt = DateTime.UtcNow;
            await context.SaveChangesAsync(cancellationToken);
        }

        return (new VnpayCallbackResponse(false, "Thanh toán VNPay không thành công", orderId,
            transactionNo, query["vnp_ResponseCode"].ToString()), null);
    }

    private static string BuildQuery(SortedDictionary<string, string> parameters, bool encode)
    {
        var values = parameters.Select(p => encode
            ? $"{HttpUtility.UrlEncode(p.Key)}={HttpUtility.UrlEncode(p.Value)}"
            : $"{p.Key}={p.Value}");
        return string.Join("&", values);
    }

    private static string HmacSha512(string secret, string data)
    {
        var key = Encoding.UTF8.GetBytes(secret);
        using var hmac = new HMACSHA512(key);
        return Convert.ToHexString(hmac.ComputeHash(Encoding.UTF8.GetBytes(data))).ToLowerInvariant();
    }

    private static string GetOrigin(HttpRequest request) =>
        $"{request.Scheme}://{request.Host}";
}
