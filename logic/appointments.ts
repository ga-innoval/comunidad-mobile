import moment, { Moment } from 'moment';

/**
 * Segundos que faltan para avisar 1 hora antes de una cita.
 * `timeText` viene del horario elegido, p. ej. '10:30 am' (se usa la parte antes del espacio).
 * La fecha se toma en hora local. Si faltan menos de 1 h, devuelve 0 o un número negativo.
 */
export function getReminderSeconds(
  date: Date,
  timeText: string,
  now: Moment = moment()
) {
  const dateString = moment(date).format('YYYY-MM-DD');
  const timeString = timeText.split(' ')[0];
  const hours =
    moment.duration(moment(dateString + ' ' + timeString).diff(now)).asHours() -
    1;
  return hours * 60 * 60;
}

/**
 * Fecha para la API de ALS, que interpreta la hora como local (Hermosillo), no como UTC.
 * Devuelve la hora del teléfono con formato ISO y una `Z` que no significa UTC,
 * p. ej. 20:00 local → '2024-04-16T20:00:00.000Z'. Es el mismo formato que ya mandaba
 * la consulta de disponibilidad (`convertUTCDateToLocalDate(date)` serializado por axios),
 * así que se conserva el día que el usuario eligió en el selector.
 */
export function toAlsDate(date: Date | string) {
  return moment(date).format('YYYY-MM-DDTHH:mm:ss.SSS[Z]');
}
