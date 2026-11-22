using System.Text.Json;
using BackendApi.DTOs;
using BackendApi.Services;
using Xunit;

namespace BackendApi.Tests;

public partial class ProductServiceTests
{
    [Fact]
    public async Task Validate_EmptyNameAndTooLongBrand_AreRejected()
    {
        var categoryId = await AddCategoryAsync();
        var valid = new ProductUpsertRequest("Laptop demo", "ASUS", null, categoryId, 1000m, 0);
        Assert.Equal("invalid_name", (await _service.CreateAsync(valid with { Name = "  " })).Error);
        Assert.Equal("invalid_brand", (await _service.CreateAsync(valid with { Brand = new string('X', 101) })).Error);
    }

    [Fact]
    public async Task Validate_InvalidCategorySpecificationsAndImagePath_AreRejected()
    {
        var categoryId = await AddCategoryAsync();
        var valid = new ProductUpsertRequest("Laptop demo", "ASUS", null, categoryId, 1000m, 0);
        Assert.Equal("invalid_category", (await _service.CreateAsync(valid with { CategoryId = -1 })).Error);
        Assert.Equal("invalid_specifications", (await _service.CreateAsync(valid with
        {
            Specifications = JsonSerializer.Deserialize<JsonElement>("[1,2]")
        })).Error);
        Assert.Equal("invalid_image_path", (await _service.CreateAsync(valid with
        {
            ImagePath = new string('a', 501)
        })).Error);
    }
}
