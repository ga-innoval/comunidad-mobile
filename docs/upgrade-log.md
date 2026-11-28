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

### SDK 54 — React Navigation 6 → 7 (2026-11-27)
- Motivo: en el emulador de Android el Drawer v6 tronaba al arrancar (`Cannot read property 'prototype'
  of undefined` en `legacy/Drawer.tsx`). El Drawer v6 decide su implementación con
  `Reanimated.isConfigured()`, que ya no existe en Reanimated 4, y cae en la legacy (API v1).
  La moderna usa `useAnimatedGestureHandler`, que también se eliminó. La última versión 6.x (6.7.2) tiene el mismo código.
  Volver a Reanimated 3 no sirve: el Expo Go de SDK 54 trae Reanimated 4 nativo.
- Paquetes: `@react-navigation/native` 7.5, `native-stack` 7.21, `drawer` 7.14 (usa `react-native-drawer-layout`),
  `bottom-tabs` 7.22.
- Cambios de código: en v7 `navigate` ya no regresa a una pantalla que ya está en el stack (la agrega encima).
  Las navegaciones que regresaban pasan a `popTo`:
  `Wallet.CreatePin` → WalletHome, `Trivia.Result` → TriviaScreenHome, `Appointment.Confirm` → AppointmentMenu (2),
  `Event.Enroll.Team` → EventsHome, `Onboarding` → Home, `Forgot.Password` y `Register` → LoginScreen.
  No hay navegaciones a pantallas de navegadores hijos por nombre, así que no hace falta `navigationInChildEnabled`.
  El Drawer tenía `initialRouteName="Home"` (no existe; v6 caía en la primera pantalla y v7 lanza error) → `"Inicio"`.
- tsc: 24 errores (antes 25) · jest: 115 ok · expo-doctor: 18/18 · export android/ios ok.
- Riesgos: `Trivia.Quiz` despacha `CommonActions.reset({ index: 1, routes: [1 ruta] })` al desmontarse (sin cambio);
  revisar que salir de la trivia regrese a la lista. Suggestions/Satisfaction navegan a `TabMenu`, que no existe (ya pasaba en v6).

### SDK 54 — Barra de navegación de Android (edge-to-edge) (2026-11-27)
- Problema: con edge-to-edge la barra de navegación del sistema es transparente y tapaba botones
  (p. ej. "Siguiente" del Onboarding y el contenido inferior de las pantallas).
- `components/Bottom.Inset.View.tsx` (nuevo): en Android envuelve la raíz de `App.tsx` y agrega
  `paddingBottom` igual al inset inferior. En iOS no hace nada.
- `navigation/index.tsx`: `BottomTab.Navigator` recibe `safeAreaInsets={{ bottom: 0 }}` en Android para
  no duplicar el margen del tab bar.
- `Onboarding.Screen`: al terminar, primero vuelve a mostrar el tab bar y después hace `popTo('Home')`.
- Sin cambio en el margen superior: las pantallas con header ya lo manejan. Revisar Login/Registro (sin header).

### SDK 54 — Botones del header en iOS 26 (liquid glass) (2026-11-27)
- En iOS 26, `native-stack` envuelve `headerLeft`/`headerRight` en un botón de vidrio; el padding asimétrico
  de los `Pressable` (pensado para Android) descentraba los íconos.
- `navigation/index.tsx`: en iOS se quita ese padding y se usa `hitSlop={12}` para conservar el área táctil;
  Android conserva el espaciado original. Aplica a 6 botones (Inicio ☰ y monedas, Trivia, Crédito, Eventos, Perfil).
  Los headers del tab bar (Social, Agendar) son de JS y no tienen el efecto, sin cambio.
- Ajuste: aun sin padding, iOS dejaba el ícono pegado a la izquierda dentro del vidrio. En iOS el ícono va
  en una caja de 32×32 centrada (`hitSlop` 6). Ocultar el fondo (`headerLeftBackgroundVisible`) requiere
  react-native-screens ≥ 4.30 y SDK 54 fija 4.16: revisarlo en un SDK posterior.

