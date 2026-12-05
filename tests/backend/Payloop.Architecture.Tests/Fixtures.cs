using Payloop.Application.Health;

namespace Payloop.Architecture.Tests;

// Deliberate violations, used to prove the architecture rules catch them (AC-2).
public sealed class BadController
{
    public Payloop.Infrastructure.Persistence.PayloopDbContext? DbContext { get; set; }
}

public sealed class BadDomainEntity
{
    public IHealthService? Service { get; set; }
}

public sealed class BadApplicationService
{
    public IQueryable<object> GetProfiles() => Array.Empty<object>().AsQueryable();
}

public interface IBankProfileRepository
{
}

public sealed class BadRepositoryController(IBankProfileRepository repository)
{
    public IBankProfileRepository Repository { get; } = repository;
}
