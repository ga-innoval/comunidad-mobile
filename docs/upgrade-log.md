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

## SDK 54 — 2026-11-27
- Expo 54.0.38 · RN 0.81.5 · React 19.1.0 · TS 5.9 · targetSdk Android 36 (cumple Google Play).
- Dependencias cambiadas: `expo install --fix` (todos los `expo-*`, RN, React, gesture-handler,
  screens, safe-area-context, svg, webview, lottie, jest-expo, `@types/react`).
  - `react-native-reanimated` 3.17 → 4.1, con `react-native-worklets` 0.5.1 nuevo (peer de Reanimated 4).
  - `babel-preset-expo` como devDependency: tras el upgrade npm lo dejaba anidado en `expo/` y jest no lo encontraba.
  - `overrides` en `package.json`: `expo-barcode-generator` traía su propio `react-native-svg` 14.1.0
    (duplicado que ya existía en SDK 53). Ahora usa el de la raíz.
  - `expo-av` sigue (16.x). Es el último SDK que lo incluye: **migrar a `expo-audio` antes de SDK 55**
    (`Trivia.Quiz.Screen`, `Dictionary.Home.Screen`).
- Cambios de código:
  - `babel.config.js` → se quita `react-native-reanimated/plugin`; `babel-preset-expo` agrega `react-native-worklets/plugin` solo.
  - `Appointment.Confirm.Screen` → el trigger del recordatorio lleva `type: TIME_INTERVAL`
    (expo-notifications 0.32 lanza TypeError sin `type`; era un gotcha y bloqueaba el salto).
    El cleanup usa `subscription.remove()` porque `removeNotificationSubscription` ya no existe.
- tsc: 25 errores (antes 26) · jest: 115 tests ok · expo-doctor: 18/18 · export android/ios ok.
- Pendientes / riesgos:
  - Edge-to-edge obligatorio en Android: el proyecto no usa safe area insets; revisar headers,
    tab bar, botones inferiores y `Image.Gallery`. `StatusBar backgroundColor` ya no tiene efecto.
  - Drawer de React Navigation 6 con Reanimated 4: probar abrir/cerrar y gestos. Fallback: Reanimated 3.x.
  - Node ≥ 20.19.4 en EAS (local: 24.11).
  - SDK 55 exige New Architecture (ya está activa por defecto) y elimina `expo-av`.
