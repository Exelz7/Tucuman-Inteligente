using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Options;
using TucumanInteligente.Api.Auth;
using TucumanInteligente.Api.Contracts;
using TucumanInteligente.Infrastructure.Identity;

namespace TucumanInteligente.Api.Controllers;

[ApiController]
[Route("api/auth")]
[EnableRateLimiting("auth")]
public sealed class AuthController(
    UserManager<AppUser> userManager,
    SignInManager<AppUser> signInManager,
    ITokenIssuer tokenIssuer,
    IOptions<JwtOptions> jwtOptions) : ControllerBase
{
    [HttpPost("register")]
    [ProducesResponseType<TokenResponse>(StatusCodes.Status201Created)]
    public async Task<IActionResult> Register(
        RegisterRequest request,
        CancellationToken cancellationToken)
    {
        var email = request.Email.Trim();
        if (Encoding.UTF8.GetByteCount(request.Password) > 72)
        {
            ModelState.AddModelError(nameof(request.Password), "La contraseña excede el límite admitido.");
            return ValidationProblem(ModelState);
        }

        var user = new AppUser
        {
            Id = Guid.NewGuid(),
            Email = email,
            UserName = email,
            CreatedAt = DateTimeOffset.UtcNow
        };
        var created = await userManager.CreateAsync(user, request.Password);
        if (!created.Succeeded)
        {
            foreach (var error in created.Errors)
            {
                ModelState.AddModelError(error.Code, error.Description);
            }

            return ValidationProblem(ModelState);
        }

        var assignedRole = await userManager.AddToRoleAsync(user, AppRoles.Citizen);
        if (!assignedRole.Succeeded)
        {
            var cleanup = await userManager.DeleteAsync(user);
            var message = string.Join("; ", assignedRole.Errors.Select(error => error.Description));
            if (!cleanup.Succeeded)
            {
                message += " User cleanup failed: " +
                           string.Join("; ", cleanup.Errors.Select(error => error.Description));
            }

            throw new InvalidOperationException($"Could not assign the citizen role. {message}");
        }

        var accessToken = await tokenIssuer.IssueAsync(user, cancellationToken);
        return StatusCode(
            StatusCodes.Status201Created,
            new TokenResponse(
                accessToken,
                DateTimeOffset.UtcNow.AddMinutes(jwtOptions.Value.AccessTokenMinutes)));
    }

    [HttpPost("login")]
    [ProducesResponseType<TokenResponse>(StatusCodes.Status200OK)]
    public async Task<IActionResult> Login(
        LoginRequest request,
        CancellationToken cancellationToken)
    {
        var user = await userManager.FindByEmailAsync(request.Email.Trim());
        if (user is null)
        {
            return Unauthorized(new ProblemDetails
            {
                Status = StatusCodes.Status401Unauthorized,
                Title = "Credenciales inválidas."
            });
        }

        var signIn = await signInManager.CheckPasswordSignInAsync(
            user,
            request.Password,
            lockoutOnFailure: true);
        if (!signIn.Succeeded)
        {
            return Unauthorized(new ProblemDetails
            {
                Status = StatusCodes.Status401Unauthorized,
                Title = "Credenciales inválidas."
            });
        }

        var accessToken = await tokenIssuer.IssueAsync(user, cancellationToken);
        return Ok(new TokenResponse(
            accessToken,
            DateTimeOffset.UtcNow.AddMinutes(jwtOptions.Value.AccessTokenMinutes)));
    }
}
