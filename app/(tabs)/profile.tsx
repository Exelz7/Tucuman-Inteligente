import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { CircleCheck, Clock3, MapPin, ShieldCheck, UserRound } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppText } from "@/components/AppText";
import { colors, layout } from "@/constants/theme";
import { useReports } from "@/context/ReportsContext";

export default function ProfileScreen() {
  const { reports } = useReports();
  const resolvedCount = reports.filter((report) => report.status === "resolved").length;
  const activeCount = reports.filter((report) => report.status !== "resolved").length;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppText variant="title" style={styles.title}>Mi perfil</AppText>
        <View style={styles.profileCard}>
          <View style={styles.avatar}><UserRound size={30} color={colors.tealDark} /></View>
          <View style={styles.profileCopy}>
            <AppText variant="heading">Vecino de Tucumán</AppText>
            <AppText variant="caption" muted>Cuenta local de demostración</AppText>
          </View>
          <ShieldCheck size={21} color={colors.green} />
        </View>

        <AppText variant="heading" style={styles.sectionTitle}>Tu participación</AppText>
        <View style={styles.stats}>
          <View style={styles.statCard}>
            <MapPin size={19} color={colors.tealDark} />
            <AppText style={styles.statValue}>{reports.length}</AppText>
            <AppText variant="caption" muted>Reportes</AppText>
          </View>
          <View style={styles.statCard}>
            <Clock3 size={19} color={colors.orange} />
            <AppText style={styles.statValue}>{activeCount}</AppText>
            <AppText variant="caption" muted>En seguimiento</AppText>
          </View>
          <View style={styles.statCard}>
            <CircleCheck size={19} color={colors.green} />
            <AppText style={styles.statValue}>{resolvedCount}</AppText>
            <AppText variant="caption" muted>Resueltos</AppText>
          </View>
        </View>

        <View style={styles.infoCard}>
          <AppText style={styles.infoTitle}>Sobre esta aplicación</AppText>
          <AppText variant="caption" muted style={styles.infoText}>
            Tucumán Inteligente conecta a la comunidad con los problemas de su entorno.
            Tus reportes se guardan en este dispositivo y ayudan a dar seguimiento a cada incidencia.
          </AppText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: layout.pagePadding, paddingTop: 18, paddingBottom: 28, maxWidth: 760, width: "100%", alignSelf: "center" },
  title: { fontSize: 28, marginBottom: 20 },
  profileCard: { flexDirection: "row", alignItems: "center", gap: 13, padding: 17, borderRadius: 19, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  avatar: { width: 54, height: 54, borderRadius: 18, backgroundColor: colors.tealLight, alignItems: "center", justifyContent: "center" },
  profileCopy: { flex: 1, gap: 3 },
  sectionTitle: { marginTop: 27, marginBottom: 13 },
  stats: { flexDirection: "row", gap: 9 },
  statCard: { flex: 1, minHeight: 112, padding: 12, borderRadius: 17, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, justifyContent: "center", gap: 5 },
  statValue: { fontSize: 22, lineHeight: 26, fontWeight: "800" },
  infoCard: { marginTop: 22, padding: 17, borderRadius: 18, backgroundColor: colors.ink },
  infoTitle: { color: colors.surface, fontSize: 14, fontWeight: "800", marginBottom: 7 },
  infoText: { color: "#CFD6E0", lineHeight: 19 },
});
