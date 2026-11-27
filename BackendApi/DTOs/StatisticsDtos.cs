namespace BackendApi.DTOs;

public sealed record MonthlyRevenueDto(int Year, int Month, decimal Revenue);
public sealed record TopProductDto(long ProductId, string ProductName, long QuantitySold);
public sealed record OrderStatusStatisticDto(string Status, int Count, string Code);
public sealed record StatisticsOverviewDto(
    IReadOnlyList<MonthlyRevenueDto> MonthlyRevenue,
    IReadOnlyList<TopProductDto> TopProducts,
    IReadOnlyList<OrderStatusStatisticDto> OrdersByStatus,
    DateTime PeriodStart,
    DateTime PeriodEnd);
