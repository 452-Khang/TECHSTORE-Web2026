namespace BackendApi.DTOs;

// TM-12: DTO dùng tên cột C# hiện tại của dự án bán sách (Title, Author, IsActive).
// Không sửa Model Product hay Migration của các thành viên khác.
public sealed record ProductUpsertRequest(
    string? Title,
    string? Author,
    string? Description,
    int CategoryId,
    decimal Price,
    int Stock,
    bool IsActive = true);

public sealed record AdminProductDto(
    int Id,
    string Title,
    string Author,
    string? Description,
    int CategoryId,
    string? CategoryName,
    decimal Price,
    int Stock,
    string? ImageUrl,
    bool IsActive,
    DateTime CreatedAt);

public sealed record ProductVisibilityRequest(bool IsActive);

public sealed record ProductOperationResult(AdminProductDto? Data, string? Error);
