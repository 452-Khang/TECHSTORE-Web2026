using System.Net;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using BackendApi.Data;
using BackendApi.DTOs;
using BackendApi.Models;
using BackendApi.Services;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Configuration;

namespace BackendApi.Tests;

public sealed class MomoPaymentServiceTests
{
    private const string Partner = "TECHSTORETEST";
    private const string AccessKey = "test-access-key";
    private const string SecretKey = "test-secret-key";
    private const string IpnUrl = "https://merchant.example/api/payments/momo-ipn";
    private const string PayUrl = "https://test-payment.momo.vn/v2/gateway/pay?t=test";
    private const long Amount = 125000;

    [Fact]
    public async Task Momo_SignedInitiation_ConfirmedFailureRetryAndIdempotentIpn()
    {
        await using var connection = new SqliteConnection("DataSource=:memory:");
        await connection.OpenAsync();
        await using var db = new TestAppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseSqlite(connection).Options);
        await db.Database.EnsureCreatedAsync();

        var user = new User { FullName = "Test customer", Email = "momo@example.test", PasswordHash = "test" };
        db.Users.Add(user);
        await db.SaveChangesAsync();
        var order = new Order
        {
            UserId = user.Id, OrderCode = "ORDMOMO", ReceiverName = "Test customer",
            ReceiverPhone = "0901234567", ShippingAddress = "Test shipping address",
            PaymentMethod = "MOMO", Subtotal = Amount, TotalAmount = Amount
        };
        db.Orders.Add(order);
        await db.SaveChangesAsync();

        using var cache = new MemoryCache(new MemoryCacheOptions());
        using var handler = new GatewayHandler();
        using var client = new HttpClient(handler) { BaseAddress = new Uri(MomoPaymentService.SandboxUrl) };
        var service = new MomoPaymentService(db, new ConfigurationBuilder().AddInMemoryCollection(
            new Dictionary<string, string?>
            {
                ["Momo:PartnerCode"] = Partner,
                ["Momo:AccessKey"] = AccessKey,
                ["Momo:SecretKey"] = SecretKey,
                ["Momo:StorefrontUrl"] = "http://localhost:5173",
                ["Momo:IpnUrl"] = IpnUrl
            }).Build(), client, cache);

        Assert.Equal("order_not_found", (await service.CreateUrlAsync(user.Id + 1, order.Id, default)).Error);
        var first = await service.CreateUrlAsync(user.Id, order.Id, default);
        Assert.Null(first.Error);
        Assert.Equal(PayUrl, first.Data!.Url);
        Assert.Equal(first, await service.CreateUrlAsync(user.Id, order.Id, default));
        var failedReference = Assert.Single(handler.CreateReferences);

        Assert.Null(await service.RefreshStatusAsync(user.Id, order.Id, default));
        Assert.Equal("failed", await db.Orders.AsNoTracking().Select(o => o.PaymentStatus).SingleAsync());
        var next = await service.CreateUrlAsync(user.Id, order.Id, default);
        Assert.Null(next.Error);
        Assert.Equal(2, handler.CreateReferences.Count);
        var newReference = handler.CreateReferences[1];
        Assert.NotEqual(failedReference, newReference);

        Assert.False(await service.HandleNotificationAsync(SignedResult(newReference, Amount) with { Signature = new string('0', 64) }, default));
        Assert.False(await service.HandleNotificationAsync(SignedResult(newReference, Amount + 1), default));
        Assert.True(await service.HandleNotificationAsync(SignedResult(newReference, Amount, 7000), default));
        Assert.Equal("pending", await db.Orders.AsNoTracking().Select(o => o.PaymentStatus).SingleAsync());

