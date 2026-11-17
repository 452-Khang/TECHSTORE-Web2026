using System.ComponentModel.DataAnnotations;

namespace BackendApi.DTOs;

public class AddToCartRequestDto
{
    [Range(1, int.MaxValue, ErrorMessage = "Sản phẩm không hợp lệ.")]
    public int ProductId { get; set; }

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
    public int ProductId { get; set; }
    public string ProductTitle { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }
    public int Stock { get; set; }
    public decimal SubTotal => UnitPrice * Quantity;
}

public class CartResponseDto
{
    public List<CartItemResponseDto> Items { get; set; } = new();
    public int TotalQuantity => Items.Sum(i => i.Quantity);
    public decimal TotalAmount => Items.Sum(i => i.SubTotal);
}