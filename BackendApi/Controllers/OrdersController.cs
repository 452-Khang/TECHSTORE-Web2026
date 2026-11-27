using BackendApi.DTOs;
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace BackendApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class OrdersController : ControllerBase
    {
        private readonly IOrderService _orderService;

        public OrdersController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        [HttpPost]
        [Authorize(Roles = "customer,Customer")]
        public async Task<IActionResult> PlaceOrder([FromBody] PlaceOrderRequestDto request,
            [FromServices] PaymentService payments, [FromServices] MomoPaymentService momo)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!long.TryParse(userIdClaim, out long userId))
                return Unauthorized(new { message = "Vui lòng đăng nhập để đặt hàng." });

            var paymentAvailable = request.PaymentMethod switch
            {
                "COD" => true,
                "VNPAY" => payments.IsVnpayAvailable,
                "MOMO" => momo.IsAvailable,
                _ => false
            };
            if (!paymentAvailable)
                return BadRequest(new { message = "Phương thức thanh toán này hiện chưa khả dụng." });

            try
            {
                var order = await _orderService.PlaceOrderAsync(userId, request);
                return Ok(order);
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                // Trả về lỗi rõ ràng khi giỏ trống, hết hàng hoặc vượt tồn kho
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
