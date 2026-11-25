using System.Globalization;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace BackendApi.Services;

public sealed class MomoPaymentService(
    AppDbContext context, IConfiguration configuration, HttpClient client, IMemoryCache cache)
{
    public const string SandboxUrl = "https://test-payment.momo.vn";
    public const decimal MinimumAmount = 1000;
    public const decimal MaximumAmount = 50_000_000;

    private const string Provider = "MOMO";
    private const string ReferencePrefix = "TSM-";
    private const string RequestType = "captureWallet";

    private string PartnerCode => configuration["Momo:PartnerCode"] ?? "";
    private string AccessKey => configuration["Momo:AccessKey"] ?? "";
    private string SecretKey => configuration["Momo:SecretKey"] ?? "";
    private string IpnUrl => configuration["Momo:IpnUrl"] ?? "";
    private string StorefrontUrl => configuration["Momo:StorefrontUrl"] ?? "";

    public bool IsAvailable =>
        !string.IsNullOrWhiteSpace(PartnerCode) && !string.IsNullOrWhiteSpace(AccessKey)
        && !string.IsNullOrWhiteSpace(SecretKey)
        && Uri.TryCreate(IpnUrl, UriKind.Absolute, out var ipn) && ipn.Scheme == Uri.UriSchemeHttps
        && Uri.TryCreate(StorefrontUrl, UriKind.Absolute, out var storefront) && storefront.Scheme is "https" or "http";

    public async Task<(PaymentUrlResponse? Data, string? Error)> CreateUrlAsync(
        long userId, long orderId, CancellationToken ct)
    {
        if (!IsAvailable) return (null, "unavailable");
        var order = await context.Orders.AsNoTracking()
            .SingleOrDefaultAsync(o => o.Id == orderId && o.UserId == userId, ct);
        if (order == null) return (null, "order_not_found");
        if (order.TotalAmount is < MinimumAmount or > MaximumAmount || decimal.Truncate(order.TotalAmount) != order.TotalAmount)
            return (null, "invalid_amount");

        var payment = await PrepareAttemptAsync(order, ct);
        if (payment == null) return (null, "not_payable");
        var reference = payment.GatewayRequestId!;
        if (cache.TryGetValue(reference, out string? cachedUrl) && cachedUrl != null)
            return (new PaymentUrlResponse(cachedUrl), null);

        var redirectUrl = new Uri(new Uri(StorefrontUrl), $"/don-hang-cua-toi/{orderId}?payment=momo").AbsoluteUri;
        var orderInfo = $"Thanh toan don hang {order.OrderCode}";
        var signature = Sign(FormattableString.Invariant(
            $"accessKey={AccessKey}&amount={payment.Amount}&extraData=&ipnUrl={IpnUrl}&orderId={reference}&orderInfo={orderInfo}&partnerCode={PartnerCode}&redirectUrl={redirectUrl}&requestId={reference}&requestType={RequestType}"));
        var response = await PostAsync("create", new
        {
            partnerCode = PartnerCode, amount = payment.Amount, orderId = reference, orderInfo,
            ipnUrl = IpnUrl, redirectUrl, requestId = reference, requestType = RequestType,
            extraData = "", autoCapture = true, lang = "vi", signature
        }, ct);

        if (!Matches(response, reference, reference, payment.Amount))
            return (null, "gateway_error");
        if (response!.ResultCode == 0 && IsSandboxPaymentUrl(response.PayUrl))
        {
            cache.Set(reference, response.PayUrl!, TimeSpan.FromMinutes(10));
            return (new PaymentUrlResponse(response.PayUrl!), null);
        }
        if (response.ResultCode is 40 or 41
            && cache.TryGetValue(reference, out cachedUrl) && cachedUrl != null)
            return (new PaymentUrlResponse(cachedUrl), null);
        return (null, response.ResultCode is 40 or 41 or 43 or 1000 or 7000 or 7002
            ? "awaiting_confirmation" : "gateway_error");
    }

    public async Task<string?> RefreshStatusAsync(long userId, long orderId, CancellationToken ct)
    {
        if (!IsAvailable) return "unavailable";
        var order = await context.Orders.AsNoTracking()
            .SingleOrDefaultAsync(o => o.Id == orderId && o.UserId == userId, ct);
        if (order == null) return "order_not_found";
        if (order.PaymentMethod != Provider) return "not_payable";
        if (order.PaymentStatus != "pending") return null;

        var payment = await FindAttemptAsync(order.Id, ct);
        if (payment == null) return null;
        var reference = payment.GatewayRequestId!;
        var requestId = Guid.NewGuid().ToString("N");
        var signature = Sign($"accessKey={AccessKey}&orderId={reference}&partnerCode={PartnerCode}&requestId={requestId}");
        var response = await PostAsync("query", new
        {
            partnerCode = PartnerCode, orderId = reference, requestId, lang = "vi", signature
        }, ct);

        if (!Matches(response, reference, requestId, payment.Amount)) return "gateway_error";
        var resultCode = response!.ResultCode!.Value;
        if (resultCode == 0 && response.TransId is not > 0) return "gateway_error";
        if (resultCode == 0 || IsFinalFailure(resultCode))
            await ApplyResultAsync(payment, resultCode == 0, response.TransId ?? 0, ct);
        return null;
    }

    public async Task<bool> HandleNotificationAsync(MomoNotification result, CancellationToken ct)
    {
        if (!IsAvailable || result.PartnerCode != PartnerCode || result.RequestId != result.OrderId
            || string.IsNullOrEmpty(result.OrderId) || result.Signature?.Length != 64
            || !result.OrderId.StartsWith(ReferencePrefix, StringComparison.Ordinal)
            || !Guid.TryParseExact(result.OrderId[ReferencePrefix.Length..], "N", out _))
            return false;

        var data = FormattableString.Invariant(
            $"accessKey={AccessKey}&amount={result.Amount}&extraData={result.ExtraData}&message={result.Message}&orderId={result.OrderId}&orderInfo={result.OrderInfo}&orderType={result.OrderType}&partnerCode={result.PartnerCode}&payType={result.PayType}&requestId={result.RequestId}&responseTime={result.ResponseTime}&resultCode={result.ResultCode}&transId={result.TransId}");
        if (!CryptographicOperations.FixedTimeEquals(Encoding.ASCII.GetBytes(Sign(data)),
                Encoding.ASCII.GetBytes(result.Signature.ToLowerInvariant())))
            return false;

        var payment = await context.Payments.AsNoTracking()
            .SingleOrDefaultAsync(p => p.Provider == Provider && p.GatewayRequestId == result.OrderId
                && p.Order!.PaymentMethod == Provider && p.Order.TotalAmount == result.Amount, ct);
        if (payment == null || payment.Amount != result.Amount || (result.ResultCode == 0 && result.TransId <= 0))
            return false;
        if (payment.Status == "pending" && (result.ResultCode == 0 || IsFinalFailure(result.ResultCode)))
            await ApplyResultAsync(payment, result.ResultCode == 0, result.TransId, ct);
        return true;
    }

    private async Task<Payment?> PrepareAttemptAsync(Order order, CancellationToken ct)
    {
        await using var transaction = await context.Database.BeginTransactionAsync(ct);
        var now = DateTime.UtcNow;
        var changed = await context.Orders
            .Where(o => o.Id == order.Id && o.PaymentMethod == Provider
                && (o.Status == OrderStatus.Pending || o.Status == OrderStatus.LegacyPending)
                && (o.PaymentStatus == "unpaid" || o.PaymentStatus == "failed" || o.PaymentStatus == "pending"))
            .ExecuteUpdateAsync(s => s.SetProperty(o => o.PaymentStatus, "pending")
                .SetProperty(o => o.UpdatedAt, now), ct);
        if (changed == 0) return null;

        var payment = await FindAttemptAsync(order.Id, ct);
        if (payment == null)
        {
            payment = new Payment
            {
                OrderId = order.Id, Provider = Provider, Amount = (long)order.TotalAmount,
                GatewayRequestId = ReferencePrefix + Guid.NewGuid().ToString("N"), CreatedAt = now, UpdatedAt = now
            };
            context.Payments.Add(payment);
            await context.SaveChangesAsync(ct);
        }
        await transaction.CommitAsync(ct);
        return payment;
    }

    private Task<Payment?> FindAttemptAsync(long orderId, CancellationToken ct) =>
        context.Payments.AsNoTracking().SingleOrDefaultAsync(p => p.OrderId == orderId && p.Provider == Provider
            && p.Status == "pending" && p.GatewayRequestId != null && p.GatewayRequestId.StartsWith(ReferencePrefix), ct);

    private async Task ApplyResultAsync(Payment payment, bool succeeded, long transactionId, CancellationToken ct)
    {
        await using var transaction = await context.Database.BeginTransactionAsync(ct);
        var now = DateTime.UtcNow;
        var changed = await context.Orders
            .Where(o => o.Id == payment.OrderId && o.PaymentMethod == Provider && o.PaymentStatus == "pending"
                && (o.Status == OrderStatus.Pending || o.Status == OrderStatus.LegacyPending))
            .ExecuteUpdateAsync(s => s.SetProperty(o => o.PaymentStatus, succeeded ? "paid" : "failed")
                .SetProperty(o => o.UpdatedAt, now), ct);
        if (changed == 0) return;

        var paymentChanged = await context.Payments.Where(p => p.Id == payment.Id && p.Status == "pending")
            .ExecuteUpdateAsync(s => s.SetProperty(p => p.Status, succeeded ? "success" : "failed")
                .SetProperty(p => p.GatewayTransactionId, succeeded ? transactionId.ToString(CultureInfo.InvariantCulture) : null)
                .SetProperty(p => p.PaidAt, succeeded ? now : (DateTime?)null)
                .SetProperty(p => p.UpdatedAt, now), ct);
        if (paymentChanged == 0) return;

        await transaction.CommitAsync(ct);
        cache.Remove(payment.GatewayRequestId!);
    }

    private async Task<MomoGatewayResponse?> PostAsync(string action, object body, CancellationToken ct)
    {
        try
        {
            using var response = await client.PostAsJsonAsync($"/v2/gateway/api/{action}", body, ct);
            return response.IsSuccessStatusCode
                ? await response.Content.ReadFromJsonAsync<MomoGatewayResponse>(cancellationToken: ct)
                : null;
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested) { return null; }
        catch (HttpRequestException) { return null; }
        catch (JsonException) { return null; }
    }

    private bool Matches(MomoGatewayResponse? response, string orderId, string requestId, long amount) =>
        response?.ResultCode != null && response.PartnerCode == PartnerCode
        && response.OrderId == orderId && response.RequestId == requestId && response.Amount == amount;

    private static bool IsSandboxPaymentUrl(string? url) =>
        Uri.TryCreate(url, UriKind.Absolute, out var uri) && uri.Scheme == Uri.UriSchemeHttps
        && uri.Host == "test-payment.momo.vn" && uri.IsDefaultPort && uri.UserInfo.Length == 0;

    private static bool IsFinalFailure(int code) =>
        code is 1001 or 1002 or 1003 or 1004 or 1005 or 1006 or 1007 or 1017 or 1026 or 4001 or 4002 or 4100;

    private string Sign(string data) => Convert.ToHexStringLower(
        HMACSHA256.HashData(Encoding.UTF8.GetBytes(SecretKey), Encoding.UTF8.GetBytes(data)));
}
