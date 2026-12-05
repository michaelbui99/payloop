using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;
using Payloop.Application.Abstractions;
using Payloop.Domain;
using Payloop.Domain.Entities;

namespace Payloop.Infrastructure.Persistence;

public sealed class PayloopDbContext(DbContextOptions<PayloopDbContext> options, ITenantContext tenantContext)
    : DbContext(options), IUnitOfWork
{
    private readonly ITenantContext _tenantContext = tenantContext;

    public DbSet<Tenant> Tenants => Set<Tenant>();

    public DbSet<BankProfile> BankProfiles => Set<BankProfile>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(PayloopDbContext).Assembly);
        modelBuilder.Entity<BankProfile>().HasQueryFilter(profile => profile.TenantId == _tenantContext.TenantId);

        foreach (var entityType in modelBuilder.Model.GetEntityTypes())
        {
            if (typeof(ITenantOwned).IsAssignableFrom(entityType.ClrType))
            {
                entityType.FindProperty(nameof(ITenantOwned.TenantId))!
                    .SetAfterSaveBehavior(PropertySaveBehavior.Throw);
            }
        }

        base.OnModelCreating(modelBuilder);
    }

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        StampTenantIds();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        StampTenantIds();
        return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
    }

    private void StampTenantIds()
    {
        foreach (var entry in ChangeTracker.Entries<ITenantOwned>().Where(entry => entry.State == EntityState.Added))
        {
            entry.Entity.TenantId = _tenantContext.TenantId;
        }
    }
}
