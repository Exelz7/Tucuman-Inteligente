using Microsoft.AspNetCore.Identity;

namespace TucumanInteligente.Api.Auth;

public sealed class RoleSeeder(RoleManager<IdentityRole<Guid>> roleManager)
{
    public async Task SeedAsync(CancellationToken cancellationToken)
    {
        foreach (var roleName in new[] { AppRoles.Citizen, AppRoles.Operator, AppRoles.Administrator })
        {
            cancellationToken.ThrowIfCancellationRequested();
            if (await roleManager.RoleExistsAsync(roleName))
            {
                continue;
            }

            var result = await roleManager.CreateAsync(new IdentityRole<Guid>
            {
                Id = Guid.NewGuid(),
                Name = roleName,
                NormalizedName = roleManager.NormalizeKey(roleName)
            });
            if (!result.Succeeded)
            {
                var errors = string.Join("; ", result.Errors.Select(error => error.Description));
                throw new InvalidOperationException($"Could not create role '{roleName}': {errors}");
            }
        }
    }
}
