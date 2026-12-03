namespace TucumanInteligente.Application.Incidents;

public sealed record CreateIncidentCommand(
    Guid ReporterId,
    string Category,
    string Description,
    double? Latitude,
    double? Longitude,
    string? PhotoPath);
