using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;

namespace Payloop.Integration.Tests;

internal sealed class PayloopApiFactory : WebApplicationFactory<Program>
{
    private readonly string _connectionString;

    public PayloopApiFactory(string connectionString) => _connectionString = connectionString;

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureAppConfiguration((_, configuration) =>
            configuration.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:Payloop"] = _connectionString
            }));
    }
}
