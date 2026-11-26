# Bitácora del upgrade de Expo SDK (53 → 58)

Objetivo: Google Play exige target API 36 desde el 31/08/2026, y SDK 53 apunta a API 35.
Apple exige builds con Xcode 26 / iOS 26 SDK desde el 28/04/2026. Se sube un SDK por paso.
Release al terminar: `1.5.0` / `versionCode 12`.

## Línea base: SDK 53 (2026-11-26)
- Expo 53.0.19 · RN 0.79.5 · React 19.0.0
- Versión publicada: `app.json` 1.4.6 / `versionCode` 11 (`app.info.ts` dice 1.4.5)
- tsc: **29 errores** (28 tras la Fase 0), principalmente en `screens/Appointment.Confirm.Screen.tsx` (8),
  `components/Pin.Input.tsx` (4), `navigation/index.tsx` y `types.ts` (2 c/u).
- jest: sin tests (solo un snapshot huérfano). Tras la Fase 0: 115 tests, 19 suites.
- expo-doctor: 3 de 18 checks fallan:
  - 8 paquetes por detrás del parche esperado del SDK 53 (expo, expo-constants,
    expo-notifications, expo-screen-capture, expo-updates, react-native, expo-secure-store, jest-expo)
    y `@expo/metro-config` 0.20.17.
  - Sin mantenimiento: expo-av, react-native-animatable, react-native-modal-datetime-picker.
  - Sin metadata: masked-view, expo-barcode-generator, intl, mime, moment, socket.io-client.
- Librerías en riesgo y dónde se usan:
  - `expo-av` → `Trivia.Quiz.Screen`, `Dictionary.Home.Screen`
  - `react-native-animatable` → `Funfact.Modal`
  - `react-native-modal-datetime-picker` → `Appointment.Screen`
  - `react-native-onboarding-swiper` → `Onboarding`, `Register`, `Forgot.Password`
  - `react-native-signature-canvas` → `Wallet.Signature.Screen`
  - `react-native-youtube-iframe`, `socket.io-client` → `Podcast.Home.Screen` (muerto, se conserva)
  - `@react-native-community/masked-view` → sin imports directos

## Fase 0: tests de caracterización (2026-11-26)
- Infra: `test:ci`, `jest.setup.js`, `@types/jest@29`.
- Lógica extraída a `logic/` y cubierta: trivia, niveles, cofre, auth/sesión, citas, wallet,
  eventos, ranking, logros, votaciones, clima. También utils, storage e interceptores de token.
- tsc: 26 errores (tras corregir BackHandler) · jest: 115 tests ok.
- Relevante para el upgrade: `expo-notifications` (trigger del recordatorio de citas en
  `logic/appointments.ts` y `Appointment.Confirm.Screen`).
- Corregido: `Trivia.Quiz` y `Trivia.Result` llamaban `BackHandler.removeEventListener`
  (eliminado en RN 0.79) y truenaban al desmontarse; ahora usan `subscription.remove()`.
