namespace Payloop.Application.Abstractions;

/// <summary>The current tenant. Never supplied by the client (ADR-0003, BR-1).</summary>
public interface ITenantContext
{
    Guid TenantId { get; }
}
