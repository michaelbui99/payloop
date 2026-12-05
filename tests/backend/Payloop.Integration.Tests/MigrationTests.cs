using Microsoft.EntityFrameworkCore;
using Npgsql;
using Payloop.Database;
using Payloop.Domain.Entities;

namespace Payloop.Integration.Tests;

public sealed class MigrationTests(PostgresFixture fixture) : IClassFixture<PostgresFixture>
{
    private static readonly Guid DefaultTenantId = Guid.Parse("00000000-0000-0000-0000-000000000001");

    [Fact] // AC-3: all scripts apply, a rerun is a no-op, the default tenant exists once.
    public async Task Scripts_apply_once_and_seed_the_default_tenant_once()
    {
        var database = await TestDatabaseFactory.CreateAsync(fixture.ConnectionString);

        Assert.Equal(3, database.AppliedScripts);
        Assert.Equal(0, DatabaseMigrator.Migrate(database.ConnectionString));

        await using var connection = new NpgsqlConnection(database.ConnectionString);
        await connection.OpenAsync(TestContext.Current.CancellationToken);
        await using var command = new NpgsqlCommand("select count(*) from tenants where id = $1", connection);
        command.Parameters.AddWithValue(DefaultTenantId);
        Assert.Equal(1L, (long)(await command.ExecuteScalarAsync(TestContext.Current.CancellationToken))!);
    }

    [Fact] // NFR-1 / spec section 5: created_at is set by the database when not provided.
    public async Task Created_at_is_set_by_the_database_when_not_provided()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var database = await TestDatabaseFactory.CreateAsync(fixture.ConnectionString);
        var tenantId = Guid.CreateVersion7();
        var before = DateTimeOffset.UtcNow;

        await using (var context = DbContextFactory.Create(database.ConnectionString, tenantId))
        {
            context.Tenants.Add(new Tenant { Id = tenantId, Name = "Clock test" });
            context.BankProfiles.Add(new BankProfile { Name = "Clock bank" });
            await context.SaveChangesAsync(cancellationToken);
        }

        var after = DateTimeOffset.UtcNow;
        await using var verify = DbContextFactory.Create(database.ConnectionString, tenantId);
        var tenant = await verify.Tenants.SingleAsync(item => item.Id == tenantId, cancellationToken);
        var profile = await verify.BankProfiles.SingleAsync(
            item => item.Name == "Clock bank",
            cancellationToken);

        Assert.InRange(tenant.CreatedAt, before.AddSeconds(-1), after.AddSeconds(1));
        Assert.InRange(profile.CreatedAt, before.AddSeconds(-1), after.AddSeconds(1));
    }

    [Fact] // NFR-1 / EF mapping: every mapped entity can be queried against the real schema.
    public async Task Every_entity_can_be_queried()
    {
        var database = await TestDatabaseFactory.CreateAsync(fixture.ConnectionString);
        await using var context = DbContextFactory.Create(database.ConnectionString, DefaultTenantId);

        Assert.Equal(1, await context.Tenants.CountAsync(TestContext.Current.CancellationToken));
        Assert.Equal(0, await context.BankProfiles.CountAsync(TestContext.Current.CancellationToken));
        Assert.NotNull(await context.Tenants.SingleAsync(
            tenant => tenant.Id == DefaultTenantId,
            TestContext.Current.CancellationToken));
        Assert.Equal("Default tenant", (await context.Tenants.SingleAsync(TestContext.Current.CancellationToken)).Name);
    }
}
