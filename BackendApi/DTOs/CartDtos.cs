using System.ComponentModel.DataAnnotations;

namespace BackendApi.DTOs;

public class AddToCartRequestDto
{
    [Range(typeof(long), "1", "9223372036854775807", ErrorMessage = "Sản phẩm không hợp lệ.")]
    public long ProductId { get; set; }

    [Range(1, 99, ErrorMessage = "Số lượng phải từ 1 đến 99.")]
    public int Quantity { get; set; } = 1;
}

public class UpdateCartItemRequestDto
{
    [Range(1, 99, ErrorMessage = "Số lượng phải từ 1 đến 99.")]
    public int Quantity { get; set; }
}

public class CartItemResponseDto
{
    public long ProductId { get; set; }
    public string ProductTitle { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public string? ProductSlug { get; set; }
    public bool IsAvailable { get; set; }
    public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }
    public long Stock { get; set; }
    public decimal SubTotal => UnitPrice * Quantity;
}

public class CartResponseDto
{
    public List<CartItemResponseDto> Items { get; set; } = new();
    public int TotalQuantity => Items.Sum(i => i.Quantity);
    public decimal TotalAmount => Items.Sum(i => i.SubTotal);
}
