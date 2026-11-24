using System.Security.Claims;
using BackendApi.DTOs;
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[Route("api/cart")]
[Authorize]
public class CartController : ControllerBase
{
    private readonly ICartService _cartService;

    public CartController(ICartService cartService) => _cartService = cartService;

    private long? CurrentUserId()
    {
        var claim = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
        return long.TryParse(claim, out var id) ? id : null;
    }

    private async Task<IActionResult> RunAsync(Func<long, Task<CartResponseDto>> action)
    {
        if (CurrentUserId() is not long userId)
            return Unauthorized(new { success = false, message = "Token không hợp lệ hoặc thiếu thông tin người dùng." });
        try
        {
            return Ok(new { success = true, data = await action(userId) });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
    }

    [HttpGet]
    public Task<IActionResult> GetCart() => RunAsync(id => _cartService.GetCartAsync(id));

    [HttpPost("items")]
    public Task<IActionResult> Add([FromBody] AddToCartRequestDto request) =>
        RunAsync(id => _cartService.AddAsync(id, request.ProductId, request.Quantity));

    [HttpPut("items/{productId:long}")]
    public Task<IActionResult> Update(long productId, [FromBody] UpdateCartItemRequestDto request) =>
        RunAsync(id => _cartService.UpdateQuantityAsync(id, productId, request.Quantity));

    [HttpDelete("items/{productId:long}")]
    public Task<IActionResult> Remove(long productId) =>
        RunAsync(id => _cartService.RemoveAsync(id, productId));
}
