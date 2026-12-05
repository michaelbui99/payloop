using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Npgsql;
using Payloop.Application.Health;
using Payloop.Infrastructure.Persistence;

namespace Payloop.Infrastructure.Health;

public sealed class HealthRepository(PayloopDbContext dbContext, ILogger<HealthRepository> logger) : IHealthRepository
{
    private const int ProbeTimeoutSeconds = 2;

    public async Task<bool> DatabaseAvailableAsync(CancellationToken cancellationToken)
    {
        var connectionString = dbContext.Database.GetConnectionString();
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            return false;
        }

        // Npgsql's own Timeout bounds the connect phase; the linked token bounds the query.
        var settings = new NpgsqlConnectionStringBuilder(connectionString) { Timeout = ProbeTimeoutSeconds };

        try
        {
            using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
            timeout.CancelAfter(TimeSpan.FromSeconds(ProbeTimeoutSeconds));

            await using var connection = new NpgsqlConnection(settings.ConnectionString);
            await connection.OpenAsync(timeout.Token);
            await using var command = new NpgsqlCommand("SELECT 1", connection);
            await command.ExecuteScalarAsync(timeout.Token);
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
