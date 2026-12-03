namespace TucumanInteligente.Application.Incidents;

public interface IIncidentService
{
    Task<IReadOnlyList<IncidentDto>> GetAsync(
        Guid reporterId,
        bool includeAll,
        CancellationToken cancellationToken);

    Task<IncidentDto> CreateAsync(
        CreateIncidentCommand command,
        CancellationToken cancellationToken);

    Task<IncidentDto?> GetByIdAsync(
        Guid incidentId,
        Guid requesterId,
        bool includeAll,
        CancellationToken cancellationToken);

    Task UpdateStatusAsync(
        Guid incidentId,
        string status,
        CancellationToken cancellationToken);
}
