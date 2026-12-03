using System.ComponentModel.DataAnnotations;

namespace TucumanInteligente.Api.Contracts;

public sealed class UpdateIncidentStatusRequest
{
    [Required, StringLength(40)]
    public string Status { get; init; } = string.Empty;
}
