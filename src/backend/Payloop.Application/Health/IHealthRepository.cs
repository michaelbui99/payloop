namespace Payloop.Application.Health;

/// <summary>Reachability probe for the database. Never throws (NFR-1).</summary>
public interface IHealthRepository
{
    Task<bool> DatabaseAvailableAsync(CancellationToken cancellationToken);
}
