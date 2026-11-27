using System.ComponentModel.DataAnnotations;

namespace BackendApi.DTOs;

public sealed record CreatePaymentRequest([property: Range(1, long.MaxValue)] long OrderId);
public sealed record PaymentUrlResponse(string Url);
