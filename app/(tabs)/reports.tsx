import React from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { Clock3, CircleCheck, CircleDashed } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppText } from "@/components/AppText";
import { ReportCategoryIcon } from "@/components/ReportCategoryIcon";
import { colors, layout } from "@/constants/theme";
import { useReports } from "@/context/ReportsContext";
import { reportCategories, type CityReport } from "@/types/report";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function ReportCard({ report }: { report: CityReport }) {
  const category = reportCategories.find((item) => item.id === report.category);
  const status = {
    pending: { label: "Pendiente", color: colors.blue, background: colors.blueLight, Icon: CircleDashed },
    in_progress: { label: "En proceso", color: colors.orange, background: colors.orangeLight, Icon: Clock3 },
    resolved: { label: "Resuelto", color: colors.green, background: colors.greenLight, Icon: CircleCheck },
  }[report.status];

  return (
    <View style={styles.reportCard}>
      <View style={styles.reportTop}>
        <View style={styles.reportIcon}><ReportCategoryIcon category={report.category} size={20} /></View>
        <View style={styles.reportMeta}>
          <AppText style={styles.reportTitle}>{category?.label ?? "Reporte"}</AppText>
          <AppText variant="caption" muted>{formatDate(report.createdAt)}</AppText>
        </View>
        <View style={[styles.statusPill, { backgroundColor: status.background }]}>
          <status.Icon size={12} color={status.color} />
          <AppText style={[styles.statusText, { color: status.color }]}>{status.label}</AppText>
        </View>
      </View>
      <AppText style={styles.reportDescription}>{report.description}</AppText>
      {report.photoUri ? <Image source={{ uri: report.photoUri }} style={styles.photo} /> : null}
      {report.coordinates ? (
        <AppText variant="caption" muted style={styles.coordinates}>
          Ubicación adjunta · {report.coordinates.latitude.toFixed(4)}, {report.coordinates.longitude.toFixed(4)}
        </AppText>
      ) : null}
    </View>
  );
}

export default function ReportsScreen() {
  const { reports, storageError } = useReports();

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heading}>
          <AppText variant="title" style={styles.title}>Mis reportes</AppText>
          <AppText variant="body" muted>Seguí el estado de los problemas que compartiste.</AppText>
        </View>
        {storageError ? <AppText variant="caption" style={styles.storageError}>{storageError}</AppText> : null}
        <View style={styles.summary}>
          <AppText style={styles.summaryCount}>{reports.length}</AppText>
          <View>
            <AppText style={styles.summaryTitle}>Reportes enviados</AppText>
            <AppText variant="caption" muted>Guardados en este dispositivo</AppText>
          </View>
        </View>
        {reports.length ? (
          <View style={styles.list}>
            {reports.map((report) => <ReportCard key={report.id} report={report} />)}
          </View>
        ) : (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}><CircleDashed size={27} color={colors.tealDark} /></View>
            <AppText variant="heading" style={styles.emptyTitle}>Todavía no hay reportes</AppText>
            <AppText muted style={styles.emptyCopy}>Cuando envíes un reporte, vas a poder consultar su estado desde acá.</AppText>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: layout.pagePadding, paddingTop: 17, paddingBottom: 28, maxWidth: 760, width: "100%", alignSelf: "center" },
  heading: { gap: 5, marginBottom: 20 },
  title: { fontSize: 28 },
  summary: { backgroundColor: colors.ink, borderRadius: 19, flexDirection: "row", alignItems: "center", gap: 14, padding: 17, marginBottom: 17 },
  summaryCount: { fontSize: 30, lineHeight: 35, fontWeight: "900", color: colors.lime },
  summaryTitle: { color: colors.surface, fontSize: 13, fontWeight: "800" },
  list: { gap: 12 },
  reportCard: { backgroundColor: colors.surface, borderRadius: 18, padding: 15, borderWidth: 1, borderColor: colors.border },
  reportTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  reportIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" },
  reportMeta: { flex: 1, gap: 2 },
  reportTitle: { fontWeight: "800", fontSize: 14 },
  statusPill: { flexDirection: "row", alignItems: "center", gap: 4, borderRadius: 10, paddingVertical: 6, paddingHorizontal: 8 },
  statusText: { fontSize: 9, fontWeight: "800" },
  reportDescription: { marginTop: 12, color: colors.inkSoft },
  photo: { width: "100%", height: 180, borderRadius: 13, marginTop: 12, backgroundColor: colors.background },
  coordinates: { marginTop: 9 },
  empty: { alignItems: "center", justifyContent: "center", paddingVertical: 55, paddingHorizontal: 25, backgroundColor: colors.surface, borderRadius: 20, borderWidth: 1, borderColor: colors.border },
  emptyIcon: { width: 58, height: 58, borderRadius: 20, backgroundColor: colors.tealLight, alignItems: "center", justifyContent: "center", marginBottom: 14 },
  emptyTitle: { textAlign: "center" },
  emptyCopy: { textAlign: "center", marginTop: 7, lineHeight: 21 },
  storageError: { color: colors.red, marginBottom: 12 },
});
