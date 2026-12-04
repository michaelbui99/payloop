using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Payloop.Application.Health;
using Payloop.Infrastructure.Persistence;

namespace Payloop.Infrastructure.Health;

public sealed class HealthRepository(PayloopDbContext dbContext, ILogger<HealthRepository> logger) : IHealthRepository
{
    private static readonly TimeSpan ProbeTimeout = TimeSpan.FromSeconds(2);

    public async Task<bool> DatabaseAvailableAsync(CancellationToken cancellationToken)
    {
        try
        {
            using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
            timeout.CancelAfter(ProbeTimeout);
            await dbContext.Database.ExecuteSqlAsync($"SELECT 1", timeout.Token);
            return true;
        }
        catch (Exception exception) when (!cancellationToken.IsCancellationRequested)
        {
            // NFR-3/NFR-5: log the failure kind only, never the connection string.
            logger.LogWarning("Database health probe failed: {ErrorType}", exception.GetType().Name);
            return false;
        }
    }
}
