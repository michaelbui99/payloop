namespace Payloop.Domain.Entities;

/// <summary>The isolation boundary. Not tenant-owned itself.</summary>
public sealed class Tenant
{
    public Guid Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public DateTimeOffset CreatedAt { get; set; }
}
