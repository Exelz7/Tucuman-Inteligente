namespace TucumanInteligente.Api.Contracts;

public sealed record TokenResponse(string AccessToken, DateTimeOffset ExpiresAtUtc);
