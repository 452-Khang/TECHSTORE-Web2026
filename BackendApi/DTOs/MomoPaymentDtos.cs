using System.Text.Json.Serialization;

namespace BackendApi.DTOs;

public sealed record MomoNotification(
    string PartnerCode, string OrderId, string RequestId, long Amount, string OrderInfo,
    string? OrderType, long TransId, [property: JsonRequired] int ResultCode, string? Message,
    string? PayType, long ResponseTime, string? ExtraData, string Signature);

internal sealed record MomoGatewayResponse(
    string? PartnerCode, string? OrderId, string? RequestId, long? Amount, long? TransId,
    int? ResultCode, string? PayUrl);
