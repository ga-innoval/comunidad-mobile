---
name: expo-sdk-upgrade
description: Sube el proyecto exactamente un Expo SDK (N-1 → N) siguiendo el proceso acordado: reporte de impacto, expo install, ajustes de código mínimos, validación, bitácora, commit y checklist de pruebas manuales en Expo Go. Úsalo cuando el usuario pida "subir al SDK N", "siguiente salto de SDK" o continuar el upgrade 53 → 58.
---

# Upgrade de Expo SDK (un salto)

Argumento: el SDK destino N. Si no se da, toma el siguiente después del último registrado
en `docs/upgrade-log.md`. **Nunca** saltes más de un SDK por ejecución.

## 0. Precondiciones
- Rama actual `chore/upgrade-expo-sdk`. Si no estás en ella, detente y avisa.
- `git status`: identifica cambios locales del usuario que no son tuyos y déjalos fuera de
  todos los `git add`. Si chocan con archivos que vas a tocar, detente y pregunta.
- Los tests pasan (`npx jest --ci`) antes de empezar.

## 1. Reporte de impacto
Lanza el subagente `expo-upgrade-researcher` con el SDK origen y destino. Lee su reporte y
muéstrale al usuario un resumen breve: librerías a reemplazar, archivos afectados y riesgos.
Si hay que **reemplazar una librería por otra**, o si un cambio afecta código fuera de lo que
exige el SDK, pide confirmación antes de seguir.

## 2. Actualizar dependencias
```bash
npx expo install expo@^N.0.0
npx expo install --fix
```
Las librerías que no maneja Expo y aparecen en el reporte se actualizan a la versión que el
reporte indique. No actualices nada que el SDK no exija.

## 3. Ajustes de código
- Aplica solo los cambios necesarios para el SDK N (APIs eliminadas, cambios de config en
  `app.json`, plugins nuevos, cambios de librerías).
- No corrijas los gotchas de CLAUDE.md salvo que bloqueen el salto. Si los tocas, anótalo en la bitácora.
- Si `app.json`, `babel.config.js` o la configuración de Metro necesitan cambios, verifícalos en la guía oficial de ese SDK.

## 4. Validación (todo debe pasar antes del commit)
- `npx tsc --noEmit`: el número de errores no puede subir respecto a la entrada anterior de la bitácora.
- `npx jest --ci`: verde.
- `npx expo-doctor`: anota en la bitácora los checks que fallen y por qué es aceptable (p. ej.
  librerías sin metadata en React Native Directory).
- `npx expo export --platform android` y `--platform ios` (a un directorio temporal): el bundle compila.

Si algo falla y no se resuelve con un cambio mínimo, detente y explícale al usuario el problema
con la salida del comando.

## 5. Bitácora
Agrega una sección al final de `docs/upgrade-log.md`:
```markdown
## SDK N — YYYY-MM-DD
- RN x.y / React x.y
- Dependencias cambiadas: …
- Cambios de código: archivo → motivo
- tsc: X errores (antes Y) · jest: N tests ok · expo-doctor: …
- Pendientes / riesgos: …
```

## 6. Commit
```bash
git add <rutas explícitas> package.json package-lock.json docs/upgrade-log.md
git commit -m "chore: upgrade to expo sdk N"
```
Si conviene separar algo (p. ej. migrar `expo-av` → `expo-audio`), haz un commit propio antes
del commit del salto.

## 7. Checklist de prueba manual
Entrégale al usuario una lista corta para probar en dev mode:
- Cómo abrirlo: para SDK intermedios, simulador de iOS o emulador de Android (`npx expo start`
  y luego `i`/`a` instala el Expo Go de ese SDK). El Expo Go de la tienda solo sirve para el SDK más reciente.
- Flujos base: login, restauración de sesión al reabrir, cambio forzado de contraseña, logout.
- **Solo las pantallas afectadas por este salto**, según el reporte, con qué revisar en cada una
  (p. ej. "Trivia: suenan correct/wrong/time_over", "Wallet: la firma se dibuja y se guarda").
- Android: con edge-to-edge (SDK ≥ 54), revisar headers, tabs y teclado.

En el último salto (SDK 58), recuerda además subir la versión a `1.5.0`: `app.json` `version`
y `ios.buildNumber`, `android.versionCode` 12, y `app.info.ts`.
