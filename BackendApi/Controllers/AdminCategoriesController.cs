using BackendApi.Filters;
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[AdminVietnameseValidation]
[Route("api/admin/categories")]
[Authorize(Roles = "admin")]
public class AdminCategoriesController : ControllerBase
{
    private readonly CategoryService _service;

    public AdminCategoriesController(CategoryService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var category = await _service.GetByIdAsync(id);
        return category == null
            ? NotFound(new { message = "Không tìm thấy danh mục." })
            : Ok(category);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CategoryRequest request)
    {
        var result = await _service.CreateAsync(request);
        if (result.Error != null) return CategoryError(result.Error);
        return CreatedAtAction(nameof(GetById), new { id = result.Data!.Id }, result.Data);
    }

    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, [FromBody] CategoryRequest request)
    {
        var result = await _service.UpdateAsync(id, request);
        if (result.Error != null) return CategoryError(result.Error);
        return Ok(result.Data);
    }

    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var error = await _service.DeleteAsync(id);
        return error == null ? NoContent() : CategoryError(error);
    }

    private IActionResult CategoryError(string error) => error switch
    {
        "not_found" => NotFound(new { message = "Không tìm thấy danh mục." }),
        "invalid_name" => BadRequest(new { message = "Tên danh mục bắt buộc, tối đa 100 ký tự." }),
        "invalid_slug" => BadRequest(new { message = "Slug không hợp lệ hoặc vượt 120 ký tự." }),
        "duplicate_name" => Conflict(new { message = "Tên danh mục đã tồn tại." }),
        "duplicate_slug" => Conflict(new { message = "Slug danh mục đã tồn tại." }),
        "duplicate" => Conflict(new { message = "Tên hoặc slug danh mục đã tồn tại." }),
        "has_products" => Conflict(new { message = "Không thể xóa danh mục đang có sản phẩm." }),
        _ => StatusCode(500, new { message = "Không thể xử lý danh mục." })
    };
}
