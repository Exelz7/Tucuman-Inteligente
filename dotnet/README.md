# Tucumán Inteligente — plataforma .NET

Esta carpeta contiene la nueva solución .NET, en paralelo con el prototipo Expo que ya existía. No se eliminó ni se reescribió el proyecto anterior.

## Estado y alcance

El proyecto que se analizó en el repositorio era Expo/React Native: guardaba reportes en `AsyncStorage`, ofrecía ubicación/cámara y mostraba un mapa. No tenía autenticación real, backend ni clasificación por IA. La solución .NET agrega una base para API, clientes y persistencia centralizada; esos tres elementos no se consideran migrados hasta completar y validar sus integraciones.

La arquitectura comparte componentes Razor y contratos entre:

- **Android y Windows:** cliente .NET MAUI con Blazor Hybrid.
- **Navegador:** host ASP.NET Core Blazor independiente. MAUI Blazor Hybrid, por sí solo, no se puede publicar como aplicación web.
- **Backend:** API REST ASP.NET Core.
- **Persistencia:** PostgreSQL mediante EF Core.

La solución es un punto de partida ejecutable, no un servicio municipal listo para producción. No contiene un proveedor de IA, almacenamiento de objetos en la nube, panel administrativo completo, ni un proceso aprobado de publicación. No usar datos de ciudadanos reales hasta completar la lista de producción.

## Estructura

```text
dotnet/
  TucumanInteligente.sln
  src/
    TucumanInteligente.Domain/          # Entidades y reglas del dominio
    TucumanInteligente.Application/     # Casos de uso, contratos y validación
    TucumanInteligente.Infrastructure/  # EF Core, PostgreSQL, fotos locales
    TucumanInteligente.Client/          # Clientes HTTP compartidos
    TucumanInteligente.Presentation/    # Razor components y ViewModels MVVM
    TucumanInteligente.Api/             # REST, JWT, roles, errores y OpenAPI
    TucumanInteligente.Web/             # Host web con SSR interactivo
    TucumanInteligente.Maui/            # Host MAUI Blazor Hybrid
  tests/
    TucumanInteligente.Application.Tests/
```

### Diagrama de dependencias

```mermaid
flowchart LR
  Domain --> Application
  Application --> Infrastructure
  Application --> Client
  Application --> Presentation
  Infrastructure --> Api
  Api --> Client
  Presentation --> Web
  Presentation --> Maui
  Client --> Web
  Client --> Maui
  Web --> Api
  Maui --> Api
  Api --> PostgreSQL
```

### Flujo de datos

```mermaid
sequenceDiagram
  actor Vecino
  participant UI as Blazor compartido
  participant API as ASP.NET Core API
  participant DB as PostgreSQL
  Vecino->>UI: Completa categoría, descripción y ubicación
  UI->>API: POST /api/reports (JWT)
  API->>API: Autoriza, valida y aplica reglas
  API->>DB: Guarda reporte
  DB-->>API: Reporte persistido
  API-->>UI: 201 Created
  UI-->>Vecino: Confirma el reporte
```

## Requisitos

- .NET 10 LTS SDK.
- Para Android: workload MAUI Android y Android SDK configurado.
- Para Windows: workload MAUI Windows y Windows App SDK/Visual Studio Build Tools compatibles.
- Para iOS: macOS con Xcode y workload MAUI iOS; el proyecto deja el target preparado, pero un build iOS no se puede producir desde Windows.
- PostgreSQL local o remoto para ejecutar la API.

## Ejecución local

Desde esta carpeta:

```powershell
dotnet restore
dotnet build
dotnet test
```

Crear secretos de desarrollo, no guardarlos en el repositorio:

```powershell
dotnet user-secrets init --project src/TucumanInteligente.Api
dotnet user-secrets set "Jwt:SigningKey" "<clave aleatoria de al menos 32 bytes>" --project src/TucumanInteligente.Api
dotnet user-secrets set "ConnectionStrings:Default" "Host=localhost;Port=5432;Database=tucuman;Username=postgres;Password=<clave>" --project src/TucumanInteligente.Api
dotnet user-secrets set "Cors:Origins:0" "https://localhost:7002" --project src/TucumanInteligente.Api
```

La migración de base de datos se aplica como paso explícito:

```powershell
dotnet tool install --global dotnet-ef
dotnet ef migrations add InitialCreate --project src/TucumanInteligente.Infrastructure --startup-project src/TucumanInteligente.Api --output-dir Persistence/Migrations
dotnet ef database update --project src/TucumanInteligente.Infrastructure --startup-project src/TucumanInteligente.Api
```

Aplicar migraciones en un release controlado es preferible a que cada instancia de producción intente migrar al arrancar.

