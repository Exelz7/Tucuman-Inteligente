import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CityReport } from "@/types/report";
import { isCityReport } from "@/types/report";

const STORAGE_KEY = "tucuman-inteligente:reports:v1";

const exampleReports: CityReport[] = [
  {
    id: "demo-pothole",
    category: "pothole",
    description: "Bache profundo sobre la calzada, cerca de la esquina.",
    coordinates: { latitude: -26.8246, longitude: -65.2178 },
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: "pending",
  },
  {
    id: "demo-trash",
    category: "trash",
    description: "Residuos acumulados junto al contenedor.",
    coordinates: { latitude: -26.8312, longitude: -65.2051 },
    createdAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
    status: "in_progress",
  },
  {
    id: "demo-lighting",
    category: "lighting",
    description: "Luminaria apagada durante la noche.",
    coordinates: { latitude: -26.8177, longitude: -65.2294 },
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    status: "resolved",
  },
  {
    id: "demo-traffic",
    category: "traffic_signal",
    description: "Semáforo fuera de servicio en la intersección.",
    coordinates: { latitude: -26.8291, longitude: -65.2221 },
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    status: "pending",
  },
  {
    id: "demo-tree",
    category: "fallen_tree",
    description: "Rama grande caída y ocupando parte de la vereda.",
    coordinates: { latitude: -26.8129, longitude: -65.2143 },
    createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
    status: "in_progress",
  },
];

type ReportsContextValue = {
  reports: CityReport[];
  addReport: (report: CityReport) => void;
  storageError: string | null;
};

const ReportsContext = createContext<ReportsContextValue | null>(null);

export function ReportsProvider({ children }: React.PropsWithChildren) {
  const [reports, setReports] = useState<CityReport[]>([]);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadReports() {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (!active) return;
        if (!stored) {
          setReports(exampleReports);
          return;
        }

        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setReports(
            parsed.flatMap((item) => {
              if (!item || typeof item !== "object") return [];
              const candidate = item as Record<string, unknown>;
              const migrated =
                candidate.status === "received"
                  ? { ...candidate, status: "pending" }
                  : candidate;
              return isCityReport(migrated) ? [migrated] : [];
            }),
          );
        }
      } catch (error) {
        console.error("No se pudieron cargar los reportes guardados.", error);
        if (active) setStorageError("No se pudieron cargar los reportes guardados.");
      } finally {
        if (active) setReady(true);
      }
    }

    void loadReports();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(reports)).catch((error: unknown) => {
      console.error("No se pudieron guardar los reportes.", error);
      setStorageError("No se pudieron guardar los cambios en este dispositivo.");
    });
  }, [ready, reports]);

  const value = useMemo(
    () => ({
      reports,
      addReport: (report: CityReport) => setReports((current) => [report, ...current]),
      storageError,
    }),
    [reports, storageError],
  );

  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}

export function useReports() {
  const context = useContext(ReportsContext);
  if (!context) throw new Error("useReports debe usarse dentro de ReportsProvider.");
  return context;
}
