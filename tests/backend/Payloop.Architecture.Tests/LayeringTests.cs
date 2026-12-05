using System.Reflection;
using NetArchTest.Rules;
using Payloop.Application.Health;
using Payloop.Domain.Entities;

namespace Payloop.Architecture.Tests;

public sealed class LayeringTests
{
    private static readonly Assembly DomainAssembly = typeof(Tenant).Assembly;
    private static readonly Assembly ApplicationAssembly = typeof(IHealthService).Assembly;
    private static readonly Assembly ApiAssembly = typeof(Payloop.Api.Controllers.HealthController).Assembly;

    [Fact] // AC-2: controllers depend on services only.
    public void Controllers_do_not_depend_on_repositories_ef_or_tenant_context()
    {
        var result = Types.InAssembly(ApiAssembly)
            .That().ResideInNamespace("Payloop.Api.Controllers")
            .ShouldNot().HaveDependencyOnAny(
                "Payloop.Infrastructure",
                "Microsoft.EntityFrameworkCore",
                "Payloop.Application.Abstractions")
            .GetResult();

        Assert.True(result.IsSuccessful, string.Join(", ", result.FailingTypeNames ?? []));
    }

    [Fact] // AC-2: the rule really fails a controller that touches a repository or EF.
    public void A_controller_depending_on_a_repository_or_ef_fails_the_rule()
    {
        var result = Types.InAssembly(typeof(BadController).Assembly)
            .That().HaveNameStartingWith("BadController")
            .ShouldNot().HaveDependencyOnAny(
                "Payloop.Infrastructure",
                "Microsoft.EntityFrameworkCore",
                "Payloop.Application.Abstractions")
            .GetResult();

        Assert.False(result.IsSuccessful);
        Assert.Contains("BadController", result.FailingTypeNames!.Select(ShortName));
    }

    [Fact] // AC-2: Payloop.Domain references no other project.
    public void Domain_references_no_other_project()
    {
        var references = DomainAssembly.GetReferencedAssemblies().Select(reference => reference.Name).ToList();

        Assert.DoesNotContain("Payloop.Application", references);
        Assert.DoesNotContain("Payloop.Infrastructure", references);
        Assert.DoesNotContain("Payloop.Api", references);
        Assert.DoesNotContain("Payloop.Database", references);
    }

    [Fact] // AC-2: a controller must not inject a repository, even from a feature namespace.
    public void Controllers_do_not_depend_on_repository_types()
    {
        Assert.Empty(RepositoryDependencies(ControllersIn(ApiAssembly)));
    }

    [Fact] // AC-2: the rule really fails a controller that injects a repository.
    public void A_controller_injecting_a_repository_fails_the_rule()
    {
        var offenders = RepositoryDependencies([typeof(BadRepositoryController)]);

        Assert.Contains(offenders, offender => offender.Contains(nameof(BadRepositoryController), StringComparison.Ordinal));
    }

    [Fact] // AC-2: the rule really fails a domain type depending on Application.
    public void A_domain_type_depending_on_application_fails_the_rule()
    {
        var result = Types.InAssembly(typeof(BadDomainEntity).Assembly)
            .That().HaveNameStartingWith("BadDomain")
            .ShouldNot().HaveDependencyOn("Payloop.Application")
            .GetResult();

        Assert.False(result.IsSuccessful);
        Assert.Contains("BadDomainEntity", result.FailingTypeNames!.Select(ShortName));
    }

    [Fact] // AC-2: no IQueryable leaks out of the Application layer.
    public void Application_public_signatures_do_not_expose_IQueryable()
    {
        Assert.Empty(QueryableSignatures(ApplicationAssembly));
    }

    [Fact] // AC-2: the check really finds an IQueryable in a public signature.
    public void An_IQueryable_application_signature_is_found()
    {
        var signatures = QueryableSignatures(typeof(BadApplicationService).Assembly);

        Assert.Contains(signatures, signature => signature.Contains(nameof(BadApplicationService.GetProfiles), StringComparison.Ordinal));
    }

    private static string ShortName(string typeName) => typeName[(typeName.LastIndexOf('.') + 1)..];

    private static IEnumerable<Type> ControllersIn(Assembly assembly) =>
        assembly.GetExportedTypes().Where(type => type.Namespace == "Payloop.Api.Controllers");

    private static IReadOnlyList<string> RepositoryDependencies(IEnumerable<Type> controllerTypes)
    {
        var dependencies = new List<string>();
        foreach (var type in controllerTypes)
        {
            var memberTypes = type
                .GetConstructors(BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance)
                .SelectMany(constructor => constructor.GetParameters().Select(parameter => parameter.ParameterType))
                .Concat(type.GetProperties(BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance | BindingFlags.DeclaredOnly)
                    .Select(property => property.PropertyType))
                .Concat(type.GetFields(BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance | BindingFlags.DeclaredOnly)
                    .Select(field => field.FieldType));

            dependencies.AddRange(memberTypes
                .Where(memberType => memberType.Name.EndsWith("Repository", StringComparison.Ordinal))
                .Select(memberType => $"{type.Name}.{memberType.Name}"));
        }

        return dependencies;
    }

    private static IReadOnlyList<string> QueryableSignatures(Assembly assembly)
    {
        var methods = assembly.GetExportedTypes()
            .SelectMany(type => type.GetMethods(
                BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static | BindingFlags.DeclaredOnly))
            .Where(method => IsQueryable(method.ReturnType) || method.GetParameters().Any(parameter => IsQueryable(parameter.ParameterType)))
            .Select(method => $"{method.DeclaringType?.FullName}.{method.Name}");

        var properties = assembly.GetExportedTypes()
            .SelectMany(type => type.GetProperties(BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static))
            .Where(property => IsQueryable(property.PropertyType))
            .Select(property => $"{property.DeclaringType?.FullName}.{property.Name}");

        return methods.Concat(properties).ToList();
    }

    private static bool IsQueryable(Type type)
    {
        if (type == typeof(IQueryable))
        {
            return true;
        }

        if (type.IsGenericType && type.GetGenericTypeDefinition() == typeof(IQueryable<>))
        {
            return true;
        }

        return type.GetInterfaces().Any(
            @interface => @interface.IsGenericType && @interface.GetGenericTypeDefinition() == typeof(IQueryable<>));
    }
}
