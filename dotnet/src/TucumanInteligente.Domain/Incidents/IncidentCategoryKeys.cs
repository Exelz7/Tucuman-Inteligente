namespace TucumanInteligente.Domain.Incidents;

public static class IncidentCategoryKeys
{
    public static bool TryParse(string value, out IncidentCategory category)
    {
        category = value.Trim().ToLowerInvariant() switch
        {
            "pothole" => IncidentCategory.Pothole,
            "trash" => IncidentCategory.Trash,
            "lighting" => IncidentCategory.Lighting,
            "traffic_signal" => IncidentCategory.TrafficSignal,
            "fallen_tree" => IncidentCategory.FallenTree,
            _ => (IncidentCategory)(-1)
        };

        return Enum.IsDefined(category);
    }

    public static string ToKey(this IncidentCategory category) => category switch
    {
        IncidentCategory.Pothole => "pothole",
        IncidentCategory.Trash => "trash",
        IncidentCategory.Lighting => "lighting",
        IncidentCategory.TrafficSignal => "traffic_signal",
        IncidentCategory.FallenTree => "fallen_tree",
        _ => throw new ArgumentOutOfRangeException(nameof(category), category, "Unsupported incident category.")
    };
}
