import React, { useEffect, useRef } from "react";
import MapView, { Marker, PROVIDER_DEFAULT } from "react-native-maps";
import { View, StyleSheet } from "react-native";
import { colors } from "@/constants/theme";
import { reportCategories, type CityReport, type Coordinates } from "@/types/report";
import { ReportCategoryIcon } from "@/components/ReportCategoryIcon";

const cityCenter = { latitude: -26.8241, longitude: -65.2226 };

type MapCanvasProps = {
  reports: CityReport[];
  height?: number;
  onSelectReport?: (report: CityReport) => void;
  userLocation?: Coordinates | null;
};

export default function MapCanvas({
  reports,
  height = 220,
  onSelectReport,
  userLocation,
}: MapCanvasProps) {
  const mapRef = useRef<MapView | null>(null);

  useEffect(() => {
    if (!userLocation) return;
    mapRef.current?.animateToRegion(
      {
        ...userLocation,
        latitudeDelta: 0.012,
        longitudeDelta: 0.012,
      },
      500,
    );
  }, [userLocation]);

  return (
    <View style={[styles.container, { height }]}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_DEFAULT}
        style={StyleSheet.absoluteFill}
        initialRegion={{
          ...cityCenter,
          latitudeDelta: 0.035,
          longitudeDelta: 0.035,
        }}
      >
        {reports.map((report) =>
          report.coordinates ? (
            <Marker
              key={report.id}
              coordinate={report.coordinates}
              title={reportCategories.find((category) => category.id === report.category)?.label}
              description={report.description}
              onPress={() => onSelectReport?.(report)}
            >
              <View style={styles.marker}>
                <ReportCategoryIcon category={report.category} size={16} />
              </View>
            </Marker>
          ) : null,
        )}
        {userLocation ? (
          <Marker coordinate={userLocation} title="Tu ubicación" pinColor={colors.teal} />
        ) : null}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    overflow: "hidden",
    borderRadius: 18,
    backgroundColor: "#E5EFEA",
  },
  marker: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },
});
