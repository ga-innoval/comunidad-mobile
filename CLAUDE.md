# Comunidad (comalta) — app móvil

App de gamificación para empleados eventuales de campo: trivias, monedas/XP, wallet,
citas médicas (ALS), nómina (Altateca), clima (Globalmet), eventos, votaciones.
Expo administrado (sin `android/` ni `ios/`, se generan en EAS). Publicada en App Store
y Google Play, pero en beta: sin usuarios reales en producción.

## Fase actual

1. **Fase 0** — extraer lógica pura de pantallas/hooks a módulos y cubrirla con unit tests.
2. **Upgrade de Expo SDK 53 → 58, un SDK a la vez** (skill `expo-sdk-upgrade`,
   bitácora en `docs/upgrade-log.md`). Release objetivo: `1.5.0` / `versionCode 12`.
   Motivo: Google Play exige target API 36 (SDK ≥ 54) y Apple exige Xcode/iOS 26 SDK.

Fuera de alcance por ahora (se hará en un refactor posterior): migrar a `domains/`,
SQLite/repositorios, corregir los gotchas listados abajo. Durante el upgrade aplica
**cambio mínimo**: solo reemplaza una librería o toca código si el SDK nuevo lo rompe.

## Comandos

- `npx tsc --noEmit` — línea base actual: 29 errores (ver `docs/upgrade-log.md`). La regla
  es no agregar errores nuevos, no llegar a 0.
- `npm run test:ci` — tests sin modo watch (`npm test` usa `--watchAll`).
- `npx expo-doctor` y `npx expo install --check` — compatibilidad de dependencias.
- `npx expo start` — el usuario prueba en **Expo Go en modo dev**.
- **Nunca** correr `eas build`, `eas submit` ni `eas update`. Los builds los hace el usuario. No se usa OTA.

## Arquitectura actual (estructura plana)

- `App.tsx` — login/logout, restauración de sesión, registro de push token, decide entre
  `LoginNavigation`, `ChangePasswordScreen` (si `passChanged === false`) o `Navigation`.
- `App.Provider.tsx` — `AuthContext` y `useAppContext()` (así se obtiene el usuario en
  todas las pantallas), más helpers de AsyncStorage para sesión, encuesta y push token.
- `navigation/` — Drawer → Stack → BottomTabs. `navigation/login.tsx` para usuarios sin sesión.
- `screens/` (`Dominio.Accion.Screen.tsx`), `components/` (`Nombre.Tipo.tsx`), `hooks/`, `utils/`.
- `logic/` — funciones puras de negocio por dominio (`trivia`, `levels`, `chest`, `auth`,
  `appointments`, `wallet`, `events`, `ranking`, `achievements`, `voting`, `weather`),
  sin React ni red. Las pantallas las importan. Es la semilla del futuro `domains/`.
- `constants/Backend.ts` — clientes axios: `backend` (comunidad-api, JWT), `altatecaApi` /
  `altatecaWeb` (nómina), `alsApi` (citas médicas), `weatherApi` / `forecastApi` (Globalmet),
  `socketsApi` (muerto).
- `utils/backend.ts` — interceptores de access/refresh token sobre `backend`.
- Sesión del usuario en AsyncStorage (`user-session-key`); `refreshToken` en SecureStore.
- Variables de entorno: `react-native-dotenv`, importadas desde `@env`, con `.env` en la raíz.
  Al agregar una variable se actualizan juntos `.env`, `types/env.d.ts` y `eas.json`
  (`build.production.env`).
- Tema: `components/Themed.tsx` + `Colors[appTheme]` usando `ThemeContext` (`Theme.Provider.tsx`).

## Convenciones

- Comillas simples y 2 espacios (`.prettierrc`). Hay archivos viejos con comillas dobles;
  no los reformatees si no los estás tocando.
- Commits: conventional commits en español (`feat:`, `fix:`, `chore:`, `test:`).
- Rama de trabajo actual: `chore/upgrade-expo-sdk`. Haz commits ahí; nunca en `main`.
- No incluyas en un commit cambios locales del usuario que no hiciste tú (`console.log`,
  IDs de empleado hardcodeados para depurar). Usa `git add` con rutas explícitas.

## Tests

