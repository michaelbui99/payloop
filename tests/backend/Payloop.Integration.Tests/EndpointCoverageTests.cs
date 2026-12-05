using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;
using YamlDotNet.Serialization;

namespace Payloop.Integration.Tests;

/// <summary>AC-6: the bundle and the controllers implement the same operations.</summary>
public sealed class EndpointCoverageTests
{
    private static readonly HashSet<string> HttpMethods =
        new(StringComparer.OrdinalIgnoreCase) { "get", "put", "post", "delete", "options", "head", "patch", "trace" };

    [Fact]
    public async Task Every_contract_operation_has_an_action_and_every_action_is_in_the_contract()
    {
        var (basePath, contractOperations) = ReadContractOperations();

        await using var factory = new PayloopApiFactory(
            "Host=localhost;Port=1;Database=payloop;Username=payloop;Password=payloop;Timeout=1");
        using var client = factory.CreateClient();
        var endpointSource = factory.Services.GetRequiredService<EndpointDataSource>();
        var implementedOperations = ReadImplementedOperations(endpointSource, basePath);

        Assert.Equal(
            contractOperations.OrderBy(operation => operation),
            implementedOperations.OrderBy(operation => operation));
    }

    private static (string BasePath, HashSet<string> Operations) ReadContractOperations()
    {
        var contractPath = Path.Combine(FindRepositoryRoot(), "api", "payloop.v1.yaml");
        var document = new DeserializerBuilder()
            .Build()
            .Deserialize<Dictionary<string, object>>(File.ReadAllText(contractPath))!;

        var servers = (List<object>)document["servers"];
        var basePath = (string)((Dictionary<object, object>)servers[0])["url"];

        var operations = new HashSet<string>(StringComparer.Ordinal);
        foreach (var pathEntry in (Dictionary<object, object>)document["paths"])
        {
            var path = (string)pathEntry.Key;
            foreach (var operation in (Dictionary<object, object>)pathEntry.Value)
            {
                var method = (string)operation.Key;
                if (HttpMethods.Contains(method))
                {
                    operations.Add($"{method.ToUpperInvariant()} {basePath}{path}");
                }
            }
        }

        return (basePath, operations);
    }

    private static HashSet<string> ReadImplementedOperations(EndpointDataSource endpointSource, string basePath)
    {
        var operations = new HashSet<string>(StringComparer.Ordinal);
        foreach (var endpoint in endpointSource.Endpoints.OfType<RouteEndpoint>())
        {
            var methods = endpoint.Metadata.GetMetadata<HttpMethodMetadata>()?.HttpMethods;
            if (methods is null)
            {
                continue;
            }

            var route = "/" + endpoint.RoutePattern.RawText;
            if (!route.StartsWith(basePath, StringComparison.OrdinalIgnoreCase))
            {
                continue;
            }

            var path = route[basePath.Length..];
            foreach (var method in methods)
            {
                operations.Add($"{method.ToUpperInvariant()} {basePath}{path}");
            }
        }

        return operations;
    }

    private static string FindRepositoryRoot()
    {
        var directory = new DirectoryInfo(AppContext.BaseDirectory);
        while (directory is not null && !File.Exists(Path.Combine(directory.FullName, "api", "payloop.v1.yaml")))
        {
            directory = directory.Parent;
        }

        return directory?.FullName
            ?? throw new InvalidOperationException("Repository root (with api/payloop.v1.yaml) was not found.");
    }
}
