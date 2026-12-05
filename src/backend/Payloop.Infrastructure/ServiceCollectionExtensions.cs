using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Payloop.Application.Abstractions;
using Payloop.Application.Health;
using Payloop.Infrastructure.Health;
using Payloop.Infrastructure.Persistence;
using Payloop.Infrastructure.Tenancy;

namespace Payloop.Infrastructure;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddPayloopInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<TenancyOptions>(configuration.GetSection("Tenancy"));
        services.AddScoped<ITenantContext, DefaultTenantContext>();
        services.AddDbContext<PayloopDbContext>(options =>
            options.UseNpgsql(configuration.GetConnectionString("Payloop")));
        services.AddScoped<IUnitOfWork>(provider => provider.GetRequiredService<PayloopDbContext>());
        services.AddScoped<IHealthRepository, HealthRepository>();
        services.AddScoped<IHealthService, HealthService>();

        return services;
    }
}
