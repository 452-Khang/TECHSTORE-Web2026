using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[Authorize(Roles = "admin")]
[Route("api/admin/statistics")]
public sealed class AdminStatisticsController(StatisticsService service) : ControllerBase
{
    [HttpGet("overview")]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<IActionResult> Overview(CancellationToken cancellationToken) =>
        Ok(await service.GetOverviewAsync(cancellationToken));
}