### Previo a SDK 55 — `expo-av` → `expo-audio` (2026-11-27)
- SDK 55 elimina `expo-av`. Se migra en SDK 54 (`expo-audio` ~1.1) para probarlo antes del salto.
- `Trivia.Quiz.Screen`: tres `useAudioPlayer` (correct, wrong, time_over); `playSound` hace `seekTo(0)` + `play()`.
  Se quitan el estado `sound` y el `useEffect` con `unloadAsync` (el hook libera al desmontar).
- `Dictionary.Home.Screen`: un `useAudioPlayer(null)` con `replace({ uri })` + `play()`. Antes nunca se
  descargaba el sonido; ahora se libera al desmontar.
- Modo silencio en iOS: sin `setAudioModeAsync`, iOS usa la sesión por defecto (`soloAmbient`), que respeta
  el switch igual que `expo-av`. Sin cambio de comportamiento.
- `app.json`: no se agrega el plugin `expo-audio` (agrega micrófono). El manifest de la librería declara
  `RECORD_AUDIO` y `FOREGROUND_SERVICE_MEDIA_PLAYBACK`; se quitan con `android.blockedPermissions` para que
  Google Play no pida justificar micrófono ni servicio en primer plano. Verificado en `expo config --type introspect`.
- tsc: 24 · jest: 115 ok · export android/ios ok.

## SDK 55 — 2026-11-27
- Expo 55.0.32 · RN 0.83.10 · React 19.2.0 · Reanimated 4.2.1 / worklets 0.7.4 · react-native-screens 4.23.
  New Architecture obligatoria (ya estaba activa). Xcode mínimo 26.
- Dependencias cambiadas: todas las de `expo install --check` (32 paquetes, incluidos jest-expo,
  babel-preset-expo y `@types/react` 19.2). `expo install --fix` falló por ERESOLVE con el lockfile viejo,
  así que las versiones se pusieron a mano y **se regeneró `package-lock.json`**. Fuera de Expo solo
  cambiaron parches (socket.io-client 4.8.4, @babel/core, eslint-config-prettier, react-native-dotenv);
  `react-native-onboarding-swiper` se fijó en `~1.3.0` para no subir a 1.4.
  - Se quita `@react-native-community/masked-view`: nativo, sin releases desde 2022 y sin imports en el código.
  - `expo-av` ya se había migrado a `expo-audio` (ver sección anterior).
- Cambios de código: ninguno.
- tsc: 24 errores (sin cambio) · jest: 115 ok · expo-doctor: 20/20 · export android/ios ok.
- Pendientes / riesgos:
  - RN 0.82+ reporta en Metro las promesas rechazadas sin `catch` (LogBox las oculta en la app).
    En Expo Go Android, `getExpoPushTokenAsync` ahora lanza error: `signIn` (App.tsx) y `Appointment.Confirm`
    lo llaman sin `catch`, pero no bloquea el login ni la pantalla.
  - react-native-screens 4.23 ya soporta `headerLeftBackgroundVisible: false` (oculta el vidrio de iOS 26).
    Se deja la caja de 32×32 que ya se validó; cambiarlo es decisión de diseño.
  - Probar Drawer y gestos con Reanimated 4.2 / worklets 0.7, y `LayoutAnimation` en Android.

### SDK 55 — Crash al abrir en iOS y Android (2026-11-27)
- **iOS (crash nativo sin mensaje)**: `TypeError: sv.addListener is not a function` en un mapper de Reanimated.
  Causa: `react-native-dotenv` reemplaza cualquier `process.env.X` (también en `node_modules`) con el
  entorno del proceso que transforma. En SDK 55 los workers de Metro traen `JEST_WORKER_ID`, así que
  `IS_JEST = !!process.env.JEST_WORKER_ID` de Reanimated quedaba como `!!"7"`; Reanimated creaba shared
  values de web y el hilo de UI tronaba. Fix: `babel.config.js` aplica `module:react-native-dotenv` solo
  fuera de `node_modules` (`overrides` + `exclude`). Verificado en simulador iOS: la app carga y el Drawer abre.
  Al probar en un SDK nuevo, reiniciar Metro con `npx expo start -c`.
