using System.Globalization;
using System.Net;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using BackendApi.Data;
using BackendApi.Models;
using BackendApi.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Primitives;

namespace BackendApi.Tests;

public sealed class VnpayStatusServiceTests : IAsyncLifetime
{
    private const string Secret = "sandbox-unit-test-secret";
    private readonly SqliteConnection _connection = new("DataSource=:memory:");
    private TestAppDbContext _db = null!;
    private PaymentService _payments = null!;
    private VnpayStatusService _status = null!;
    private readonly Gateway _gateway = new();
    private HttpClient _client = null!;
    private User _user = null!;
    private Order _order = null!;
    private IConfiguration Configuration(string? baseUrl = null) => new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
    {
        ["Vnpay:TmnCode"] = "TESTCODE", ["Vnpay:HashSecret"] = Secret,
        ["Vnpay:BaseUrl"] = baseUrl ?? "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
        ["Vnpay:ReturnUrl"] = "https://backend.example/api/payments/vnpay-return", ["Vnpay:StorefrontUrl"] = "http://localhost:5173"
    }).Build();

    public async Task InitializeAsync()
    {
        await _connection.OpenAsync();
        _db = new TestAppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseSqlite(_connection).Options);
        await _db.Database.EnsureCreatedAsync();
        _user = new User { FullName = "Customer", Email = "vnpay@example.test", PasswordHash = "test" };
        _order = new Order { User = _user, OrderCode = "ORDVNPAY", ReceiverName = "Người nhận", ReceiverPhone = "0901234567",
            ShippingAddress = "123 Đường Test", PaymentMethod = "VNPAY", Subtotal = 125000, TotalAmount = 100000, DiscountAmount = 25000 };
        _db.Orders.Add(_order); await _db.SaveChangesAsync();
        _payments = new PaymentService(_db, Configuration());
        _client = new HttpClient(_gateway);
        _status = new VnpayStatusService(_db, Configuration(), _payments, _client);
        Assert.Null((await _payments.CreateVnpayUrlAsync(_user.Id, _order.Id, "::1")).Error);
    }

    [Fact]
    public async Task Query_SignedSuccessUpdatesOrderAndPaymentExactlyOnce()
    {
        Assert.Null(await _status.RefreshAsync(_user.Id, _order.Id, "::1", default));
        Assert.Equal("paid", await _db.Orders.AsNoTracking().Select(order => order.PaymentStatus).SingleAsync());
        var receipt = await _db.Payments.AsNoTracking().SingleAsync();
        Assert.Equal("success", receipt.Status); Assert.Equal("12345", receipt.GatewayTransactionId); Assert.NotNull(receipt.PaidAt);
        Assert.Equal(OrderStatus.Pending, await _db.Orders.AsNoTracking().Select(order => order.Status).SingleAsync());
        Assert.Null(await _status.RefreshAsync(_user.Id, _order.Id, "127.0.0.1", default));
        Assert.Equal(1, _gateway.Calls);
        Assert.Equal("http://localhost:5173/don-hang-cua-toi/1?payment=vnpay", _payments.GetStorefrontReturnUrl(_order.Id));
    }

    [Theory]
    [InlineData("signature")]
    [InlineData("amount")]
    [InlineData("reference")]
    [InlineData("merchant")]
    [InlineData("refund")]
    [InlineData("missing-transaction")]
    public async Task Query_InvalidOrMismatchedResponseCannotMarkPaid(string corruption)
    {
        _gateway.Corruption = corruption;
        Assert.Equal("gateway_error", await _status.RefreshAsync(_user.Id, _order.Id, "127.0.0.1", default));
        Assert.Equal("pending", await _db.Orders.AsNoTracking().Select(order => order.PaymentStatus).SingleAsync());
        Assert.Equal("pending", (await _db.Payments.AsNoTracking().SingleAsync()).Status);
    }

    [Theory]
    [InlineData("01")]
    [InlineData("04")]
    [InlineData("05")]
    [InlineData("07")]
    public async Task Query_UnresolvedStateDoesNotFailOrCreateAnotherCharge(string status)
    {
        _gateway.TransactionStatus = status;
        await _status.RefreshAsync(_user.Id, _order.Id, "127.0.0.1", default);
        Assert.Equal("pending", await _db.Orders.AsNoTracking().Select(order => order.PaymentStatus).SingleAsync());
        await _db.Payments.ExecuteUpdateAsync(update => update.SetProperty(payment => payment.CreatedAt, DateTime.UtcNow.AddHours(-1)));
        _db.ChangeTracker.Clear();
        Assert.Equal("awaiting_confirmation", (await _payments.CreateVnpayUrlAsync(_user.Id, _order.Id, "127.0.0.1")).Error);
        Assert.Single(await _db.Payments.ToListAsync());
    }

    [Fact]
    public async Task Query_ConfirmedFailureAllowsNewReferenceForTheSameOrder()
    {
        var oldReference = await _db.Payments.Select(payment => payment.GatewayRequestId).SingleAsync();
        _gateway.TransactionStatus = "02";
        Assert.Null(await _status.RefreshAsync(_user.Id, _order.Id, "127.0.0.1", default));
        Assert.Equal("failed", await _db.Orders.AsNoTracking().Select(order => order.PaymentStatus).SingleAsync());
        Assert.Null((await _payments.CreateVnpayUrlAsync(_user.Id, _order.Id, "127.0.0.1")).Error);
        var attempts = await _db.Payments.AsNoTracking().OrderBy(payment => payment.Id).ToListAsync();
        Assert.Equal(new[] { "failed", "pending" }, attempts.Select(payment => payment.Status));
        Assert.NotEqual(oldReference, attempts[1].GatewayRequestId);
        Assert.Single(await _db.Orders.ToListAsync());
    }

    [Fact]
    public async Task Query_ChecksOwnershipBeforeCallingGateway()
    {
        Assert.Equal("order_not_found", await _status.RefreshAsync(_user.Id + 1, _order.Id, "127.0.0.1", default));
        Assert.Equal(0, _gateway.Calls);
    }

    [Fact]
    public async Task Ipn_IncompleteStateKeepsPendingAndForgedReturnDoesNotSettle()
    {
        var reference = await _db.Payments.Select(payment => payment.GatewayRequestId).SingleAsync();
        var fields = new SortedDictionary<string, string>(StringComparer.Ordinal) { ["vnp_TmnCode"] = "TESTCODE", ["vnp_TxnRef"] = reference!,
            ["vnp_Amount"] = "10000000", ["vnp_ResponseCode"] = "00", ["vnp_TransactionStatus"] = "01", ["vnp_TransactionNo"] = "0" };
        var signed = string.Join("&", fields.Select(field => $"{field.Key}={WebUtility.UrlEncode(field.Value)}"));
        var query = fields.ToDictionary(field => field.Key, field => new StringValues(field.Value)); query["vnp_SecureHash"] = Sign(signed);
        await _payments.HandleVnpayCallbackAsync(new QueryCollection(query), true, default);
        Assert.Equal("pending", await _db.Orders.AsNoTracking().Select(order => order.PaymentStatus).SingleAsync());
        query["vnp_TransactionStatus"] = "00"; // Editing a browser result invalidates the checksum.
        Assert.Equal("97", (await _payments.HandleVnpayCallbackAsync(new QueryCollection(query), false, default)).Code);
        Assert.Equal("pending", await _db.Orders.AsNoTracking().Select(order => order.PaymentStatus).SingleAsync());
    }

    [Theory]
    [InlineData("https://pay.vnpay.vn/vpcpay.html")]
    [InlineData("https://sandbox.vnpayment.vn.evil.test/paymentv2/vpcpay.html")]
    [InlineData("http://sandbox.vnpayment.vn/paymentv2/vpcpay.html")]
    public void OnlySandboxGatewayIsAvailable(string url) => Assert.False(new PaymentService(_db, Configuration(url)).IsVnpayAvailable);

    private static string Sign(string value) => Convert.ToHexStringLower(HMACSHA512.HashData(Encoding.UTF8.GetBytes(Secret), Encoding.UTF8.GetBytes(value)));
    private sealed class Gateway : HttpMessageHandler
    {
        public int Calls { get; private set; }
        public string TransactionStatus { get; set; } = "00";
        public string? Corruption { get; set; }
        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage message, CancellationToken ct)
        {
            Calls++;
            Assert.Equal(VnpayStatusService.SandboxApiUrl, message.RequestUri!.AbsoluteUri);
            using var json = JsonDocument.Parse(await message.Content!.ReadAsStringAsync(ct));
            string Field(string name) => json.RootElement.GetProperty(name).GetString()!;
            Assert.Equal("querydr", Field("vnp_Command")); Assert.Equal("127.0.0.1", Field("vnp_IpAddr"));
            Assert.True(DateTime.TryParseExact(Field("vnp_TransactionDate"), "yyyyMMddHHmmss", CultureInfo.InvariantCulture, DateTimeStyles.None, out _));
            Assert.Equal(Sign(string.Join("|", new[] { Field("vnp_RequestId"), "2.1.0", "querydr", "TESTCODE", Field("vnp_TxnRef"),
                Field("vnp_TransactionDate"), Field("vnp_CreateDate"), "127.0.0.1", Field("vnp_OrderInfo") })), Field("vnp_SecureHash"));
            var values = new Dictionary<string, string>
            {
                ["vnp_ResponseId"] = "response-id", ["vnp_Command"] = "querydr", ["vnp_ResponseCode"] = "00", ["vnp_Message"] = "Query success",
                ["vnp_TmnCode"] = Corruption == "merchant" ? "OTHER" : "TESTCODE", ["vnp_TxnRef"] = Corruption == "reference" ? "other" : Field("vnp_TxnRef"),
                ["vnp_Amount"] = Corruption == "amount" ? "1" : "10000000", ["vnp_BankCode"] = "NCB", ["vnp_PayDate"] = "20261125120000",
                ["vnp_TransactionNo"] = Corruption == "missing-transaction" ? "0" : "12345", ["vnp_TransactionType"] = Corruption == "refund" ? "02" : "01",
                ["vnp_TransactionStatus"] = TransactionStatus, ["vnp_OrderInfo"] = Field("vnp_OrderInfo"), ["vnp_PromotionCode"] = "", ["vnp_PromotionAmount"] = ""
            };
            values["vnp_SecureHash"] = Corruption == "signature" ? new string('0', 128) : Sign(string.Join("|", values.Values));
            return new HttpResponseMessage(HttpStatusCode.OK) { Content = JsonContent.Create(values) };
        }
    }

    public async Task DisposeAsync() { _client.Dispose(); await _db.DisposeAsync(); await _connection.DisposeAsync(); }
}
