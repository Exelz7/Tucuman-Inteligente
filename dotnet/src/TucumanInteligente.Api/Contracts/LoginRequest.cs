using System.ComponentModel.DataAnnotations;

namespace TucumanInteligente.Api.Contracts;

public sealed class LoginRequest
{
    [Required, EmailAddress, StringLength(254)]
    public string Email { get; init; } = string.Empty;

    [Required, StringLength(72, MinimumLength = 1)]
    public string Password { get; init; } = string.Empty;
}
