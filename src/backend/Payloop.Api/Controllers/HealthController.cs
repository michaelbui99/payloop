using Microsoft.AspNetCore.Mvc;
using Payloop.Api.Contracts.Health;
using Payloop.Application.Health;

namespace Payloop.Api.Controllers;

[ApiController]
[Route("api/v1/health")]
public sealed class HealthController(IHealthService healthService) : ControllerBase
{
    [HttpGet(Name = "GetHealth")]
    [ProducesResponseType<HealthResponseContract>(StatusCodes.Status200OK)]
    [ProducesResponseType<HealthResponseContract>(StatusCodes.Status503ServiceUnavailable)]
    public async Task<IActionResult> GetHealth(CancellationToken cancellationToken)
    {
        var health = await healthService.GetHealthAsync(cancellationToken);

        if (!health.DatabaseAvailable)
        {
            return StatusCode(
                StatusCodes.Status503ServiceUnavailable,
                new HealthResponseContract("degraded", "down"));
        }

        return Ok(new HealthResponseContract("ok", "ok"));
    }
}
