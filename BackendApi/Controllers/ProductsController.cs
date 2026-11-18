using BackendApi.DTOs;
using BackendApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BackendApi.Controllers;

[ApiController]
[AllowAnonymous]
[Route("api/products")]
public sealed class ProductsController(CatalogService catalog) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Search([FromQuery] CatalogQuery query, CancellationToken cancellationToken) =>
        Ok(await catalog.SearchAsync(query, cancellationToken));

    [HttpGet("brands")]
    public async Task<IActionResult> GetBrands(CancellationToken cancellationToken) =>
        Ok(await catalog.GetBrandsAsync(cancellationToken));

    [HttpGet("{id:long:min(1)}")]
    public async Task<IActionResult> GetById(long id, CancellationToken cancellationToken)
    {
        var product = await catalog.GetProductAsync(id, cancellationToken);
        return product is null ? NotFound(new { message = "Không tìm thấy sản phẩm." }) : Ok(product);
    }

    [HttpGet("slug/{slug}")]
    public async Task<IActionResult> GetBySlug(string slug, CancellationToken cancellationToken)
    {
        var product = await catalog.GetProductBySlugAsync(slug, cancellationToken);
        return product is null ? NotFound(new { message = "Không tìm thấy sản phẩm." }) : Ok(product);
    }
}
