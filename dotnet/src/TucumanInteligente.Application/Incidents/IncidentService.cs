using System.ComponentModel.DataAnnotations;
using TucumanInteligente.Domain.Incidents;

namespace TucumanInteligente.Application.Incidents;

public sealed class IncidentService(IIncidentRepository repository) : IIncidentService
{
    public async Task<IReadOnlyList<IncidentDto>> GetAsync(
        Guid reporterId,
        bool includeAll,
        CancellationToken cancellationToken)
    {
        var incidents = includeAll
            ? await repository.GetAllAsync(cancellationToken)
            : await repository.GetForReporterAsync(reporterId, cancellationToken);

        return incidents.Select(IncidentDto.FromEntity).ToArray();
    }

    public async Task<IncidentDto> CreateAsync(
        CreateIncidentCommand command,
        CancellationToken cancellationToken)
    {
        if (!IncidentCategoryKeys.TryParse(command.Category, out var category))
        {
            throw new ValidationException("La categoría del reporte no es válida.");
        }

        if (string.IsNullOrWhiteSpace(command.Description) || command.Description.Trim().Length > 500)
        {
            throw new ValidationException("La descripción debe tener entre 1 y 500 caracteres.");
        }

        if (command.Latitude.HasValue != command.Longitude.HasValue ||
            (command.Latitude.HasValue &&
             (command.Latitude is < -90 or > 90 || command.Longitude is < -180 or > 180)))
        {
            throw new ValidationException("La ubicación debe contener coordenadas válidas.");
        }

        var incident = IncidentReport.Create(
            command.ReporterId,
            category,
            command.Description,
            command.Latitude,
            command.Longitude,
            command.PhotoPath,
            DateTimeOffset.UtcNow);

        await repository.AddAsync(incident, cancellationToken);
        await repository.SaveChangesAsync(cancellationToken);

        return IncidentDto.FromEntity(incident);
    }

    public async Task<IncidentDto?> GetByIdAsync(
        Guid incidentId,
        Guid requesterId,
        bool includeAll,
        CancellationToken cancellationToken)
    {
        var incident = await repository.GetByIdAsync(incidentId, cancellationToken);
        if (incident is null || (!includeAll && incident.ReporterId != requesterId))
        {
            return null;
        }

        return IncidentDto.FromEntity(incident);
    }

    public async Task UpdateStatusAsync(
        Guid incidentId,
        string status,
        CancellationToken cancellationToken)
    {
        if (!Enum.TryParse<IncidentStatus>(status, ignoreCase: true, out var parsedStatus) ||
            !Enum.IsDefined(parsedStatus))
        {
            throw new ValidationException("El estado del reporte no es válido.");
        }

        var incident = await repository.GetByIdAsync(incidentId, cancellationToken);
        if (incident is null)
        {
            throw new KeyNotFoundException("No se encontró el reporte solicitado.");
        }

        incident.SetStatus(parsedStatus);
        await repository.SaveChangesAsync(cancellationToken);
    }
}
