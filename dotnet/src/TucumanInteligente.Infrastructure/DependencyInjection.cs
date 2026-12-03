using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using TucumanInteligente.Application.Incidents;
using TucumanInteligente.Infrastructure.Persistence;
using TucumanInteligente.Infrastructure.Storage;

namespace TucumanInteligente.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("Default")
            ?? throw new InvalidOperationException("ConnectionStrings:Default must be configured.");

        services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString));
        services.AddScoped<IIncidentRepository, IncidentRepository>();
        services.AddSingleton<IPhotoStorage>(_ =>
        {
            var contentRootPath = configuration["Storage:RootPath"] ?? AppContext.BaseDirectory;
            var uploadsFolder = configuration["Storage:UploadsFolder"] ?? "uploads";
            return new LocalPhotoStorage(contentRootPath, uploadsFolder);
        });

        return services;
    }
}
