namespace BackendApi.DTOs;

public sealed record CreatePaymentRequest(long OrderId);
public sealed record PaymentUrlResponse(string Url);
