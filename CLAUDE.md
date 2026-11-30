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

- `npx tsc --noEmit` — debe quedar en 0 errores.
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

## Gotchas conocidos

- La sesión guarda `user.accessToken` y `user.location_id` (no `user.token.access` ni `locationId`).
- Tras un refresh solo se actualiza el interceptor; `user.accessToken` en AsyncStorage queda viejo,
  así que las pantallas que mandan `Authorization` explícito usan ese token y dependen del refresh.
- `LogBox.ignoreAllLogs()` en `App.tsx` oculta todos los warnings, incluidos los de deprecación.
  Durante el upgrade revisa la terminal de Metro, no la app.
- `Wallet.CreatePin` / `Wallet.ModifyPin` siguen llamando `api/token/` con `id_empleado` y
  `users/cambiar_nip/`; no está verificado que existan en la nueva comunidad-api.
- Cofre: el cliente calcula el saldo nuevo y lo manda por PATCH.
- Citas: al cancelar se llama `cancelAllScheduledNotificationsAsync`, que borra todos los recordatorios.
- ALS interpreta las fechas como hora local (Hermosillo), no UTC: mándalas con `toAlsDate`
  (`logic/appointments.ts`), nunca un `Date` crudo ni `toISOString()`.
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
