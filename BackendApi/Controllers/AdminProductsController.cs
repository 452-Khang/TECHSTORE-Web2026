using BackendApi.DTOs;
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[Authorize(Roles = "admin")]
[Route("api/admin/products")]
public class AdminProductsController : ControllerBase
{
    private const long MaxImageBytes = 2 * 1024 * 1024;
    private readonly ProductService _service;
    private readonly IWebHostEnvironment _environment;
    private readonly ILogger<AdminProductsController> _logger;

    public AdminProductsController(ProductService service, IWebHostEnvironment environment,
        ILogger<AdminProductsController> logger)
    {
        _service = service;
        _environment = environment;
        _logger = logger;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var product = await _service.GetByIdAsync(id);
        return product == null ? NotFound(new { message = "Không tìm thấy sản phẩm." }) : Ok(product);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] ProductUpsertRequest request)
    {
        var result = await _service.CreateAsync(request);
        if (result.Error != null) return ProductError(result.Error);
        return CreatedAtAction(nameof(GetById), new { id = result.Data!.Id }, result.Data);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] ProductUpsertRequest request)
    {
        var result = await _service.UpdateAsync(id, request);
        return result.Error == null ? Ok(result.Data) : ProductError(result.Error);
    }

    [HttpPatch("{id:int}/visibility")]
    public async Task<IActionResult> SetVisibility(int id, [FromBody] ProductVisibilityRequest request)
    {
        var result = await _service.SetVisibilityAsync(id, request.IsActive);
        return result.Error == null ? Ok(result.Data) : ProductError(result.Error);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var error = await _service.DeleteAsync(id);
        return error == null ? NoContent() : ProductError(error);
    }

    /// <summary>Upload 1 ảnh jpg/png, <= 2 MiB, tên GUID. Header Content-Type là không đủ để kiểm tra.</summary>
    [HttpPost("{id:int}/image")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(MaxImageBytes + 128 * 1024)]
    public async Task<IActionResult> UploadImage(int id, [FromForm] IFormFile? file, CancellationToken ct)
    {
        if (file == null || file.Length == 0 || file.Length > MaxImageBytes)
            return BadRequest(new { message = "Ảnh phải có dung lượng từ 1 byte đến 2 MB." });

        if (await _service.GetByIdAsync(id) == null)
            return NotFound(new { message = "Không tìm thấy sản phẩm." });

        var originalExtension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (originalExtension is not (".jpg" or ".jpeg" or ".png"))
            return BadRequest(new { message = "Chỉ chấp nhận file .jpg, .jpeg hoặc .png." });

        // Xác minh chữ ký từ nội dung + byte kết thúc; không tin tên file hay MIME do client gửi.
        byte[] content;
        await using (var memory = new MemoryStream((int)file.Length))
        {
            await file.CopyToAsync(memory, ct);
            content = memory.ToArray();
        }
        if (content.Length < 12 || content.Length > MaxImageBytes)
            return BadRequest(new { message = "Nội dung ảnh không hợp lệ." });
        var head = content.AsSpan(0, 8);
        var tail = content.AsSpan(content.Length - 12, 12);

        bool png = head.SequenceEqual(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 })
            && tail.SequenceEqual(new byte[] { 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130 });
        bool jpeg = head[0] == 0xFF && head[1] == 0xD8 && head[2] == 0xFF
            && tail[10] == 0xFF && tail[11] == 0xD9;
        if (!png && !jpeg)
            return BadRequest(new { message = "File không có cấu trúc cơ bản của ảnh JPG/PNG hợp lệ." });
        if ((png && originalExtension != ".png") ||
            (jpeg && originalExtension is not (".jpg" or ".jpeg")))
            return BadRequest(new { message = "Đuôi file không khớp định dạng nội dung ảnh." });

        // Đây là kiểm tra chữ ký cơ bản; môi trường production nên bổ sung thư viện giải mã ảnh đầy đủ.
        var folder = Path.Combine(_environment.ContentRootPath, "wwwroot", "uploads", "products");
        Directory.CreateDirectory(folder);
        string generatedName = $"{Guid.NewGuid():N}.{(png ? "png" : "jpg")}";
        string fullPath = Path.Combine(folder, generatedName);
        try
        {
            await using (var output = new FileStream(fullPath, FileMode.CreateNew, FileAccess.Write, FileShare.None))
            {
                await output.WriteAsync(content, ct);
            }
            var result = await _service.SetImageAsync(id, $"/uploads/products/{generatedName}");
            if (result.Error != null)
            {
                System.IO.File.Delete(fullPath);
                return ProductError(result.Error);
            }
            _logger.LogInformation("TM-12: Đã tải ảnh {FileName} cho sản phẩm {ProductId}", generatedName, id);
            return Ok(result.Data);
        }
        catch
        {
            if (System.IO.File.Exists(fullPath)) System.IO.File.Delete(fullPath);
            throw;
        }
    }

    private IActionResult ProductError(string error) => error switch
    {
        "not_found" => NotFound(new { message = "Không tìm thấy sản phẩm." }),
        "invalid_title" => BadRequest(new { message = "Tên sản phẩm bắt buộc, tối đa 200 ký tự." }),
        "invalid_author" => BadRequest(new { message = "Tác giả bắt buộc, tối đa 150 ký tự." }),
        "invalid_category" => BadRequest(new { message = "Danh mục không tồn tại." }),
        "invalid_price" => BadRequest(new { message = "Giá phải > 0 và là số nguyên VNĐ hợp lệ." }),
        "invalid_stock" => BadRequest(new { message = "Tồn kho không được âm." }),
        "has_orders" => Conflict(new { message = "Sản phẩm đã có đơn hàng; hãy ẩn thay vì xóa." }),
        "has_cart" => Conflict(new { message = "Sản phẩm đang nằm trong giỏ hàng; hãy ẩn thay vì xóa." }),
        "has_references" => Conflict(new { message = "Sản phẩm đang được sử dụng, không thể xóa." }),
        _ => StatusCode(500, new { message = "Không thể xử lý sản phẩm." })
    };
}
