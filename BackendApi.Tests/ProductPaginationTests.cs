using BackendApi.DTOs;
using BackendApi.Models;

namespace BackendApi.Tests;

public partial class ProductServiceTests
{
    [Fact]
    public async Task GetPage_FiltersNameAndLongCategory_IncludesHiddenAndClampsPage()
    {
        // IDs vượt int để bảo đảm hợp đồng API theo schema bigint mới.
        var category = new Category { Id = (long)int.MaxValue + 10, Name = "Laptop test", Slug = "laptop-test" };
        var other = new Category { Id = category.Id + 1, Name = "Khác", Slug = "khac" };
        _db.Categories.AddRange(category, other);
        await _db.SaveChangesAsync();

        var ids = new List<long>();
        for (var i = 1; i <= 5; i++)
        {
            var created = await _service.CreateAsync(new ProductUpsertRequest(
                $"Laptop Test {i}", "ASUS", null, category.Id, 1000m, i, IsVisible: i != 5));
            Assert.Null(created.Error);
            ids.Add(created.Data!.Id);
        }
        Assert.Null((await _service.CreateAsync(new ProductUpsertRequest(
            "Laptop danh mục khác", "ASUS", null, other.Id, 1000m, 0))).Error);
        Assert.Null((await _service.CreateAsync(new ProductUpsertRequest(
            "Chuột test", "Laptop", null, category.Id, 1000m, 5))).Error);

        var query = new AdminProductQuery { Keyword = " Laptop ", CategoryId = category.Id, PageSize = 2 };
        var first = await _service.GetPageAsync(query);
        Assert.Equal(5, first.TotalCount);
        Assert.Equal(3, first.TotalPages);
        Assert.Equal(new[] { ids[4], ids[3] }, first.Items.Select(x => x.Id).ToArray());
        Assert.False(first.Items[0].IsVisible);
        query.Page = 2;
        Assert.Equal(new[] { ids[2], ids[1] }, (await _service.GetPageAsync(query)).Items.Select(x => x.Id).ToArray());
        query.Page = 99;
        var last = await _service.GetPageAsync(query);
        Assert.Equal(3, last.Page);
        Assert.Equal(ids[0], Assert.Single(last.Items).Id);
        query.Keyword = "khong-ton-tai";
        var empty = await _service.GetPageAsync(query);
        Assert.Equal(0, empty.TotalCount);
        Assert.Equal(1, empty.Page);
        Assert.Equal(1, empty.TotalPages);
        Assert.Empty(empty.Items);
    }

    [Fact]
    public async Task Update_InvalidPriceOrStock_IsRejectedAndZeroStockAllowed()
    {
        var categoryId = await AddCategoryAsync();
        var request = new ProductUpsertRequest("Laptop kiểm thử", "ASUS", null, categoryId, 1000.50m, 10);
        var created = await _service.CreateAsync(request);
        Assert.Null(created.Error);
        var id = created.Data!.Id;
        Assert.Equal("invalid_price", (await _service.UpdateAsync(id, request with { Price = 0 })).Error);
        Assert.Equal("invalid_price", (await _service.UpdateAsync(id, request with { Price = -1 })).Error);
        Assert.Equal("invalid_stock_quantity", (await _service.UpdateAsync(id, request with { StockQuantity = -1 })).Error);
        var before = await _service.GetByIdAsync(id);
        Assert.Equal(1000.50m, before!.Price);
        Assert.Equal(10L, before.StockQuantity);
        var valid = await _service.UpdateAsync(id, request with { StockQuantity = 0 });
        Assert.Null(valid.Error);
        Assert.Equal(0L, valid.Data!.StockQuantity);
    }
}
