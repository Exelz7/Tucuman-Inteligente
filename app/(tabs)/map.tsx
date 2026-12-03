import React from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { ArrowLeft, LocateFixed, MapPin } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapCanvas from "@/components/MapCanvas";
import { AppText } from "@/components/AppText";
import { colors, layout } from "@/constants/theme";
import { useReports } from "@/context/ReportsContext";
import { reportCategories, type Coordinates, type CityReport } from "@/types/report";

export default function MapScreen() {
  const { reports } = useReports();
  const [userLocation, setUserLocation] = React.useState<Coordinates | null>(null);
  const [locationError, setLocationError] = React.useState<string | null>(null);

  function showReport(report: CityReport) {
    const category = reportCategories.find((item) => item.id === report.category);
    Alert.alert(category?.label ?? "Reporte", report.description);
  }

  async function findMe() {
    try {
      const Location = await import("expo-location");
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setLocationError("Necesitamos permiso de ubicación para encontrarte en el mapa.");
        return;
      }
      const position = await Location.getCurrentPositionAsync({});
      setUserLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      setLocationError(null);
    } catch (error) {
      console.error("No se pudo obtener tu ubicación.", error);
      setLocationError("No se pudo obtener tu ubicación. Revisá los permisos del dispositivo.");
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Volver" onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={20} color={colors.ink} />
          </Pressable>
          <View style={styles.headerText}>
            <AppText variant="heading">Mapa ciudadano</AppText>
            <AppText variant="caption" muted>San Miguel de Tucumán</AppText>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Buscar mi ubicación" onPress={findMe} style={styles.locateButton}>
            <LocateFixed size={19} color={colors.tealDark} />
          </Pressable>
        </View>
        <View style={styles.mapWrap}>
          <MapCanvas reports={reports} height={500} userLocation={userLocation} onSelectReport={showReport} />
          <View style={styles.mapLabel}>
            <View style={styles.onlineDot} />
            <AppText style={styles.mapLabelText}>EN VIVO</AppText>
          </View>
        </View>
        {locationError ? <AppText variant="caption" style={styles.error}>{locationError}</AppText> : null}
        <View style={styles.legendRow}>
          {reportCategories.map((category) => (
            <View key={category.id} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: category.id === "pothole" ? colors.orange : category.id === "lighting" ? colors.blue : category.id === "traffic_signal" ? colors.red : colors.green }]} />
              <AppText variant="caption" muted>{category.label}</AppText>
            </View>
          ))}
        </View>
        <View style={styles.infoCard}>
          <View style={styles.infoIcon}><MapPin size={18} color={colors.tealDark} /></View>
          <View style={styles.infoCopy}>
            <AppText style={styles.infoTitle}>{reports.length} reportes en tu comunidad</AppText>
            <AppText variant="caption" muted>Acercá el mapa y tocá un marcador para ver los detalles.</AppText>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: layout.pagePadding, paddingTop: 9, paddingBottom: 24, maxWidth: 900, width: "100%", alignSelf: "center" },
  header: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 18 },
  backButton: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  headerText: { flex: 1, gap: 1 },
  locateButton: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: colors.tealLight },
  mapWrap: { position: "relative" },
  mapLabel: { position: "absolute", top: 12, left: 12, flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 7, paddingHorizontal: 10, borderRadius: 12, backgroundColor: colors.surface },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.green },
  mapLabelText: { fontSize: 9, fontWeight: "900", letterSpacing: 0.8 },
  legendRow: { flexDirection: "row", flexWrap: "wrap", gap: 18, paddingVertical: 17 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 9, height: 9, borderRadius: 5 },
  infoCard: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 17, padding: 14, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
  infoIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.tealLight, alignItems: "center", justifyContent: "center" },
  infoCopy: { flex: 1, gap: 3 },
  infoTitle: { fontWeight: "800", fontSize: 13 },
  error: { color: colors.red, marginTop: 10 },
});
