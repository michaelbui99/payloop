using Npgsql;
using Payloop.Database;

namespace Payloop.Integration.Tests;

internal sealed record TestDatabase(string ConnectionString, int AppliedScripts);

internal static class TestDatabaseFactory
{
    public static async Task<TestDatabase> CreateAsync(string adminConnectionString)
    {
        var builder = new NpgsqlConnectionStringBuilder(adminConnectionString)
        {
            Database = "payloop_" + Guid.NewGuid().ToString("N")
        };

        await using (var connection = new NpgsqlConnection(adminConnectionString))
        {
            await connection.OpenAsync();
            await using var command = connection.CreateCommand();
            command.CommandText = $"create database \"{builder.Database}\"";
            await command.ExecuteNonQueryAsync();
        }

        var applied = DatabaseMigrator.Migrate(builder.ConnectionString);
        return new TestDatabase(builder.ConnectionString, applied);
    }
}
