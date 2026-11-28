import moment from 'moment';
import 'moment/locale/es';

export type EventStatus = 'active' | 'finished';

/**
 * Estado de un evento comparando fechas 'YYYY-MM-DD' como texto.
 * El último día (`end_date === hoy`) el evento sigue activo.
 */
export function getEventStatus(
  endDate: string,
  today: string = moment().format('YYYY-MM-DD')
): EventStatus {
  return endDate >= today ? 'active' : 'finished';
}

export function formatEventDate(date: string) {
  return moment(date).locale('es-mx').format('LL');
}

export function formatEventRange(startDate: string, endDate: string) {
  return startDate !== endDate
    ? ` Del ${formatEventDate(startDate)} al ${formatEventDate(endDate)}`
    : ` ${formatEventDate(startDate)}`;
}
