import moment from 'moment';
import 'moment/locale/es';

export type EventStatus = 'active' | 'finished' | 'endsToday';

/**
 * Estado de un evento comparando fechas 'YYYY-MM-DD' como texto.
 * GOTCHA: el último día (`endsToday`) la pantalla de detalle no muestra ni el
 * botón de inscripción ni "El evento ya terminó".
 */
export function getEventStatus(
  endDate: string,
  today: string = moment().format('YYYY-MM-DD')
): EventStatus {
  if (endDate > today) {
    return 'active';
  }
  if (endDate < today) {
    return 'finished';
  }
  return 'endsToday';
}

export function formatEventDate(date: string) {
  return moment(date).locale('es-mx').format('LL');
}

export function formatEventRange(startDate: string, endDate: string) {
  return startDate !== endDate
    ? ` Del ${formatEventDate(startDate)} al ${formatEventDate(endDate)}`
    : ` ${formatEventDate(startDate)}`;
}
