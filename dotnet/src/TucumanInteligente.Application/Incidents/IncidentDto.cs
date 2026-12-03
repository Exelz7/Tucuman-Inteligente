using TucumanInteligente.Domain.Incidents;

namespace TucumanInteligente.Application.Incidents;

public sealed record IncidentDto(
    Guid Id,
    string Category,
    string Description,
    double? Latitude,
    double? Longitude,
    string? PhotoUrl,
    string Status,
    DateTimeOffset CreatedAt)
{
    public static IncidentDto FromEntity(IncidentReport incident) =>
        new(
            incident.Id,
            incident.Category.ToKey(),
            incident.Description,
            incident.Latitude,
            incident.Longitude,
            incident.PhotoPath,
            incident.Status.ToString(),
            incident.CreatedAt);
}
