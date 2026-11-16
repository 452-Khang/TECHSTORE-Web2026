
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[Route("api/admin/categories")]
[Authorize(Roles = "admin")]
public class AdminCategoriesController : ControllerBase
{
    private readonly CategoryService _service;

    public AdminCategoriesController(CategoryService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        return Ok(await _service.GetAllAsync());
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var item = await _service.GetByIdAsync(id);

        if (item == null)
            return NotFound(new { message = "Không tìm thấy danh mục." });

        return Ok(item);
    }

    [HttpPost]
    public async Task<IActionResult> Create(CategoryRequest request)
    {
        var result = await _service.CreateAsync(request);

        if (result.Error == "invalid")
            return BadRequest(new { message = "Tên phải có 1–100 ký tự; slug tối đa 120 ký tự, chỉ gồm a-z, 0-9 và dấu gạch ngang." });

        if (result.Error == "duplicate")
            return Conflict(new { message = "Tên hoặc slug danh mục đã tồn tại." });

        return CreatedAtAction(
            nameof(GetById),
            new { id = result.Data!.Id },
            result.Data);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, CategoryRequest request)
    {
        var result = await _service.UpdateAsync(id, request);

        if (result.Error == "not_found")
            return NotFound(new { message = "Không tìm thấy danh mục." });

        if (result.Error == "invalid")
            return BadRequest(new { message = "Tên hoặc slug danh mục không hợp lệ." });

        if (result.Error == "duplicate")
            return Conflict(new { message = "Tên hoặc slug danh mục đã tồn tại." });

        return Ok(result.Data);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var error = await _service.DeleteAsync(id);

        if (error == "not_found")
            return NotFound(new { message = "Không tìm thấy danh mục." });

        if (error == "has_products")
            return Conflict(new
            {
                message = "Không thể xóa danh mục đang có sản phẩm."
            });

        return NoContent();
    }
}
