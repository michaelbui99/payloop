using Microsoft.EntityFrameworkCore;
using Payloop.Application.Abstractions;
using Payloop.Infrastructure.Persistence;

namespace Payloop.Integration.Tests;

internal sealed class StubTenantContext(Guid tenantId) : ITenantContext
{
    public Guid TenantId { get; } = tenantId;
}

internal static class DbContextFactory
{
    public static PayloopDbContext Create(string connectionString, Guid tenantId)
    {
        var options = new DbContextOptionsBuilder<PayloopDbContext>()
            .UseNpgsql(connectionString)
            .Options;
        return new PayloopDbContext(options, new StubTenantContext(tenantId));
    }
}
