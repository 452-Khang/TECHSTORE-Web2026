using BackendApi.Data;
using BackendApi.DTOs;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Services;

public sealed class StatisticsService(AppDbContext context, TimeProvider? clock = null)
{
    public async Task<StatisticsOverviewDto> GetOverviewAsync(CancellationToken cancellationToken = default)
    {
        var end = (clock ?? TimeProvider.System).GetUtcNow().UtcDateTime;
        var start = end.AddMonths(-11);
        start = new DateTime(start.Year, start.Month, 1, 0, 0, 0, DateTimeKind.Utc);

        // Keep status comparisons in SQL; Normalize() cannot be translated by EF.
        var completedOrders = context.Orders.AsNoTracking()
            .Where(o => o.Status == OrderStatus.Completed || o.Status == "Hoàn thành" || o.Status == "Hoàn tất");
        var revenueRows = await completedOrders
            .Where(o => o.CompletedAt >= start && o.CompletedAt <= end)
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
            .Where(i => i.Order!.Status == OrderStatus.Completed || i.Order.Status == "Hoàn thành" || i.Order.Status == "Hoàn tất")
            .GroupBy(i => new { i.ProductId, i.Product!.Name })
            .Select(g => new { ProductId = g.Key.ProductId, ProductName = g.Key.Name,
                QuantitySold = g.Sum(i => (long)i.Quantity) })
            .OrderByDescending(p => p.QuantitySold)
            .ThenBy(p => p.ProductId)
            .Take(5)
            .Select(product => new TopProductDto(product.ProductId, product.ProductName, product.QuantitySold))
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
        // Merge legacy and canonical statuses, including zero-count states.
        var counts = statusRows.GroupBy(row => row.Status == "Trả hàng" ? OrderStatus.Returned : OrderStatus.Normalize(row.Status))
            .ToDictionary(group => group.Key, group => group.Sum(row => row.Count));
        var statusStats = statusLabels.Select(entry => new OrderStatusStatisticDto(entry.Value,
            counts.GetValueOrDefault(entry.Key), entry.Key)).ToList();
        statusStats.AddRange(counts.Where(entry => !statusLabels.ContainsKey(entry.Key)).OrderBy(entry => entry.Key)
            .Select(entry => new OrderStatusStatisticDto(entry.Key, entry.Value, entry.Key)));

        return new StatisticsOverviewDto(monthly, topProducts, statusStats, start, end);
    }
}
