using Microsoft.Extensions.DependencyInjection;
using TucumanInteligente.Application.Incidents;

namespace TucumanInteligente.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IIncidentService, IncidentService>();
        return services;
    }
}
