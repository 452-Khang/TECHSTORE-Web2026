using System.Globalization;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using BackendApi.Data;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services;

public sealed class VnpayStatusService(AppDbContext context, IConfiguration configuration, PaymentService payments, HttpClient client)
{
    public const string SandboxApiUrl = "https://sandbox.vnpayment.vn/merchant_webapi/api/transaction";
    private static readonly string[] RequestSignatureFields = ["vnp_RequestId", "vnp_Version", "vnp_Command", "vnp_TmnCode",
        "vnp_TxnRef", "vnp_TransactionDate", "vnp_CreateDate", "vnp_IpAddr", "vnp_OrderInfo"];
    private static readonly string[] ResponseSignatureFields = ["vnp_ResponseId", "vnp_Command", "vnp_ResponseCode", "vnp_Message",
        "vnp_TmnCode", "vnp_TxnRef", "vnp_Amount", "vnp_BankCode", "vnp_PayDate", "vnp_TransactionNo",
        "vnp_TransactionType", "vnp_TransactionStatus", "vnp_OrderInfo", "vnp_PromotionCode", "vnp_PromotionAmount"];

    public async Task<string?> RefreshAsync(long userId, long orderId, string ipAddress, CancellationToken ct)
    {
        if (!payments.IsVnpayAvailable) return "unavailable";
        var order = await context.Orders.AsNoTracking().SingleOrDefaultAsync(o => o.Id == orderId && o.UserId == userId, ct);
        if (order == null) return "order_not_found";
        if (order.PaymentMethod != "VNPAY") return "not_payable";
        if (order.PaymentStatus != "pending") return null;
        var payment = await context.Payments.AsNoTracking().SingleOrDefaultAsync(p => p.OrderId == orderId && p.Provider == "VNPAY"
            && p.Status == "pending" && p.GatewayRequestId != null && p.GatewayRequestId.Length == 32, ct);
        if (payment == null || payment.Amount != order.TotalAmount) return "gateway_error";

        var request = new Dictionary<string, string>
        {
            ["vnp_RequestId"] = Guid.NewGuid().ToString("N"), ["vnp_Version"] = "2.1.0", ["vnp_Command"] = "querydr",
            ["vnp_TmnCode"] = configuration["Vnpay:TmnCode"]!, ["vnp_TxnRef"] = payment.GatewayRequestId!,
            ["vnp_TransactionDate"] = payment.CreatedAt.AddHours(7).ToString("yyyyMMddHHmmss", CultureInfo.InvariantCulture),
            ["vnp_CreateDate"] = DateTime.UtcNow.AddHours(7).ToString("yyyyMMddHHmmss", CultureInfo.InvariantCulture),
            ["vnp_IpAddr"] = PaymentService.NormalizeIpAddress(ipAddress), ["vnp_OrderInfo"] = $"Truy van don hang {order.OrderCode}"
        };
        request["vnp_SecureHash"] = Sign(string.Join("|", RequestSignatureFields.Select(key => request[key])));
        Dictionary<string, string>? result;
        try
        {
            using var response = await client.PostAsJsonAsync(SandboxApiUrl, request, ct);
            if (!response.IsSuccessStatusCode) return "gateway_error";
            result = await response.Content.ReadFromJsonAsync<Dictionary<string, string>>(cancellationToken: ct);
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested) { return "gateway_error"; }
        catch (HttpRequestException) { return "gateway_error"; }
        catch (JsonException) { return "gateway_error"; }
        if (result == null) return "gateway_error";
        string Field(string key) => result.GetValueOrDefault(key) ?? "";
        var signature = Field("vnp_SecureHash").ToLowerInvariant();
        if (signature.Length != 128 || !CryptographicOperations.FixedTimeEquals(Encoding.ASCII.GetBytes(signature),
                Encoding.ASCII.GetBytes(Sign(string.Join("|", ResponseSignatureFields.Select(Field)))))
            || Field("vnp_TmnCode") != configuration["Vnpay:TmnCode"] || Field("vnp_TxnRef") != payment.GatewayRequestId
            || Field("vnp_Amount") != PaymentService.GatewayAmount(payment.Amount) || Field("vnp_ResponseCode") != "00"
            || Field("vnp_Command") is not ("" or "querydr") || Field("vnp_TransactionType") != "01")
            return "gateway_error";

        var status = Field("vnp_TransactionStatus");
        var succeeded = status == "00";
        if (succeeded && (!long.TryParse(Field("vnp_TransactionNo"), NumberStyles.None, CultureInfo.InvariantCulture, out var transactionNo) || transactionNo <= 0))
            return "gateway_error";
        if (succeeded || status == "02")
            await payments.ApplyVnpayResultAsync(payment.Id, orderId, payment.Amount, succeeded, Field("vnp_TransactionNo"), ct);
        return status is "00" or "01" or "02" ? null : "awaiting_confirmation";
    }

    private string Sign(string data) => Convert.ToHexStringLower(
        HMACSHA512.HashData(Encoding.UTF8.GetBytes(configuration["Vnpay:HashSecret"]!), Encoding.UTF8.GetBytes(data)));
}
