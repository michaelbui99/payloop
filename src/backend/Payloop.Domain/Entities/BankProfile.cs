using System.Text.Json;

namespace Payloop.Domain.Entities;

/// <summary>
/// A saved column mapping for one bank/export format. The scaffold only needs the
/// table so the tenant filter is real; <c>statement-import</c> owns the semantics.
/// </summary>
public sealed class BankProfile : ITenantOwned
{
    public const string EmptyMapping = "{}";

    public Guid Id { get; set; } = Guid.CreateVersion7();

    public Guid TenantId { get; set; }

    public string Name { get; set; } = string.Empty;

    /// <summary>Column mapping, stored as <c>jsonb</c>.</summary>
    public JsonDocument ColumnMapping { get; set; } = JsonDocument.Parse(EmptyMapping);

    public string Delimiter { get; set; } = ",";

    public string DateFormat { get; set; } = "yyyy-MM-dd";

    public string DecimalSeparator { get; set; } = ".";

    public DateTimeOffset CreatedAt { get; set; }
}
