using BackendApi.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BackendApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class HealthController : ControllerBase
    {
        private readonly AppDbContext _context;

        public HealthController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("db")]
        public async Task<IActionResult> CheckDatabase()
        {
            try
            {
                bool canConnect = await _context.Database.CanConnectAsync();
                if (canConnect)
                {
                    return Ok(new
                    {
                        status = "Connected",
                        database = _context.Database.GetDbConnection().Database,
                        timestamp = DateTime.UtcNow
                    });
                }

                return StatusCode(503, new
                {
                    status = "Disconnected",
                    message = "Không thể kết nối tới SQL Server. Kiểm tra lại dịch vụ SQL Server hoặc chuỗi kết nối trong .env."
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    status = "Error",
                    message = ex.Message
                });
            }
        }
    }
}