```powershell
dotnet run --project src/TucumanInteligente.Api
dotnet run --project src/TucumanInteligente.Web
dotnet build src/TucumanInteligente.Maui -f net10.0-windows10.0.19041.0
dotnet build src/TucumanInteligente.Maui -f net10.0-android
```

Configurar la URL de API del cliente en `appsettings.Development.json` (Web) y en la configuración del host MAUI. En un emulador Android, `localhost` apunta al emulador; usar la dirección del host accesible desde el emulador. En un dispositivo físico, usar la IP local del equipo y HTTPS con un certificado confiable.

## Seguridad y configuración

- JWT firmado con una clave externa a la configuración versionada; el API falla al iniciar si falta.
- Hash de contraseñas BCrypt mediante el hasher de ASP.NET Identity.
- Registro público limitado al rol `Ciudadano`; los roles `Operador` y `Administrador` se crean, pero su asignación requiere un proceso de aprovisionamiento seguro aún no incluido.
- Los tokens del cliente MAUI se guardan mediante `SecureStorage`. Para Web se utiliza almacenamiento en memoria del circuito, no `localStorage`; esto evita persistir JWT en el navegador pero requiere implementar cookies HttpOnly/BFF y protección CSRF para un despliegue web escalable.
- El almacenamiento incluido para fotos es local y solo para desarrollo. En producción reemplazar por Azure Blob Storage o un proveedor compatible con S3, con URL firmada, límites y análisis antimalware.
- TLS termina en el proxy/servicio de hosting; no publicar API ni credenciales sobre HTTP.
- Validar CORS contra orígenes concretos, secretos, límites de carga, retención de datos y auditoría antes de producción.

## Migración desde Expo

1. Mantener el proyecto Expo durante el desarrollo; esta solución se crea en `dotnet/` sin borrar archivos existentes.
2. Mapear `CityReport` al dominio `IncidentReport`: categoría, descripción, estado, fechas, coordenadas y referencia de foto. Los cinco tipos y los estados Pendiente/En proceso/Resuelto se conservan.
3. Incorporar API y PostgreSQL; definir exportación/importación si hay reportes reales en `AsyncStorage`. Los datos de demostración no se migran automáticamente.
4. Completar autenticación/recuperación de cuenta y el alta de usuarios antes de reemplazar el perfil local de demostración.
5. Migrar captura de imagen y GPS a las abstracciones de plataforma MAUI; probar permisos y manejo de denegación en dispositivo real.
6. Añadir mapa con proveedor/licencia y claves configuradas por entorno. No incrustar credenciales de mapas en el cliente.
7. Implementar y evaluar el proveedor IA como servicio independiente, con clasificación explicable, revisión humana y límites de costo. El código Expo analizado no tenía modelo ni servicio de IA que migrar.
8. Reemplazar gradualmente la app anterior cuando Android, Windows y Web pasen pruebas funcionales, accesibilidad, seguridad y carga.

## Despliegue

### Azure

- API y Web: Azure App Service o Azure Container Apps.
- PostgreSQL: Azure Database for PostgreSQL Flexible Server, privado y con backups.
- Fotos: Azure Blob Storage con acceso privado.
- Secretos: Azure Key Vault con identidad administrada.
- CI/CD: GitHub Actions con OIDC, aprobación por entorno, migraciones como job independiente y health checks.

### VPS Linux

- Contenedores separados para API y Web detrás de Caddy/Nginx con TLS.
- PostgreSQL en red privada, backups probados y usuario de base de datos con privilegios mínimos.
- Almacenamiento de imágenes persistente u objeto compatible con S3; no depender del filesystem efímero del contenedor.
- Secretos como variables/secret store del host, logs estructurados y alertas.

El workflow de CI compila y ejecuta pruebas; no despliega hasta configurar credenciales, entornos, estrategia de migración, hosting, dominio, certificados y almacenamiento.

## Rendimiento, escalabilidad y criterios de producción

- Paginar historial y dashboard; proyectar solo columnas necesarias y usar índices geoespaciales cuando se elija PostGIS.
- Usar `AsNoTracking`, cancellation tokens, timeouts, límites de concurrencia y rate limiting.
- Guardar imágenes fuera de PostgreSQL, comprimirlas en cliente y servirlas desde CDN con acceso controlado.
- Añadir telemetría OpenTelemetry, métricas de negocio, logs sin datos sensibles, trazas y health checks.
- Añadir pruebas de integración con PostgreSQL real, pruebas de autorización por rol, análisis de dependencias y escaneo de contenedores.
- Definir política de privacidad, consentimiento de geolocalización, retención/borrado y respuesta a incidentes.
- Para administración: endpoints y UI con autorización por rol, auditoría de cambios, filtros, exportación controlada y mapas con proveedor elegido.

## CI

El workflow está en `.github/workflows/dotnet.yml`. El despliegue queda deliberadamente fuera hasta contar con entornos y credenciales configurados.
