using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Payloop.Domain.Entities;

namespace Payloop.Infrastructure.Persistence.Configurations;

public sealed class BankProfileConfiguration : IEntityTypeConfiguration<BankProfile>
{
    public void Configure(EntityTypeBuilder<BankProfile> builder)
    {
        builder.ToTable("bank_profiles");
        builder.HasKey(profile => profile.Id);
        builder.Property(profile => profile.Id).HasColumnName("id");
        builder.Property(profile => profile.TenantId).HasColumnName("tenant_id").IsRequired();
        builder.Property(profile => profile.Name).HasColumnName("name").IsRequired();
        builder.Property(profile => profile.ColumnMapping).HasColumnName("column_mapping").HasColumnType("jsonb").IsRequired();
        builder.Property(profile => profile.Delimiter).HasColumnName("delimiter").IsRequired();
        builder.Property(profile => profile.DateFormat).HasColumnName("date_format").IsRequired();
        builder.Property(profile => profile.DecimalSeparator).HasColumnName("decimal_separator").IsRequired();
        builder.Property(profile => profile.CreatedAt)
            .HasColumnName("created_at")
            .HasDefaultValueSql("now()")
            .ValueGeneratedOnAdd();
        builder.HasOne<Tenant>()
            .WithMany()
            .HasForeignKey(profile => profile.TenantId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.HasIndex(profile => new { profile.TenantId, profile.Name }).IsUnique();
    }
}
