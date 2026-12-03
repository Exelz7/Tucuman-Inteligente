import React from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { ArrowLeft, Camera, Check, ImagePlus, LocateFixed, MapPin, Send, X } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppText } from "@/components/AppText";
import { ReportCategoryIcon } from "@/components/ReportCategoryIcon";
import { colors, layout } from "@/constants/theme";
import { useReports } from "@/context/ReportsContext";
import { reportCategories, type Coordinates, type ReportCategory } from "@/types/report";

export default function NewReportScreen() {
  const params = useLocalSearchParams<{ category?: string }>();
  const initialCategory = reportCategories.find((category) => category.id === params.category)?.id;
  const [category, setCategory] = React.useState<ReportCategory | null>(initialCategory ?? null);
  const [description, setDescription] = React.useState("");
  const [photoUri, setPhotoUri] = React.useState<string | undefined>();
  const [coordinates, setCoordinates] = React.useState<Coordinates | undefined>();
  const [locationError, setLocationError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const { addReport } = useReports();

  async function pickPhoto(useCamera: boolean) {
    try {
      const permission = useCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Permiso necesario",
          useCamera
            ? "Permití el acceso a la cámara para tomar una foto."
            : "Permití el acceso a tus fotos para adjuntar una imagen.",
        );
        return;
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.75 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.75 });

      if (!result.canceled && result.assets[0]) setPhotoUri(result.assets[0].uri);
    } catch (error) {
      console.error("No se pudo adjuntar la foto.", error);
      Alert.alert("No se pudo adjuntar la foto", "Revisá los permisos de la cámara o la galería e intentá nuevamente.");
    }
  }

  async function getLocation() {
    setBusy(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setLocationError("Permití el acceso a la ubicación para identificar dónde está el problema.");
        return;
      }

      const position = await Location.getCurrentPositionAsync({});
      setCoordinates({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      setLocationError(null);
    } catch (error) {
      console.error("No se pudo obtener la ubicación.", error);
      setLocationError("No pudimos obtener tu ubicación. Revisá el GPS e intentá de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  function submitReport() {
    if (!category) {
      Alert.alert("Elegí un tipo de problema", "Seleccioná una categoría para continuar.");
      return;
    }
    if (description.trim().length < 8) {
      Alert.alert("Agregá más detalles", "La descripción debe tener al menos 8 caracteres.");
      return;
    }

    addReport({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      category,
      description: description.trim(),
      photoUri,
      coordinates,
      createdAt: new Date().toISOString(),
      status: "pending",
    });
    Alert.alert("¡Reporte registrado!", "Quedó guardado en este dispositivo.", [
      { text: "Ver mis reportes", onPress: () => router.replace("/(tabs)/reports") },
    ]);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={20} color={colors.ink} />
        </Pressable>
        <AppText variant="heading" style={styles.headerTitle}>Nuevo reporte</AppText>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={() => router.back()} style={styles.closeButton}>
          <X size={18} color={colors.muted} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <AppText variant="title" style={styles.title}>Contanos qué pasó.</AppText>
          <AppText muted>Con tu ayuda podemos mejorar el barrio entre todos.</AppText>
        </View>

        <AppText style={styles.fieldLabel}>1. Tipo de problema</AppText>
        <View style={styles.categoryList}>
          {reportCategories.map((item) => {
            const selected = category === item.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setCategory(item.id)}
                style={[styles.categoryOption, selected && styles.categorySelected]}
              >
                <View style={styles.categoryIcon}><ReportCategoryIcon category={item.id} size={20} /></View>
                <View style={styles.categoryCopy}>
                  <AppText style={styles.categoryTitle}>{item.label}</AppText>
                  <AppText variant="caption" muted>{item.description}</AppText>
                </View>
                <View style={[styles.radio, selected && styles.radioSelected]}>
                  {selected ? <Check size={12} color={colors.surface} strokeWidth={3} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.labelRow}>
          <AppText style={styles.fieldLabel}>2. Descripción</AppText>
          <AppText variant="caption" muted>{description.length}/500</AppText>
        </View>
        <TextInput
          value={description}
          onChangeText={(text) => setDescription(text.slice(0, 500))}
          placeholder="Danos detalles para encontrarlo fácilmente..."
          placeholderTextColor="#97A2B1"
          multiline
          maxLength={500}
          textAlignVertical="top"
          style={styles.textInput}
        />

        <AppText style={[styles.fieldLabel, styles.photoLabel]}>3. Foto <AppText variant="caption" muted>(opcional)</AppText></AppText>
        {photoUri ? (
          <View style={styles.photoPreviewWrap}>
            <Image source={{ uri: photoUri }} style={styles.photoPreview} />
            <Pressable accessibilityRole="button" accessibilityLabel="Quitar foto" onPress={() => setPhotoUri(undefined)} style={styles.removePhoto}>
              <X size={16} color={colors.surface} />
            </Pressable>
          </View>
        ) : (
          <View style={styles.photoActions}>
            <Pressable accessibilityRole="button" onPress={() => pickPhoto(true)} style={styles.photoAction}>
              <View style={styles.photoActionIcon}><Camera size={19} color={colors.tealDark} /></View>
              <AppText style={styles.photoActionText}>Tomar foto</AppText>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => pickPhoto(false)} style={styles.photoAction}>
              <View style={styles.photoActionIcon}><ImagePlus size={19} color={colors.tealDark} /></View>
              <AppText style={styles.photoActionText}>Elegir imagen</AppText>
            </Pressable>
          </View>
        )}

        <View style={styles.labelRow}>
          <AppText style={styles.fieldLabel}>4. Ubicación</AppText>
          <AppText variant="caption" muted>(opcional)</AppText>
        </View>
        <Pressable accessibilityRole="button" onPress={getLocation} disabled={busy} style={styles.locationButton}>
          <View style={styles.locationIcon}><LocateFixed size={19} color={colors.tealDark} /></View>
          <View style={styles.locationCopy}>
            <AppText style={styles.locationTitle}>{coordinates ? "Ubicación agregada" : busy ? "Buscando ubicación..." : "Usar mi ubicación"}</AppText>
            <AppText variant="caption" muted>
              {coordinates
                ? `${coordinates.latitude.toFixed(5)}, ${coordinates.longitude.toFixed(5)}`
                : "El GPS ayuda a ubicar el problema"}
            </AppText>
          </View>
          {coordinates ? <Check size={18} color={colors.green} /> : <MapPin size={17} color={colors.muted} />}
        </Pressable>
        {locationError ? <AppText variant="caption" style={styles.errorText}>{locationError}</AppText> : null}

        <Pressable
          accessibilityRole="button"
          onPress={submitReport}
          style={({ pressed }) => [styles.submitButton, pressed && styles.pressed]}
        >
          <Send size={17} color={colors.surface} />
          <AppText style={styles.submitText}>Enviar reporte</AppText>
        </Pressable>
        <AppText variant="caption" muted style={styles.disclaimer}>
          Este prototipo guarda tus reportes en el dispositivo. Para enviarlos al municipio hace falta conectar un servicio/API.
        </AppText>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  header: { height: 55, flexDirection: "row", alignItems: "center", paddingHorizontal: layout.pagePadding, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.surface },
  backButton: { width: 34, height: 38, alignItems: "flex-start", justifyContent: "center" },
  headerTitle: { flex: 1, fontSize: 16 },
  closeButton: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" },
  content: { paddingHorizontal: layout.pagePadding, paddingTop: 21, paddingBottom: 25, maxWidth: 700, width: "100%", alignSelf: "center" },
  intro: { gap: 5, marginBottom: 21 },
  title: { fontSize: 27 },
  fieldLabel: { fontSize: 13, fontWeight: "800", marginBottom: 10 },
  categoryList: { gap: 8, marginBottom: 22 },
  categoryOption: { flexDirection: "row", alignItems: "center", gap: 10, padding: 11, borderRadius: 15, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  categorySelected: { borderColor: colors.teal, backgroundColor: "#F4FBFA" },
  categoryIcon: { width: 40, height: 40, borderRadius: 13, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" },
  categoryCopy: { flex: 1, gap: 2 },
  categoryTitle: { fontSize: 13, fontWeight: "800" },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: "#C5CFDA", alignItems: "center", justifyContent: "center" },
  radioSelected: { borderColor: colors.teal, backgroundColor: colors.teal },
  labelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  textInput: { minHeight: 112, padding: 14, borderRadius: 15, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, color: colors.ink, fontSize: 14, lineHeight: 21 },
  photoLabel: { marginTop: 22 },
  photoActions: { flexDirection: "row", gap: 10 },
  photoAction: { flex: 1, minHeight: 90, alignItems: "center", justifyContent: "center", gap: 7, borderRadius: 15, borderWidth: 1, borderStyle: "dashed", borderColor: "#B9D9D3", backgroundColor: colors.surface },
  photoActionIcon: { width: 36, height: 36, borderRadius: 13, backgroundColor: colors.tealLight, alignItems: "center", justifyContent: "center" },
  photoActionText: { fontSize: 11, fontWeight: "800" },
  photoPreviewWrap: { position: "relative" },
  photoPreview: { width: "100%", height: 190, borderRadius: 15, backgroundColor: colors.border },
  removePhoto: { position: "absolute", top: 9, right: 9, width: 30, height: 30, borderRadius: 15, backgroundColor: "#0B172ACC", alignItems: "center", justifyContent: "center" },
  locationButton: { minHeight: 66, flexDirection: "row", alignItems: "center", gap: 11, paddingHorizontal: 12, borderRadius: 15, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  locationIcon: { width: 39, height: 39, borderRadius: 13, backgroundColor: colors.tealLight, alignItems: "center", justifyContent: "center" },
  locationCopy: { flex: 1, gap: 2 },
  locationTitle: { fontWeight: "800", fontSize: 12 },
  errorText: { color: colors.red, marginTop: 6 },
  submitButton: { marginTop: 24, height: 51, borderRadius: 16, backgroundColor: colors.tealDark, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9 },
  submitText: { color: colors.surface, fontSize: 14, fontWeight: "800" },
  disclaimer: { marginTop: 9, textAlign: "center", fontSize: 10, lineHeight: 15 },
  pressed: { opacity: 0.84 },
});