- **Android Expo Go**: en SDK 55 importar `expo-notifications` en Expo Go Android lanza error al cargar.
  `utils/notifications.ts` (nuevo) expone `loadNotifications()`, que devuelve `null` en Expo Go Android;
  `App.tsx` (registro de push) y `Appointment.Confirm` (handler, recordatorio, listeners) lo usan.
  En builds de EAS no cambia nada. En Expo Go Android no se programa el recordatorio de la cita.
- tsc: 24 · jest: 115 ok · export android/ios ok.

## SDK 56 — 2026-11-27
- Expo 56.0.24 · RN 0.85.3 · React 19.2.3 · Reanimated 4.3.1 / worklets 0.8.3 · screens 4.26 · TS 6.0.
  Hermes V1 por defecto. Xcode mínimo 26.4, **iOS mínimo 16.4** (antes 15.1).
- Dependencias: las 32 de `expo install --check` (incluye datetimepicker 9.1 y netinfo 12, majors).
  `npm install` volvió a fallar con el lockfile viejo: se regeneró `package-lock.json`. Fuera de Expo
  no cambió ninguna versión.
- Cambios de código/config:
  - `babel.config.js` + `babel/dotenv-project-only.js` (nuevo): Metro 56 carga la config de Babel sin
    nombre de archivo, y `overrides` con `exclude: /node_modules/` truena ("Configuration contains
    string/RegExp pattern, but no filename was passed to Babel"). El plugin nuevo envuelve a
    react-native-dotenv y se salta archivos de `node_modules`. Verificado: `IS_JEST` de Reanimated queda
    sin reemplazar y las variables de `@env` sí se inyectan.
  - `tsconfig.json`: `"types": ["jest"]`. TS 6 ya no incluye `@types/*` automáticamente (tsc subía a 366).
  - `app.json`: `splash` ya no es válido en el schema; se movió al plugin `expo-splash-screen` con la
    misma imagen, `resizeMode` y color. **Revisar el splash en el build de EAS** (en Expo Go no se ve).
  - `Image.Gallery`: se quita `backgroundColor` de `StatusBar` (la prop ya no existe; no tenía efecto
    desde SDK 54 por edge-to-edge).
- tsc: 24 (sin cambio) · jest: 115 ok · expo-doctor: 21/22 · export android/ios ok.
  Verificado en simulador iOS con Expo Go 56.0.4: la app carga y el Drawer abre.
- expo-doctor falla por la regresión de memoria de Hermes V1 en SDK 56 (expo/expo#46519); se corrige
  en SDK 57 (`expo@57.0.9`). Aceptable porque el siguiente salto es 57.
- Pendientes / riesgos:
  - El Expo Go de SDK 56 no está en las tiendas: `npx expo start` lo instala en simulador/emulador.
  - `expo/fetch` es el `fetch` global por defecto; el proyecto usa axios (XHR), sin impacto esperado.
  - Probar el selector de fecha de Citas (datetimepicker 9) y `Buy.Confirm` (NetInfo 12).

## SDK 57 — 2026-11-27
- Expo 57.0.34 · RN 0.86.3 · React 19.2.3 · Reanimated 4.5.1 / worklets 0.10.1 · gesture-handler 2.32 ·
  screens 4.26 (sin cambio). targetSdk/compileSdk 36, minSdk 24, Xcode mínimo 26.4, iOS mínimo 16.4.
  Node ≥ 22.13 según la doc de SDK 57 (revisar la imagen de EAS).
- Dependencias: las 23 de `expo install --check`. Se regeneró `package-lock.json` otra vez (ERESOLVE con el
  viejo); fuera de Expo no cambió ninguna versión.
- Cambios de código: ninguno. `babel/dotenv-project-only.js`, `utils/notifications.ts`, `blockedPermissions`
  y el plugin de splash siguen funcionando.
- tsc: 24 (sin cambio) · jest: 115 ok · expo-doctor: 21/21 (ya no marca la regresión de Hermes V1, corregida
  en `expo@57.0.9`) · export android/ios ok. Verificado en simulador iOS con Expo Go 57.0.9: carga y Drawer abre.
- Pendientes / riesgos:
  - expo-notifications 57 ya no lanza al importarse en Expo Go Android (solo avisa). `loadNotifications()` se
    deja igual por cambio mínimo; quitarlo permitiría probar el recordatorio local en Expo Go Android.
  - `ImageManipulator.manipulateAsync` (`Image.Gallery`) está deprecado (sigue exportado).
  - RN 0.86 corrige `Dimensions.window` en Android < 15 con edge-to-edge: revisar Galería y `Bottom.Inset.View`.

## SDK 58 — 2026-11-27 (último salto · release 1.5.0)
- Expo 58 · RN 0.88.1 · React 19.3.0 · Reanimated 4.7.1 / worklets 0.13.0 · gesture-handler 3.3 (major) ·
  screens 4.30 · safe-area-context 5.11 · webview 14.0.1 (major) · svg 15.16 · Jest 30.5 / jest-expo 58.
  Node ≥ 22.13 (22), ≥ 24.3 (24) o 26+. targetSdk y Xcode mínimo exactos sin confirmar en el blog (revisar la imagen de EAS).
- Dependencias: las 34 de `expo install --check`, puestas a mano y con `package-lock.json` regenerado.
  Fuera de Expo solo cambiaron las que el SDK fija (lista de arriba + datetimepicker 9.2.1, lottie 7.5.1,
  @types/react 19.3, @types/jest 30). `@react-navigation/drawer` 7 acepta RNGH ≥ 2, sin duplicados.
- Cambios de código:
  - `components/Themed.tsx`: RN 0.88 usa la Strict TypeScript API y `DefaultText["props"]` ya no existe →
    `React.ComponentProps<typeof X>`, y `forwardRef` del `TextInput` tipado con `React.ComponentRef`. Solo tipos.
  - Versión `1.5.0`: `app.json` (`version`, `ios.buildNumber`), `android.versionCode` 12 y `app.info.ts`
    (estaba en 1.4.5 mientras `app.json` decía 1.4.6; quedan alineados).
- tsc: 22 (antes 24) · jest: 115 ok · expo-doctor: 20/20 · export android/ios ok · `tools:node` = 2.
  Verificado en simulador iOS con Expo Go 58.0.7: carga, Drawer abre y el pie muestra `beta 1.5.0`.
- Pendientes / riesgos:
  - Gesture Handler 3: `TouchableOpacity` de RNGH queda deprecado (sigue funcionando). Probar Chatbot, Citas,
    Detalle de evento y el swipe del Drawer en Android.
  - webview 14: probar la firma (`react-native-signature-canvas` 4.x).
  - Metro avisa que `ImageBackground` está deprecado (Event.Details, Advertise.Card, MenuItem.Card); no se toca.
  - Android release activa R8 por defecto; si el build de EAS falla por reflexión, desactivar con
    `expo-build-properties` (`android.enableMinifyInReleaseBuilds: false`).
  - `npm start --tunnel` ahora usa `@expo/ws-tunnel` y requiere `expo login` (`--tunnel ngrok` para el viejo).
  - Android sin probar en emulador desde SDK 55.

### SDK 58 — crash en Android al abrir Agendar cita (2026-11-28)
- `Render Error: Cannot read property 'getTime' of undefined` en `DateTimePickerModal.android.js`.
  `react-native-modal-datetime-picker` 13 declara `date` en `defaultProps` de un componente `memo`, y React 19.3
  ya no aplica `defaultProps` a componentes de función/`memo`; `areEqual` hacía `prevProps.date.getTime()`.
- Fix mínimo: `screens/Appointment.Screen.tsx` pasa `date={date}` (el estado de la pantalla, que ya inicia en
  `new Date()`). Ahora el selector abre en la fecha elegida, no en la hora de carga del módulo.
- Revisadas las demás libs con `defaultProps` (onboarding-swiper, animatable, picker iOS, Modal): son clases,
  donde React 19 los sigue aplicando. El código del proyecto no usa `defaultProps`.
