import React from "react";
import { Circle, MapContainer, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { CityReport, Coordinates } from "@/types/report";

const cityCenter: [number, number] = [-26.8241, -65.2226];

type MapCanvasProps = {
  reports: CityReport[];
  height?: number;
  onSelectReport?: (report: CityReport) => void;
  userLocation?: Coordinates | null;
};

function MapSizeInvalidator() {
  const map = useMap();
  React.useEffect(() => {
    const timer = window.setTimeout(() => map.invalidateSize(), 100);
    return () => window.clearTimeout(timer);
  }, [map]);
  return null;
}

function MapLocationUpdater({ location }: { location?: Coordinates | null }) {
  const map = useMap();
  React.useEffect(() => {
    if (location) map.setView([location.latitude, location.longitude], 16);
  }, [location, map]);
  return null;
}

export default function MapCanvas({
  reports,
  height = 220,
  onSelectReport,
  userLocation,
}: MapCanvasProps) {
  return (
    <div style={{ width: "100%", height, overflow: "hidden", borderRadius: 18 }}>
      <MapContainer
        center={cityCenter}
        zoom={14}
        scrollWheelZoom={false}
        style={{ width: "100%", height: "100%" }}
      >
        <MapSizeInvalidator />
        <MapLocationUpdater location={userLocation} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {reports.map((report) =>
          report.coordinates ? (
            <Circle
              key={report.id}
              center={[report.coordinates.latitude, report.coordinates.longitude]}
              radius={100}
              pathOptions={{
                color: report.category === "pothole" ? "#F59E0B" : report.category === "trash" ? "#218A63" : "#4878DF",
                fillOpacity: 0.55,
              }}
              eventHandlers={{ click: () => onSelectReport?.(report) }}
            />
          ) : null,
        )}
        {userLocation ? (
          <Circle
            center={[userLocation.latitude, userLocation.longitude]}
            radius={35}
            pathOptions={{ color: "#0EA5A4", fillColor: "#0EA5A4", fillOpacity: 0.8 }}
          />
        ) : null}
      </MapContainer>
    </div>
  );
}
