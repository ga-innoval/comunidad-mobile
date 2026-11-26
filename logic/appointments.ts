import moment, { Moment } from 'moment';

/**
 * Segundos que faltan para avisar 1 hora antes de una cita.
 * `timeText` viene del horario elegido, p. ej. '10:30 am' (se usa la parte antes del espacio).
 * GOTCHA: la fecha se toma de `date.toISOString()`, que está en UTC. En México (UTC-6/-7),
 * una fecha elegida de noche se recorre al día siguiente. Si faltan menos de 1 h,
 * devuelve 0 o un número negativo.
 */
export function getReminderSeconds(
  date: Date,
  timeText: string,
  now: Moment = moment()
) {
  const dateString = date.toISOString().split('T')[0];
  const timeString = timeText.split(' ')[0];
  const hours =
    moment.duration(moment(dateString + ' ' + timeString).diff(now)).asHours() -
    1;
  return hours * 60 * 60;
}
