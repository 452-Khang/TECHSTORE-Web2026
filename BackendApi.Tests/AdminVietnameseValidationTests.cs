using BackendApi.Filters;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Xunit;

namespace BackendApi.Tests;

public class AdminVietnameseValidationTests
{
    [Theory]
    [InlineData("$.price", false, "Giá sản phẩm")]
    [InlineData("request.stockQuantity", false, "Tồn kho")]
    [InlineData("$.categoryId", false, "Danh mục sản phẩm")]
    [InlineData("request.salePrice", false, "Giá khuyến mãi")]
    [InlineData("$.specifications", false, "Thông số kỹ thuật")]
    [InlineData("pageSize", false, "Số sản phẩm mỗi trang")]
    [InlineData("request.name", true, "Tên danh mục")]
    [InlineData("$.slug", true, "Slug danh mục")]
    public void ModelBindingErrors_ReturnVietnameseFieldMessages(
        string field, bool isCategory, string expected)
    {
        var errors = new ModelStateDictionary();
        errors.AddModelError(field, "The JSON value could not be converted.");
        var message = AdminVietnameseValidationAttribute.GetMessage(errors, isCategory);
        Assert.Contains(expected, message);
        Assert.DoesNotContain("JSON value could not", message);
    }

    [Fact]
    public void MalformedJson_ReturnsSafeVietnameseMessage()
    {
        var errors = new ModelStateDictionary();
        errors.AddModelError("$", "Unexpected character in JSON: secret value");
        var message = AdminVietnameseValidationAttribute.GetMessage(errors, false);
        Assert.Contains("Dữ liệu sản phẩm không hợp lệ", message);
        Assert.DoesNotContain("secret value", message);
    }

    [Fact]
    public void FilterRunsBeforeAutomaticApiControllerValidation()
    {
        Assert.True(new AdminVietnameseValidationAttribute().Order < -2000);
    }
}
