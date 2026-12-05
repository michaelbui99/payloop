using System.Diagnostics;
using System.Net;
using System.Net.Http.Json;
using System.Net.Sockets;
using System.Text.Json;

namespace Payloop.Integration.Tests;

public sealed class HealthEndpointTests(PostgresFixture fixture) : IClassFixture<PostgresFixture>
{
    [Fact] // AC-8: reachable database -> 200 ok.
    public async Task Health_returns_ok_when_the_database_is_reachable()
    {
        var database = await TestDatabaseFactory.CreateAsync(fixture.ConnectionString);
        await using var factory = new PayloopApiFactory(database.ConnectionString);
        using var client = factory.CreateClient();

        var response = await client.GetAsync("/api/v1/health", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal("ok", body.GetProperty("status").GetString());
        Assert.Equal("ok", body.GetProperty("database").GetString());
    }
}

public sealed class HealthDegradedTests
{
    [Fact] // AC-8, NFR-1: a database that accepts but never answers hits the 2s probe timeout.
    public async Task Health_returns_degraded_when_the_database_never_answers()
    {
        var listener = new TcpListener(IPAddress.Loopback, 0);
        listener.Start();
        var port = ((IPEndPoint)listener.LocalEndpoint).Port;

        try
        {
            await using var factory = new PayloopApiFactory(
                $"Host=127.0.0.1;Port={port};Database=payloop;Username=payloop;Password=payloop");
            using var client = factory.CreateClient();

            var stopwatch = Stopwatch.StartNew();
            var response = await client.GetAsync("/api/v1/health", TestContext.Current.CancellationToken);
            stopwatch.Stop();

            Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
            Assert.True(stopwatch.Elapsed < TimeSpan.FromSeconds(3), $"Health probe took {stopwatch.Elapsed}.");
            Assert.True(
                stopwatch.Elapsed >= TimeSpan.FromSeconds(1.5),
                $"Health probe returned before the 2s probe timeout: {stopwatch.Elapsed}.");

            var body = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
            Assert.Equal("degraded", body.GetProperty("status").GetString());
            Assert.Equal("down", body.GetProperty("database").GetString());
        }
        finally
        {
            listener.Stop();
        }
    }
}