        var success = SignedResult(newReference, Amount);
        Assert.True(await service.HandleNotificationAsync(success, default));
        Assert.True(await service.HandleNotificationAsync(success, default));
        Assert.Equal("paid", await db.Orders.AsNoTracking().Select(o => o.PaymentStatus).SingleAsync());
        var payments = await db.Payments.AsNoTracking().OrderBy(p => p.Id).ToListAsync();
        Assert.Equal(new[] { "failed", "success" }, payments.Select(p => p.Status));
        Assert.Equal("1234", payments[1].GatewayTransactionId);
        Assert.Equal("not_payable", (await service.CreateUrlAsync(user.Id, order.Id, default)).Error);
    }

    [Fact]
    public async Task Momo_QueryPendingThenSuccessUpdatesPaymentWithoutCreatingAnotherAttempt()
    {
        await using var connection = new SqliteConnection("DataSource=:memory:");
        await connection.OpenAsync();
        await using var db = new TestAppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseSqlite(connection).Options);
        await db.Database.EnsureCreatedAsync();
        var order = new Order { User = new User { FullName = "Customer", Email = "momo-query@example.test", PasswordHash = "test" },
            OrderCode = "ORDMOMO", ReceiverName = "Customer", ReceiverPhone = "0901234567", ShippingAddress = "Test address",
            PaymentMethod = "MOMO", TotalAmount = Amount, Subtotal = Amount };
        db.Orders.Add(order); await db.SaveChangesAsync();
        using var cache = new MemoryCache(new MemoryCacheOptions());
        using var handler = new GatewayHandler { QueryResultCode = 7000 };
        using var client = new HttpClient(handler) { BaseAddress = new Uri(MomoPaymentService.SandboxUrl) };
        var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["Momo:PartnerCode"] = Partner, ["Momo:AccessKey"] = AccessKey, ["Momo:SecretKey"] = SecretKey,
            ["Momo:StorefrontUrl"] = "http://localhost:5173", ["Momo:IpnUrl"] = IpnUrl
        }).Build();
        var service = new MomoPaymentService(db, config, client, cache);
        Assert.Null((await service.CreateUrlAsync(order.UserId, order.Id, default)).Error);
        Assert.Null(await service.RefreshStatusAsync(order.UserId, order.Id, default));
        Assert.Equal("pending", await db.Orders.AsNoTracking().Select(item => item.PaymentStatus).SingleAsync());
        handler.QueryResultCode = 0;
        Assert.Null(await service.RefreshStatusAsync(order.UserId, order.Id, default));
        Assert.Equal("paid", await db.Orders.AsNoTracking().Select(item => item.PaymentStatus).SingleAsync());
        var payment = await db.Payments.AsNoTracking().SingleAsync();
        Assert.Equal("success", payment.Status); Assert.Equal("1234", payment.GatewayTransactionId); Assert.NotNull(payment.PaidAt);
        Assert.Equal("not_payable", (await service.CreateUrlAsync(order.UserId, order.Id, default)).Error);
        Assert.Single(handler.CreateReferences);
    }

    private static MomoNotification SignedResult(string reference, long amount, int code = 0)
    {
        var result = new MomoNotification(Partner, reference, reference, amount,
            "Thanh toan don hang ORDMOMO", "momo_wallet", 1234, code, "Test", "qr", 123456, "", "");
        var message = FormattableString.Invariant(
            $"accessKey={AccessKey}&amount={amount}&extraData=&message=Test&orderId={reference}&orderInfo=Thanh toan don hang ORDMOMO&orderType=momo_wallet&partnerCode={Partner}&payType=qr&requestId={reference}&responseTime=123456&resultCode={code}&transId=1234");
        return result with { Signature = Sign(message) };
    }

    private static string Sign(string input) => Convert.ToHexStringLower(
        HMACSHA256.HashData(Encoding.UTF8.GetBytes(SecretKey), Encoding.UTF8.GetBytes(input)));

    private sealed class GatewayHandler : HttpMessageHandler
    {
        public List<string> CreateReferences { get; } = [];
        public int QueryResultCode { get; set; } = 1006;

        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct)
        {
            Assert.Equal(HttpMethod.Post, request.Method);
            Assert.Equal("test-payment.momo.vn", request.RequestUri!.Host);
            using var json = JsonDocument.Parse(await request.Content!.ReadAsStringAsync(ct));
            var data = json.RootElement;
            var reference = data.GetProperty("orderId").GetString()!;
            var requestId = data.GetProperty("requestId").GetString();
            var signature = data.GetProperty("signature").GetString();
            if (request.RequestUri.AbsolutePath == "/v2/gateway/api/create")
            {
                Assert.Equal(reference, requestId);
                Assert.Equal(Amount, data.GetProperty("amount").GetInt64());
                Assert.True(data.GetProperty("autoCapture").GetBoolean());
                const string redirect = "http://localhost:5173/don-hang-cua-toi/1?payment=momo";
                Assert.Equal(redirect, data.GetProperty("redirectUrl").GetString());
                Assert.Equal(Sign(
                    $"accessKey={AccessKey}&amount=125000&extraData=&ipnUrl={IpnUrl}&orderId={reference}&orderInfo=Thanh toan don hang ORDMOMO&partnerCode={Partner}&redirectUrl={redirect}&requestId={requestId}&requestType=captureWallet"), signature);
                CreateReferences.Add(reference);
                return new HttpResponseMessage(HttpStatusCode.OK)
                {
                    Content = JsonContent.Create(new { partnerCode = Partner, orderId = reference, requestId, amount = Amount, resultCode = 0, payUrl = PayUrl })
                };
            }

            Assert.Equal("/v2/gateway/api/query", request.RequestUri.AbsolutePath);
            Assert.Equal(Sign($"accessKey={AccessKey}&orderId={reference}&partnerCode={Partner}&requestId={requestId}"), signature);
            return new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = JsonContent.Create(new { partnerCode = Partner, orderId = reference, requestId, amount = Amount, resultCode = QueryResultCode, transId = QueryResultCode == 0 ? 1234 : 0 })
            };
        }
    }
}
