using System.Reflection;
using DbUp;

namespace Payloop.Database;

public static class DatabaseMigrator
{
    /// <summary>Applies every pending DbUp script. Returns how many ran (0 = no-op).</summary>
    public static int Migrate(string connectionString)
    {
        var upgrader = DeployChanges.To.PostgresqlDatabase(connectionString)
            .WithScriptsEmbeddedInAssembly(Assembly.GetExecutingAssembly())
            .LogToConsole()
            .Build();

        var result = upgrader.PerformUpgrade();

        if (!result.Successful)
        {
            throw new InvalidOperationException("Database migration failed.", result.Error);
        }

        return result.Scripts.Count();
    }
}
