/** A partir de esta hora se usan los íconos nocturnos. GOTCHA: de 00:00 a 06:59 se ven de día. */
export const NIGHT_START_HOUR = 19;

export function isNightHour(hour: number) {
  return hour >= NIGHT_START_HOUR;
}

/**
 * Índice del ícono de pronóstico dentro del set (día o noche):
 * 0 despejado, 1 medio nublado, 2 medio lluvioso, 3 nublado, 4 lluvioso.
 * GOTCHA: nubosidad < 50 (o > 100) se muestra despejado aunque llueva.
 */
export function getForecastIconIndex(
  cloudiness: number,
  precipitation: number
) {
  if (cloudiness >= 50 && cloudiness < 100) {
    return precipitation > 0 ? 2 : 1;
  }
  if (cloudiness === 100) {
    return precipitation > 0 ? 4 : 3;
  }
  return 0;
}

/** GOTCHA: solo pasa a mayúsculas el nombre de la estación, no el de la sesión. */
export function findWeatherLocation<T extends { name: string }>(
  locations: T[],
  locationName: string
) {
  return locations.find((item) => item.name.toUpperCase() === locationName);
}
