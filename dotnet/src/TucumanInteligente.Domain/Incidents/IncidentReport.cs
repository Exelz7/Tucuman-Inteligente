namespace TucumanInteligente.Domain.Incidents;

public sealed class IncidentReport
{
    private IncidentReport()
    {
    }

    private IncidentReport(
        Guid id,
        Guid reporterId,
        IncidentCategory category,
        string description,
        double? latitude,
        double? longitude,
        string? photoPath,
        DateTimeOffset createdAt)
    {
        Id = id;
        ReporterId = reporterId;
        Category = category;
        Description = description;
        Latitude = latitude;
        Longitude = longitude;
        PhotoPath = photoPath;
        CreatedAt = createdAt;
        Status = IncidentStatus.Pending;
    }

    public Guid Id { get; private set; }
    public Guid ReporterId { get; private set; }
    public IncidentCategory Category { get; private set; }
    public string Description { get; private set; } = string.Empty;
    public double? Latitude { get; private set; }
    public double? Longitude { get; private set; }
    public string? PhotoPath { get; private set; }
    public IncidentStatus Status { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }

    public static IncidentReport Create(
        Guid reporterId,
        IncidentCategory category,
        string description,
        double? latitude,
        double? longitude,
        string? photoPath,
        DateTimeOffset createdAt)
    {
        if (reporterId == Guid.Empty)
        {
            throw new ArgumentException("Reporter id is required.", nameof(reporterId));
        }

        if (string.IsNullOrWhiteSpace(description) || description.Trim().Length > 500)
        {
            throw new ArgumentException("Description must contain between 1 and 500 characters.", nameof(description));
        }

        if (latitude.HasValue != longitude.HasValue ||
            (latitude.HasValue && (latitude is < -90 or > 90 || longitude is < -180 or > 180)))
        {
            throw new ArgumentException("Coordinates must be a valid latitude/longitude pair.");
        }

        return new IncidentReport(
            Guid.NewGuid(),
            reporterId,
            category,
            description.Trim(),
            latitude,
            longitude,
            photoPath,
            createdAt);
    }

    public void SetStatus(IncidentStatus status)
    {
        Status = status;
    }
}
