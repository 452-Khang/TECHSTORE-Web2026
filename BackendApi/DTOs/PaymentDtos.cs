namespace BackendApi.DTOs;

public sealed record CreatePaymentRequest(long OrderId);
public sealed record PaymentUrlResponse(string Url);
public sealed record VnpayCallbackResponse(bool Success, string Message, long OrderId,
    string? TransactionNo, string? ResponseCode);
