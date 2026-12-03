# Tucumán Inteligente

## Nueva plataforma .NET

Se está incorporando una solución .NET MAUI + Blazor Hybrid y una API en
[`dotnet/`](./dotnet/README.md), en paralelo con este prototipo Expo. El proyecto
Expo descrito abajo sigue siendo el código existente; la migración no reemplaza
ni elimina sus archivos.

Aplicación móvil con Expo y React Native para que los vecinos de San Miguel de
Tucumán registren problemas urbanos, agreguen una foto y su ubicación, y consulten
los reportes en el mapa y en su historial.

## Funcionalidades

- Inicio con accesos rápidos a las categorías.
- Reportes de baches, basura, luminarias, semáforos y árboles caídos.
- Captura con cámara o selección de una foto existente.
- Ubicación GPS opcional durante la creación del reporte.
- Mapa con marcadores en Android y mapa OpenStreetMap en web.
- Historial local con estados Pendiente, En proceso y Resuelto.
- Perfil local de demostración.
- Datos de ejemplo cargados la primera vez que se inicia la app.

Los reportes se guardan en AsyncStorage en el dispositivo. Esta versión de
demostración no los envía a un servicio municipal.

## Estructura principal

```text
app/
  (tabs)/       Inicio, mapa, historial y perfil
  report/       Formulario para crear reportes
src/
  components/   Componentes visuales y mapas Android/web
  constants/    Colores y medidas
  context/      Reportes y persistencia local
  types/        Categorías y modelos de datos
```

## Requisitos

- Node.js LTS y npm.
- Android Studio o la aplicación Expo Go en un dispositivo Android.

## Ejecutar

```bash
npm install
npx expo install --fix
npm run android
```

También se puede iniciar el servidor con `npm start` y abrir el proyecto desde
Expo Go escaneando el código QR. Para ejecutar la versión web, usar `npm run web`.

La cámara, el GPS y el mapa nativo requieren un dispositivo Android o un
emulador con los permisos correspondientes. En web, el mapa usa OpenStreetMap.
