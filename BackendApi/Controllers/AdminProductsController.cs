using System.Text.Json;
using BackendApi.Data;
using BackendApi.Filters;
using BackendApi.DTOs;
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[AdminVietnameseValidation]
[Authorize(Roles = "admin")]
[Route("api/admin/products")]
public class AdminProductsController : ControllerBase
{
    private const long MaxImageBytes = 2 * 1024 * 1024;
    private const long MaxProductUploadBytes = MaxImageBytes * (ProductImagePaths.MaximumSecondaryImages + 1) + 128 * 1024;
    private static readonly JsonSerializerOptions ProductJsonOptions = new(JsonSerializerDefaults.Web);
    private readonly ProductService _service;
    private readonly AppDbContext _db;
    private readonly IWebHostEnvironment _environment;
    private readonly ILogger<AdminProductsController> _logger;

    public AdminProductsController(ProductService service, AppDbContext db, IWebHostEnvironment environment,
        ILogger<AdminProductsController> logger)
    {
        _service = service;
        _db = db;
        _environment = environment;
        _logger = logger;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] AdminProductQuery query,
        CancellationToken cancellationToken) =>
        Ok(await _service.GetPageAsync(query, cancellationToken));

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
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

    [HttpPut("{id:long}")]
    public async Task<IActionResult> Update(long id, [FromBody] ProductUpsertRequest request)
    {
        var result = await _service.UpdateAsync(id, request);
        return result.Error == null ? Ok(result.Data) : ProductError(result.Error);
    }

    [HttpPost("with-images")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(MaxProductUploadBytes)]
    public Task<IActionResult> CreateWithImages([FromForm] ProductImagesForm form, CancellationToken ct) =>
        SaveProductWithImagesAsync(null, form, ct);

    [HttpPut("{id:long}/with-images")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(MaxProductUploadBytes)]
    public Task<IActionResult> UpdateWithImages(long id, [FromForm] ProductImagesForm form, CancellationToken ct) =>
        SaveProductWithImagesAsync(id, form, ct);

    [HttpPatch("{id:long}/visibility")]
    public async Task<IActionResult> SetVisibility(long id, [FromBody] ProductVisibilityRequest request)
    {
        var result = await _service.SetVisibilityAsync(id, request.IsVisible);
        return result.Error == null ? Ok(result.Data) : ProductError(result.Error);
    }

    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Delete(long id)
    {
        var error = await _service.DeleteAsync(id);
        return error == null ? NoContent() : ProductError(error);
    }

    /// <summary>Upload 1 ảnh jpg/png, <= 2 MiB, tên GUID. Header Content-Type là không đủ để kiểm tra.</summary>
    [HttpPost("{id:long}/image")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(MaxImageBytes + 128 * 1024)]
    public async Task<IActionResult> UploadImage(long id, IFormFile? file, CancellationToken ct)
    {
        var (image, error) = await ReadImageAsync(file, ct);
        if (image == null) return BadRequest(new { message = error });

        var result = await StoreAndSaveAsync([image], () => _service.SetImageAsync(id, image.Url), ct);
        return result.Error == null ? Ok(result.Data) : ProductError(result.Error);
    }

    private async Task<IActionResult> SaveProductWithImagesAsync(long? id, ProductImagesForm form, CancellationToken ct)
    {
        ProductUpsertRequest? request;
        try
        {
            request = JsonSerializer.Deserialize<ProductUpsertRequest>(form.Product, ProductJsonOptions);
        }
        catch (JsonException)
        {
            return BadRequest(new { message = "Dữ liệu sản phẩm không hợp lệ." });
        }
        if (request == null) return BadRequest(new { message = "Dữ liệu sản phẩm không hợp lệ." });

        var retained = request.ImagesUrl;
        if (form.Gallery.Count > 0 && retained == null && id.HasValue)
        {
            var current = await _service.GetByIdAsync(id.Value);
            if (current == null) return ProductError("not_found");
            retained = current.ImagesUrl;
        }
        if ((retained?.Count ?? 0) + form.Gallery.Count > ProductImagePaths.MaximumSecondaryImages)
            return BadRequest(new { message = "Sản phẩm có tối đa 3 ảnh phụ." });

        var uploads = new List<PendingImage>();
        var galleryPaths = retained?.ToList() ?? [];
        foreach (var file in form.Gallery)
        {
            var (image, error) = await ReadImageAsync(file, ct);
            if (image == null) return BadRequest(new { message = $"Ảnh phụ {uploads.Count + 1}. {error}" });
            uploads.Add(image);
            galleryPaths.Add(image.Url);
        }
        if (form.Gallery.Count > 0) request = request with { ImagesUrl = galleryPaths };
        if (form.Thumbnail != null)
        {
            var (image, error) = await ReadImageAsync(form.Thumbnail, ct);
            if (image == null) return BadRequest(new { message = $"Ảnh đại diện. {error}" });
            uploads.Add(image);
            request = request with { ImagePath = image.Url };
        }

        Task<ProductOperationResult> SaveAsync() => id.HasValue
            ? _service.UpdateAsync(id.Value, request)
            : _service.CreateAsync(request);
        var result = uploads.Count == 0 ? await SaveAsync() : await StoreAndSaveAsync(uploads, SaveAsync, ct);
        if (result.Error != null) return ProductError(result.Error);
        return id.HasValue ? Ok(result.Data) : CreatedAtAction(nameof(GetById), new { id = result.Data!.Id }, result.Data);
    }

    private sealed record PendingImage(string FileName, byte[] Content)
    {
        public string Url => $"/images/products/{FileName}";
    }

    private static async Task<(PendingImage? Image, string? Error)> ReadImageAsync(IFormFile? file, CancellationToken ct)
    {
        if (file == null || file.Length == 0 || file.Length > MaxImageBytes)
            return (null, "Ảnh phải có dung lượng từ 1 byte đến 2 MB.");
        var originalExtension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (originalExtension is not (".jpg" or ".jpeg" or ".png"))
            return (null, "Chỉ chấp nhận file .jpg, .jpeg hoặc .png.");

        // Xác minh chữ ký từ nội dung + byte kết thúc; không tin tên file hay MIME do client gửi.
        byte[] content;
        await using (var memory = new MemoryStream((int)file.Length))
        {
            await file.CopyToAsync(memory, ct);
            content = memory.ToArray();
        }
        if (content.Length < 12 || content.Length > MaxImageBytes)
            return (null, "Nội dung ảnh không hợp lệ.");
        var head = content.AsSpan(0, 8);
        var tail = content.AsSpan(content.Length - 12, 12);

        bool png = head.SequenceEqual(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 })
            && tail.SequenceEqual(new byte[] { 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130 });
        bool jpeg = head[0] == 0xFF && head[1] == 0xD8 && head[2] == 0xFF
            && tail[10] == 0xFF && tail[11] == 0xD9;
        if (!png && !jpeg)
            return (null, "File không có cấu trúc cơ bản của ảnh JPG/PNG hợp lệ.");
        if ((png && originalExtension != ".png") ||
            (jpeg && originalExtension is not (".jpg" or ".jpeg")))
            return (null, "Đuôi file không khớp định dạng nội dung ảnh.");
        return (new PendingImage($"{Guid.NewGuid():N}.{(png ? "png" : "jpg")}", content), null);
    }

    private async Task<ProductOperationResult> StoreAndSaveAsync(IReadOnlyList<PendingImage> uploads,
        Func<Task<ProductOperationResult>> save, CancellationToken ct)
    {
        var webRoot = _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot");
        var folder = Path.Combine(webRoot, "images", "products");
        Directory.CreateDirectory(folder);
        var written = new List<string>();
        var commitStarted = false;
        await using var transaction = await _db.Database.BeginTransactionAsync(ct);
        try
        {
            foreach (var image in uploads)
            {
                var path = Path.Combine(folder, image.FileName);
                await using var output = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.None);
                written.Add(path);
                await output.WriteAsync(image.Content, ct);
            }
            var result = await save();
            if (result.Error != null) return result;

            // Keep the files if committing has an uncertain outcome.
            commitStarted = true;
            await transaction.CommitAsync(CancellationToken.None);
            return result;
        }
        finally
        {
            if (!commitStarted)
            {
                foreach (var path in written)
                {
                    try { System.IO.File.Delete(path); }
                    catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
                    {
                        _logger.LogWarning(ex, "Không thể dọn ảnh chưa lưu {FileName}", Path.GetFileName(path));
                    }
                }
            }
        }
    }

    private IActionResult ProductError(string error) => error switch
    {
        "not_found" => NotFound(new { message = "Không tìm thấy sản phẩm." }),
        "invalid_name" => BadRequest(new { message = "Tên sản phẩm bắt buộc, tối đa 200 ký tự." }),
        "invalid_brand" => BadRequest(new { message = "Thương hiệu tối đa 100 ký tự." }),
        "invalid_slug" => BadRequest(new { message = "Slug không hợp lệ hoặc vượt 220 ký tự." }),
        "duplicate_slug" => Conflict(new { message = "Slug sản phẩm đã tồn tại." }),
        "invalid_category" => BadRequest(new { message = "Danh mục không tồn tại." }),
        "invalid_price" => BadRequest(new { message = "Giá phải là số VND nguyên, lớn hơn 0 và nằm trong giới hạn BIGINT." }),
        "invalid_sale_price" => BadRequest(new { message = "Giá khuyến mãi phải là số VND nguyên từ 0 đến dưới giá gốc." }),
        "invalid_stock_quantity" => BadRequest(new { message = "Tồn kho phải từ 0 đến 2.147.483.647." }),
        "invalid_specifications" => BadRequest(new { message = "Thông số kỹ thuật phải là một đối tượng JSON." }),
        "invalid_image_path" => BadRequest(new { message = "Đường dẫn ảnh tối đa 500 ký tự." }),
        "invalid_images" => BadRequest(new { message = "Danh sách imagesUrl có tối đa 3 ảnh phụ, mỗi đường dẫn phải khác nhau, không rỗng và tối đa 500 ký tự." }),
        "has_orders" => Conflict(new { message = "Sản phẩm đã có đơn hàng; hãy ẩn thay vì xóa." }),
        "has_cart" => Conflict(new { message = "Sản phẩm đang nằm trong giỏ hàng; hãy ẩn thay vì xóa." }),
        "has_references" => Conflict(new { message = "Sản phẩm đang được sử dụng, không thể xóa." }),
        _ => StatusCode(500, new { message = "Không thể xử lý sản phẩm." })
    };
}
