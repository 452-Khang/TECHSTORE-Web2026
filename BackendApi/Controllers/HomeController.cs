using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[AllowAnonymous]
[Route("api/home")]
public sealed class HomeController(CatalogService catalog) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken cancellationToken) =>
        Ok(await catalog.GetHomeAsync(cancellationToken));
}
