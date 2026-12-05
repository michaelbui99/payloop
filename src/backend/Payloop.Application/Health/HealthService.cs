namespace Payloop.Application.Health;

public sealed record HealthStatus(bool DatabaseAvailable);

public interface IHealthService
{
    Task<HealthStatus> GetHealthAsync(CancellationToken cancellationToken);
}

public sealed class HealthService(IHealthRepository repository) : IHealthService
{
    public async Task<HealthStatus> GetHealthAsync(CancellationToken cancellationToken)
    {
        var available = await repository.DatabaseAvailableAsync(cancellationToken);
        return new HealthStatus(available);
    }
}
