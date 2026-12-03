export const reportCategories = [
  { id: "pothole", label: "Bache", description: "Baches y calzada dañada" },
  { id: "trash", label: "Basura", description: "Residuos y microbasurales" },
  { id: "lighting", label: "Luminaria", description: "Luces apagadas o dañadas" },
  { id: "traffic_signal", label: "Semáforo", description: "Semáforos averiados" },
  { id: "fallen_tree", label: "Árbol caído", description: "Árboles y ramas caídas" },
] as const;

export type ReportCategory = (typeof reportCategories)[number]["id"];
export type ReportStatus = "pending" | "in_progress" | "resolved";

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type CityReport = {
  id: string;
  category: ReportCategory;
  description: string;
  photoUri?: string;
  coordinates?: Coordinates;
  createdAt: string;
  status: ReportStatus;
};

export function isCityReport(value: unknown): value is CityReport {
  if (!value || typeof value !== "object") return false;
  const report = value as Record<string, unknown>;
  return (
    typeof report.id === "string" &&
    reportCategories.some((category) => category.id === report.category) &&
    typeof report.description === "string" &&
    typeof report.createdAt === "string" &&
    (report.status === "pending" ||
      report.status === "in_progress" ||
      report.status === "resolved")
  );
}
