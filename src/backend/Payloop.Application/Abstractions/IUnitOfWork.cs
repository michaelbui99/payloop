namespace Payloop.Application.Abstractions;

/// <summary>Commits the work of one use case. Repositories never save.</summary>
public interface IUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
