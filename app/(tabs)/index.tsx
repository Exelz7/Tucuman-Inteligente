import React from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { ArrowRight, Bell, Camera, ChevronRight, MapPin, Plus } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapCanvas from "@/components/MapCanvas";
import { AppText } from "@/components/AppText";
import { ReportCategoryIcon } from "@/components/ReportCategoryIcon";
import { colors, layout } from "@/constants/theme";
import { useReports } from "@/context/ReportsContext";
import { reportCategories } from "@/types/report";

export default function HomeScreen() {
  const { reports } = useReports();

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <MapPin size={19} color={colors.ink} fill={colors.lime} />
            </View>
            <View>
              <AppText style={styles.brandName}>TUCUMÁN</AppText>
              <AppText style={styles.brandSub}>INTELIGENTE</AppText>
            </View>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Notificaciones" style={styles.iconButton}>
            <Bell size={20} color={colors.inkSoft} />
            <View style={styles.notificationDot} />
          </Pressable>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroContent}>
            <View style={styles.eyebrow}>
              <View style={styles.liveDot} />
              <AppText style={styles.eyebrowText}>TU CIUDAD, MÁS CERCA</AppText>
            </View>
            <AppText variant="title" style={styles.heroTitle}>
              Hagamos una ciudad mejor.
            </AppText>
            <AppText style={styles.heroDescription}>
              Reportá lo que necesita atención. Tu participación hace la diferencia.
            </AppText>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/report/new")}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
            >
              <Plus size={19} color={colors.ink} strokeWidth={2.8} />
              <AppText style={styles.primaryButtonText}>Crear un reporte</AppText>
              <ArrowRight size={17} color={colors.ink} />
            </Pressable>
          </View>
          <View style={styles.heroGraphic} pointerEvents="none">
            <View style={styles.sun} />
            <View style={styles.buildingOne} />
            <View style={styles.buildingTwo} />
            <View style={styles.buildingThree} />
            <View style={styles.graphicRoad} />
            <View style={styles.graphicPin}>
              <MapPin size={24} color={colors.surface} fill={colors.teal} />
            </View>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <AppText style={styles.statNumber}>{reports.length}</AppText>
            <AppText variant="caption" muted>Reportes enviados</AppText>
          </View>
          <View style={[styles.statCard, styles.statCardAccent]}>
            <View style={styles.activeIndicator} />
            <AppText style={styles.statNumber}>San Miguel</AppText>
            <AppText variant="caption" muted>Tucumán, Argentina</AppText>
          </View>
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <AppText variant="heading">¿Qué querés reportar?</AppText>
            <AppText variant="caption" muted style={styles.sectionSubtitle}>Elegí un problema de tu barrio</AppText>
          </View>
          <Pressable accessibilityRole="button" onPress={() => router.push("/report/new")} style={styles.allButton}>
            <AppText style={styles.allButtonText}>Ver todos</AppText>
            <ChevronRight size={16} color={colors.tealDark} />
          </Pressable>
        </View>

        <View style={styles.categoryGrid}>
          {reportCategories.map((category) => (
            <Pressable
              key={category.id}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: "/report/new", params: { category: category.id } })}
              style={({ pressed }) => [styles.categoryCard, pressed && styles.pressed]}
            >
              <View style={styles.categoryIcon}>
                <ReportCategoryIcon category={category.id} size={21} />
              </View>
              <AppText style={styles.categoryTitle}>{category.label}</AppText>
              <AppText variant="caption" muted style={styles.categoryDescription}>{category.description}</AppText>
            </Pressable>
          ))}
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/report/new")}
            style={({ pressed }) => [styles.categoryCard, styles.photoCard, pressed && styles.pressed]}
          >
            <View style={[styles.categoryIcon, styles.photoIcon]}>
              <Camera size={20} color={colors.tealDark} />
            </View>
            <AppText style={styles.categoryTitle}>Agregar foto</AppText>
            <AppText variant="caption" muted style={styles.categoryDescription}>Sumá evidencia al reporte</AppText>
          </Pressable>
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <AppText variant="heading">Cerca de vos</AppText>
            <AppText variant="caption" muted style={styles.sectionSubtitle}>Reportes en el mapa de la ciudad</AppText>
          </View>
          <Pressable accessibilityRole="button" onPress={() => router.push("/(tabs)/map")} style={styles.allButton}>
            <AppText style={styles.allButtonText}>Abrir mapa</AppText>
            <ChevronRight size={16} color={colors.tealDark} />
          </Pressable>
        </View>
        <MapCanvas reports={reports} height={190} />
        <View style={styles.mapCaption}>
          <View style={styles.mapCaptionIcon}><MapPin size={15} color={colors.tealDark} /></View>
          <AppText variant="caption" muted>{reports.length ? `${reports.length} reportes registrados` : "Explorá los reportes de San Miguel de Tucumán"}</AppText>
        </View>

        <View style={styles.tipCard}>
          <View style={styles.tipIcon}><Camera size={17} color={colors.tealDark} /></View>
          <View style={styles.tipCopy}>
            <AppText style={styles.tipTitle}>Un reporte con foto ayuda más</AppText>
            <AppText variant="caption" muted>Agregá una imagen y ubicación para que sea más fácil encontrar el problema.</AppText>
          </View>
        </View>
        <View style={styles.bottomSpace} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: layout.pagePadding, paddingTop: 8, paddingBottom: 24, maxWidth: 760, width: "100%", alignSelf: "center" },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 22 },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandMark: { width: 42, height: 42, borderRadius: 15, backgroundColor: colors.lime, alignItems: "center", justifyContent: "center" },
  brandName: { fontSize: 12, lineHeight: 15, fontWeight: "900", letterSpacing: 1.8 },
  brandSub: { fontSize: 9, lineHeight: 13, fontWeight: "800", letterSpacing: 2, color: colors.tealDark },
  iconButton: { width: 42, height: 42, borderRadius: 15, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" },
  notificationDot: { position: "absolute", right: 9, top: 8, width: 7, height: 7, borderRadius: 4, backgroundColor: colors.red, borderWidth: 1, borderColor: colors.surface },
  hero: { minHeight: 256, borderRadius: 25, backgroundColor: colors.ink, padding: 22, overflow: "hidden", justifyContent: "center" },
  heroContent: { width: "74%", zIndex: 2 },
  eyebrow: { flexDirection: "row", alignItems: "center", gap: 7, marginBottom: 13 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.lime },
  eyebrowText: { color: colors.lime, fontSize: 9, letterSpacing: 1.3, fontWeight: "800" },
  heroTitle: { color: colors.surface, fontSize: 29, lineHeight: 33, maxWidth: 260 },
  heroDescription: { color: "#CFD6E0", fontSize: 12, lineHeight: 18, marginTop: 9, maxWidth: 250 },
  primaryButton: { marginTop: 18, height: 46, paddingHorizontal: 13, borderRadius: 14, backgroundColor: colors.lime, flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start" },
  primaryButtonText: { color: colors.ink, fontSize: 12, fontWeight: "800", marginRight: 4 },
  heroGraphic: { position: "absolute", right: 0, bottom: 0, width: "42%", height: "100%" },
  sun: { position: "absolute", right: 23, top: 32, width: 40, height: 40, borderRadius: 20, backgroundColor: "#263951" },
  buildingOne: { position: "absolute", right: 102, bottom: 57, width: 38, height: 104, borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: "#20344A" },
  buildingTwo: { position: "absolute", right: 52, bottom: 57, width: 49, height: 145, borderTopLeftRadius: 10, borderTopRightRadius: 10, backgroundColor: "#2A455B" },
  buildingThree: { position: "absolute", right: 0, bottom: 57, width: 48, height: 88, borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: "#20344A" },
  graphicRoad: { position: "absolute", bottom: 0, right: -9, width: "115%", height: 58, backgroundColor: "#16263B", borderTopWidth: 2, borderTopColor: "#31475C" },
  graphicPin: { position: "absolute", right: 56, bottom: 105, width: 42, height: 42, borderRadius: 21, backgroundColor: colors.teal, alignItems: "center", justifyContent: "center", borderWidth: 4, borderColor: "#B7F2DE" },
  statsRow: { flexDirection: "row", gap: 11, marginTop: 14 },
  statCard: { flex: 1, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, paddingVertical: 14, paddingHorizontal: 15 },
  statCardAccent: { backgroundColor: "#EFF9F5", borderColor: "#D8EEE4" },
  statNumber: { fontSize: 21, lineHeight: 27, fontWeight: "800", color: colors.ink },
  activeIndicator: { position: "absolute", right: 15, top: 17, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.green },
  sectionHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 26, marginBottom: 13 },
  sectionSubtitle: { marginTop: 2 },
  allButton: { flexDirection: "row", alignItems: "center", gap: 1, paddingVertical: 7, paddingLeft: 6 },
  allButtonText: { fontSize: 11, color: colors.tealDark, fontWeight: "800" },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  categoryCard: { width: "48.5%", minHeight: 126, backgroundColor: colors.surface, borderRadius: 17, padding: 13, borderWidth: 1, borderColor: colors.border },
  categoryIcon: { width: 37, height: 37, borderRadius: 13, backgroundColor: colors.orangeLight, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  photoIcon: { backgroundColor: colors.tealLight },
  photoCard: { borderStyle: "dashed", borderColor: "#BADBD5" },
  categoryTitle: { fontSize: 14, lineHeight: 19, fontWeight: "800" },
  categoryDescription: { marginTop: 3, fontSize: 10, lineHeight: 14 },
  mapCaption: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 9 },
  mapCaptionIcon: { width: 26, height: 26, borderRadius: 9, backgroundColor: colors.tealLight, alignItems: "center", justifyContent: "center" },
  tipCard: { flexDirection: "row", alignItems: "center", gap: 11, padding: 14, borderRadius: 17, backgroundColor: "#E9F6F4", marginTop: 23 },
  tipIcon: { width: 35, height: 35, borderRadius: 12, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  tipCopy: { flex: 1, gap: 3 },
  tipTitle: { fontSize: 12, fontWeight: "800" },
  bottomSpace: { height: 12 },
  pressed: { opacity: 0.83, transform: [{ scale: 0.99 }] },
});
