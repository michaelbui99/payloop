using Microsoft.EntityFrameworkCore;
using Npgsql;
using Payloop.Domain.Entities;

namespace Payloop.Integration.Tests;

public sealed class TenantIsolationTests(PostgresFixture fixture) : IClassFixture<PostgresFixture>, IAsyncLifetime
{
    private string _connectionString = string.Empty;

    public async ValueTask InitializeAsync() =>
        _connectionString = (await TestDatabaseFactory.CreateAsync(fixture.ConnectionString)).ConnectionString;

    public ValueTask DisposeAsync() => ValueTask.CompletedTask;

    [Fact] // AC-4, BR-1, BR-2: only the current tenant's rows are returned and inserts are stamped.
    public async Task Tenant_scoped_context_reads_its_rows_only_and_stamps_inserts()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var tenantA = Guid.CreateVersion7();
        var tenantB = Guid.CreateVersion7();

        await using (var context = DbContextFactory.Create(_connectionString, tenantA))
        {
            context.Tenants.Add(new Tenant { Id = tenantA, Name = "Tenant A", CreatedAt = DateTimeOffset.UtcNow });
            context.Tenants.Add(new Tenant { Id = tenantB, Name = "Tenant B", CreatedAt = DateTimeOffset.UtcNow });
            await context.SaveChangesAsync(cancellationToken);
        }

        await using (var context = DbContextFactory.Create(_connectionString, tenantA))
        {
            context.BankProfiles.Add(new BankProfile { Name = "A bank" });
            await context.SaveChangesAsync(cancellationToken);
        }

        await using (var context = DbContextFactory.Create(_connectionString, tenantB))
        {
            context.BankProfiles.Add(new BankProfile { Name = "B bank" });
            await context.SaveChangesAsync(cancellationToken);
        }

        Guid stampedProfileId;
        await using (var context = DbContextFactory.Create(_connectionString, tenantB))
        {
            var profiles = await context.BankProfiles.AsNoTracking().ToListAsync(cancellationToken);
            Assert.Single(profiles);
            Assert.Equal("B bank", profiles[0].Name);
            Assert.Equal(tenantB, profiles[0].TenantId);

            // An insert without a tenant id is stamped with the current tenant.
            var unstamped = new BankProfile { Name = "B unstamped", TenantId = Guid.Empty };
            context.BankProfiles.Add(unstamped);
            await context.SaveChangesAsync(cancellationToken);
            Assert.Equal(tenantB, unstamped.TenantId);
            stampedProfileId = unstamped.Id;

            // Tenant A's rows are invisible to tenant B.
            Assert.Null(await context.BankProfiles.AsNoTracking()
                .SingleOrDefaultAsync(profile => profile.Name == "A bank", cancellationToken));
        }

        await using var connection = new NpgsqlConnection(_connectionString);
        await connection.OpenAsync(cancellationToken);
        await using var command = new NpgsqlCommand("select tenant_id from bank_profiles where id = $1", connection);
        command.Parameters.AddWithValue(stampedProfileId);
        Assert.Equal(tenantB, (Guid)(await command.ExecuteScalarAsync(cancellationToken))!);
    }

    [Fact] // BR-2, NFR-4: tenant_id is immutable once the row exists.
    public async Task Changing_tenant_id_after_insert_throws()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var tenantA = Guid.CreateVersion7();
        var tenantB = Guid.CreateVersion7();

        await using (var context = DbContextFactory.Create(_connectionString, tenantA))
        {
            context.Tenants.Add(new Tenant { Id = tenantA, Name = "Tenant A" });
            context.Tenants.Add(new Tenant { Id = tenantB, Name = "Tenant B" });
            await context.SaveChangesAsync(cancellationToken);
        }

        await using (var context = DbContextFactory.Create(_connectionString, tenantA))
        {
            var profile = new BankProfile { Name = "Immutable tenant" };
            context.BankProfiles.Add(profile);
            await context.SaveChangesAsync(cancellationToken);

            profile.TenantId = tenantB;

            await Assert.ThrowsAsync<InvalidOperationException>(
                async () => await context.SaveChangesAsync(cancellationToken));
        }
    }
}
