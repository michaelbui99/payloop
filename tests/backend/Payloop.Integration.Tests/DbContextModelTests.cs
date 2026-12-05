using Microsoft.EntityFrameworkCore;
using Payloop.Domain;
using Payloop.Infrastructure.Persistence;

namespace Payloop.Integration.Tests;

public sealed class DbContextModelTests
{
    [Fact] // BR-2, NFR-4: every tenant-owned entity is filtered by the current tenant.
    public void Every_tenant_owned_entity_has_a_query_filter_BR2_NFR4()
    {
        var options = new DbContextOptionsBuilder<PayloopDbContext>()
            .UseNpgsql("Host=localhost;Port=1;Database=payloop;Username=payloop;Password=payloop")
            .Options;
        using var context = new PayloopDbContext(options, new StubTenantContext(Guid.CreateVersion7()));

        var tenantOwnedEntityTypes = context.Model.GetEntityTypes()
            .Where(entityType => typeof(ITenantOwned).IsAssignableFrom(entityType.ClrType))
            .ToList();

        Assert.NotEmpty(tenantOwnedEntityTypes);
        foreach (var entityType in tenantOwnedEntityTypes)
        {
            // EF Core 10 replaced GetQueryFilter() with the (named) filter collection.
            Assert.NotEmpty(entityType.GetDeclaredQueryFilters());
        }
    }
}
