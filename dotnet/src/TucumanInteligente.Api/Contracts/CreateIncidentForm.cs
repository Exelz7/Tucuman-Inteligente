using System.ComponentModel.DataAnnotations;

namespace TucumanInteligente.Api.Contracts;

public sealed class CreateIncidentForm
{
    [Required, StringLength(40)]
    public string Category { get; init; } = string.Empty;

    [Required, StringLength(500, MinimumLength = 1)]
    public string Description { get; init; } = string.Empty;

    [Range(-90, 90)]
    public double? Latitude { get; init; }

    [Range(-180, 180)]
    public double? Longitude { get; init; }

    public IFormFile? Photo { get; init; }
}
