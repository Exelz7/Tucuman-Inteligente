using Microsoft.EntityFrameworkCore;
using TucumanInteligente.Application.Incidents;
using TucumanInteligente.Domain.Incidents;

namespace TucumanInteligente.Infrastructure.Persistence;

public sealed class IncidentRepository(AppDbContext dbContext) : IIncidentRepository
{
    public async Task<IReadOnlyList<IncidentReport>> GetForReporterAsync(
        Guid reporterId,
        CancellationToken cancellationToken) =>
        await dbContext.IncidentReports
            .AsNoTracking()
            .Where(report => report.ReporterId == reporterId)
            .OrderByDescending(report => report.CreatedAt)
            .Take(100)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<IncidentReport>> GetAllAsync(CancellationToken cancellationToken) =>
        await dbContext.IncidentReports
            .AsNoTracking()
            .OrderByDescending(report => report.CreatedAt)
            .Take(500)
            .ToListAsync(cancellationToken);

    public Task<IncidentReport?> GetByIdAsync(Guid id, CancellationToken cancellationToken) =>
        dbContext.IncidentReports.SingleOrDefaultAsync(report => report.Id == id, cancellationToken);

    public Task AddAsync(IncidentReport incident, CancellationToken cancellationToken) =>
        dbContext.IncidentReports.AddAsync(incident, cancellationToken).AsTask();

    public Task SaveChangesAsync(CancellationToken cancellationToken) =>
        dbContext.SaveChangesAsync(cancellationToken);
}
