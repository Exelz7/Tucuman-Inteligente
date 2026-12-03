using Microsoft.AspNetCore.Identity;
using TucumanInteligente.Infrastructure.Identity;

namespace TucumanInteligente.Api.Auth;

public sealed class BcryptPasswordHasher : IPasswordHasher<AppUser>
{
    public string HashPassword(AppUser user, string password) =>
        BCrypt.Net.BCrypt.HashPassword(password, workFactor: 12);

    public PasswordVerificationResult VerifyHashedPassword(
        AppUser user,
        string hashedPassword,
        string providedPassword) =>
        BCrypt.Net.BCrypt.Verify(providedPassword, hashedPassword)
            ? PasswordVerificationResult.Success
            : PasswordVerificationResult.Failed;
}
