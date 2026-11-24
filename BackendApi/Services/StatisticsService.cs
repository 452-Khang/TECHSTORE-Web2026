using BackendApi.Data;
using BackendApi.DTOs;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services;

public sealed class StatisticsService(AppDbContext context)
{
    public async Task<StatisticsOverviewDto> GetOverviewAsync(CancellationToken cancellationToken = default)
    {
        var end = DateTime.UtcNow;
        var start = end.AddMonths(-11);
        start = new DateTime(start.Year, start.Month, 1, 0, 0, 0, DateTimeKind.Utc);

        var revenueRows = await context.Orders.AsNoTracking()
            .Where(o => OrderStatus.Normalize(o.Status) == OrderStatus.Completed
                && o.CompletedAt >= start && o.CompletedAt <= end)
            .GroupBy(o => new { o.CompletedAt!.Value.Year, o.CompletedAt!.Value.Month })
            .Select(g => new { g.Key.Year, g.Key.Month, Revenue = g.Sum(o => o.TotalAmount) })
            .ToListAsync(cancellationToken);

        var revenueLookup = revenueRows.ToDictionary(r => (r.Year, r.Month), r => r.Revenue);
        var monthly = new List<MonthlyRevenueDto>();
        for (var offset = 11; offset >= 0; offset--) 
        {
            var month = end.AddMonths(-offset);
            monthly.Add(new MonthlyRevenueDto(month.Year, month.Month,
                revenueLookup.GetValueOrDefault((month.Year, month.Month))));
        }

        var topProducts = await context.OrderItems.AsNoTracking()
            .Where(i => OrderStatus.Normalize(i.Order!.Status) == OrderStatus.Completed)
            .GroupBy(i => new { i.ProductId, i.Product!.Name })
            .Select(g => new TopProductDto(g.Key.ProductId, g.Key.Name,
                g.Sum(i => (long)i.Quantity)))
            .OrderByDescending(p => p.QuantitySold)
            .Take(5)
            .ToListAsync(cancellationToken);

        var statusRows = await context.Orders.AsNoTracking()
            .GroupBy(o => o.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToListAsync(cancellationToken);

        var statusLabels = new Dictionary<string, string>
        {
            [OrderStatus.Pending] = "Chờ xác nhận",
            [OrderStatus.Confirmed] = "Đã xác nhận",
            [OrderStatus.Shipping] = "Đang giao",
            [OrderStatus.Delivered] = "Đã giao hàng",
            [OrderStatus.Completed] = "Hoàn thành",
            [OrderStatus.Cancelled] = "Đã hủy",
            [OrderStatus.Returned] = "Trả hàng"
        };
        var statusStats = statusRows
            .Select(r => new OrderStatusStatisticDto(statusLabels.TryGetValue(OrderStatus.Normalize(r.Status), out var label)
                ? label : r.Status, r.Count))
            .ToList();

        return new StatisticsOverviewDto(monthly, topProducts, statusStats);
    }
}