- Preset `jest-expo` + `jest.setup.js` (mocks de AsyncStorage y SecureStore, y `TZ=America/Mexico_City`).
  Coloca los tests junto al código, en `__tests__/`.
- Patrón: saca la lógica de la pantalla o hook a una función pura (mapeo de respuestas de la API,
  cálculos, validaciones, reglas de fechas) y pruébala sin renderizar. La UI se prueba a mano.
- Para la red, reemplaza `backend.defaults.adapter` (ver `utils/__tests__/backend.test.ts`); nunca hagas llamadas reales.
- Son tests de **caracterización**: fijan el comportamiento actual. Un bug conocido se
  prueba tal como está, en un test con prefijo `GOTCHA:`. Al corregir el bug, ese test se actualiza
  a propósito en el mismo commit.

## Gotchas conocidos (no corregir durante el upgrade salvo que lo bloqueen)

- La sesión guarda `user.accessToken`, pero `screens/Organo.Mixto.Screen.tsx` y `signOut`
  en `App.tsx` leen `user.token.access`. Lanza un TypeError que se traga en silencio:
  Órgano Mixto cae al estado de error y `notificaciones/delete_device/` nunca se llama al
  cerrar sesión.
- `setAccessTokenInterceptor` / `setRefreshTokenInterceptor` agregan un interceptor nuevo
  en cada llamada sin quitar el anterior, así que se acumulan con cada login, restauración o refresh.
- En el interceptor de refresh, la condición `error.response.status === 403` revisa el
  error original y no el del refresh. El refresh token nuevo tampoco se guarda.
- `removePushToken` borra `menuSurveyKey` en vez de `pushTokenKey`.
- `signOut` no borra `refreshToken` de SecureStore.
- `LogBox.ignoreAllLogs()` en `App.tsx` oculta todos los warnings, incluidos los de deprecación.
  Durante el upgrade revisa la terminal de Metro, no la app.
- `Tab.Wallet.Screen` y `Wallet.CreatePin` mandan `id_campo=${appContext.user.locationId}`, pero la
  sesión solo tiene `location_id`, así que siempre se manda `undefined`.
- `Wallet.CreatePin` / `Wallet.ModifyPin` siguen llamando `api/token/` con `id_empleado` y
  `users/cambiar_nip/`; no está verificado que existan en la nueva comunidad-api.
- `signIn` en `App.tsx` lee `error.response.status`. Un error de red (sin `response`) lanza un
  TypeError, y cualquier error que no sea 401 se ignora y deja el login cargando.
- `BackHandler.removeEventListener` ya no existe en RN 0.79. `Trivia.Quiz` y `Trivia.Result`
  lo llaman en el cleanup, así que truenan al desmontarse.
- Cofre: el premio de monedas se muestra como XP (compara con `'points'`). El cliente calcula
  el saldo nuevo y lo manda por PATCH.
- Eventos: el último día (`end_date === hoy`) no se muestra ni el botón de inscripción ni
  "El evento ya terminó".
- Citas: el recordatorio usa la fecha en UTC (`toISOString`) y un trigger `{ seconds }` sin `type`.
  Al cancelar se llama `cancelAllScheduledNotificationsAsync`, que borra todos los recordatorios.
  `Appointment.Create` truena si el campo del usuario no está en la lista de clínicas.
- `useBlockContent` siempre devuelve `false` (la llamada a `horas_bloqueo` está desactivada).
- `getStoredAppTheme` devuelve `'light'` por defecto, así que nunca se usa el esquema del sistema.
- La versión vive en tres lugares: `app.json` (`version`, `ios.buildNumber`, `android.versionCode`)
  y `app.info.ts`, que se muestra en la UI. Mantenlos alineados.
- `eas.json` tiene el token de Globalmet en texto plano. Se cambiará cuando el proveedor emita
  credenciales nuevas; no lo muevas ni lo rotes por tu cuenta.
- Podcast (`Podcast.Home.Screen`, `socket.io-client`, `react-native-youtube-iframe`) está
  muerto y fuera del drawer, pero **se conserva** y se migra con el resto.
  `StoreProductsScreen` también está comentado en el drawer.
- Expo Go solo soporta la versión de SDK que corresponde a su build. En los SDK intermedios
  usa el simulador de iOS o el emulador de Android (`expo start` instala la versión de Expo Go
  correcta). Las push notifications en Android no funcionan en Expo Go.
