using Microsoft.Extensions.Options;
using Payloop.Application.Abstractions;

namespace Payloop.Infrastructure.Tenancy;

/// <summary>Single-user today: every request runs as the seeded default tenant.</summary>
public sealed class DefaultTenantContext(IOptions<TenancyOptions> options) : ITenantContext
{
    public Guid TenantId { get; } = options.Value.DefaultTenantId;
}
