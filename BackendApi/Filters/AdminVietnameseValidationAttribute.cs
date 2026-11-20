using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace BackendApi.Filters;

/// <summary>
/// Ngày 9 / TV4: trả lỗi 400 tiếng Việt khi ASP.NET Core không bind được dữ liệu
/// (ví dụ price: "abc", stockQuantity: null, JSON sai cú pháp).
/// Dùng riêng cho AdminCategoriesController và AdminProductsController.
/// Order phải trước ModelStateInvalidFilter mặc định của [ApiController] (-2000).
/// Kiểm tra nghiệp vụ và lỗi 409 vẫn do Service/Controller hiện có xử lý.
/// </summary>
[AttributeUsage(AttributeTargets.Class)]
public sealed class AdminVietnameseValidationAttribute : ActionFilterAttribute
{
    public AdminVietnameseValidationAttribute() => Order = -2100;

    public override void OnActionExecuting(ActionExecutingContext context)
    {
        if (context.ModelState.IsValid) return;

        var isCategory = string.Equals(
            context.RouteData.Values["controller"]?.ToString(),
            "AdminCategories", StringComparison.OrdinalIgnoreCase);
        context.Result = new BadRequestObjectResult(new
        {
            message = GetMessage(context.ModelState, isCategory)
        });
    }

    /// <summary>Chỉ trả thông báo đã biên soạn, không làm lộ nội dung lỗi parser.</summary>
    public static string GetMessage(ModelStateDictionary modelState, bool isCategory)
    {
        foreach (var pair in modelState)
        {
            if (pair.Value == null || pair.Value.Errors.Count == 0) continue;
            var key = pair.Key.ToLowerInvariant();
            // Model binding keys thường có dạng "$.price" hoặc "request.price".
            var field = key.Split(new[] { '.', '[', ']' }, StringSplitOptions.RemoveEmptyEntries)
                .LastOrDefault() ?? "";
            var message = isCategory ? field switch
            {
                "name" => "Tên danh mục phải là chuỗi hợp lệ, tối đa 100 ký tự.",
                "slug" => "Slug danh mục phải là chuỗi hợp lệ, tối đa 120 ký tự.",
                _ => null
            } : field switch
            {
                "name" or "title" => "Tên sản phẩm phải là chuỗi hợp lệ, tối đa 200 ký tự.",
                "brand" or "author" => "Thương hiệu phải là chuỗi hợp lệ, tối đa 100 ký tự.",
                "categoryid" => "Danh mục sản phẩm phải là mã số nguyên dương hợp lệ.",
                "price" => "Giá sản phẩm phải là số lớn hơn 0 và có tối đa 2 chữ số thập phân.",
                "saleprice" => "Giá khuyến mãi phải là số từ 0 đến dưới giá gốc.",
                "stockquantity" or "stock" => "Tồn kho phải là số nguyên từ 0 đến 4.294.967.295.",
                "specifications" => "Thông số kỹ thuật phải là đối tượng JSON hợp lệ.",
                "isvisible" or "isactive" => "Trạng thái hiển thị phải là true hoặc false.",
                "imagepath" => "Đường dẫn ảnh phải là chuỗi hợp lệ, tối đa 500 ký tự.",
                "slug" => "Slug sản phẩm phải là chuỗi hợp lệ.",
                "keyword" => "Từ khóa tìm kiếm không được vượt 200 ký tự.",
                "page" => "Số trang phải là số nguyên từ 1 trở lên.",
                "pagesize" => "Số sản phẩm mỗi trang phải từ 1 đến 100.",
                _ => null
            };
            if (message != null) return message;
        }
        return isCategory
            ? "Dữ liệu danh mục không hợp lệ. Vui lòng kiểm tra các trường đã nhập và định dạng JSON."
            : "Dữ liệu sản phẩm không hợp lệ. Vui lòng kiểm tra các trường đã nhập và định dạng JSON.";
    }
}
