using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using TucumanInteligente.Domain.Incidents;
using TucumanInteligente.Infrastructure.Identity;

namespace TucumanInteligente.Infrastructure.Persistence;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options)
    : IdentityDbContext<AppUser, IdentityRole<Guid>, Guid>(options)
{
    public DbSet<IncidentReport> IncidentReports => Set<IncidentReport>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<IncidentReport>(entity =>
        {
            entity.HasKey(report => report.Id);
            entity.Property(report => report.Category).HasConversion<string>().HasMaxLength(40);
            entity.Property(report => report.Status).HasConversion<string>().HasMaxLength(40);
            entity.Property(report => report.Description).HasMaxLength(500).IsRequired();
            entity.Property(report => report.PhotoPath).HasMaxLength(400);
            entity.HasIndex(report => new { report.ReporterId, report.CreatedAt });
            entity.HasIndex(report => new { report.Status, report.CreatedAt });
        });

        builder.Entity<AppUser>(entity =>
        {
            entity.HasIndex(user => user.NormalizedEmail).IsUnique();
            entity.Property(user => user.CreatedAt).IsRequired();
        });
    }
}
