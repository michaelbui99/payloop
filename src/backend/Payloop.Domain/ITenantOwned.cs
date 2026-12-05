namespace Payloop.Domain;

/// <summary>Marks an entity whose rows belong to exactly one tenant (ADR-0003).</summary>
public interface ITenantOwned
{
    Guid TenantId { get; set; }
}
