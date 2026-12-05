using Payloop.Database;

// ConnectionStrings__Payloop overrides the local compose default below.
var connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__Payloop")
    ?? "Host=localhost;Port=5432;Database=payloop;Username=payloop;Password=payloop";

var applied = DatabaseMigrator.Migrate(connectionString);
Console.WriteLine(applied == 0 ? "Database is up to date." : $"Applied {applied} script(s).");
