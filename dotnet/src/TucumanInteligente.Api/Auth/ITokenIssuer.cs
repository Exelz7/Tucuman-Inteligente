using TucumanInteligente.Infrastructure.Identity;

namespace TucumanInteligente.Api.Auth;

public interface ITokenIssuer
{
    Task<string> IssueAsync(AppUser user, CancellationToken cancellationToken);
}
