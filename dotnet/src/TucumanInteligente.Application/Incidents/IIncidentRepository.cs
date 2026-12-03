using TucumanInteligente.Domain.Incidents;

namespace TucumanInteligente.Application.Incidents;

public interface IIncidentRepository
{
    Task<IReadOnlyList<IncidentReport>> GetForReporterAsync(Guid reporterId, CancellationToken cancellationToken);
    Task<IReadOnlyList<IncidentReport>> GetAllAsync(CancellationToken cancellationToken);
    Task AddAsync(IncidentReport incident, CancellationToken cancellationToken);
    Task<IncidentReport?> GetByIdAsync(Guid id, CancellationToken cancellationToken);
    Task SaveChangesAsync(CancellationToken cancellationToken);
}
