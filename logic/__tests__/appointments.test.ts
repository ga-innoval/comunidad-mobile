import moment from 'moment';
import { getReminderSeconds, toAlsDate } from '../appointments';
import { convertUTCDateToLocalDate } from '../../utils/time';

// jest.setup.js fija TZ=America/Mexico_City (UTC-6, sin horario de verano).
describe('getReminderSeconds', () => {
  const now = moment('2024-04-16 08:00');

  it('programa el aviso 1 hora antes de la cita', () => {
    const date = new Date('2024-04-16T09:00:00'); // mañana local → mismo día en UTC
    expect(getReminderSeconds(date, '10:30 am', now)).toBe(1.5 * 3600);
  });

  it('usa solo la parte del horario antes del espacio', () => {
    const date = new Date('2024-04-16T09:00:00');
    expect(getReminderSeconds(date, '15:00 hrs', now)).toBe(6 * 3600);
  });

  it('con menos de 1 hora de anticipación da 0 o negativo', () => {
    const date = new Date('2024-04-16T09:00:00');
    expect(getReminderSeconds(date, '08:30', now)).toBe(-0.5 * 3600);
  });

  it('una fecha elegida de noche se queda en el mismo día (hora local)', () => {
    const date = new Date('2024-04-16T20:00:00'); // 02:00 del 17 en UTC
    expect(getReminderSeconds(date, '10:30', now)).toBe(1.5 * 3600);
  });
});

describe('toAlsDate', () => {
  it('manda la hora local, no UTC', () => {
    expect(toAlsDate(new Date('2024-04-16T09:30:00'))).toBe(
      '2024-04-16T09:30:00.000Z'
    );
  });

  it('una fecha elegida de noche se queda en el mismo día', () => {
    // 20:00 en CDMX son las 02:00 del 17 en UTC.
    expect(toAlsDate(new Date('2024-04-16T20:00:00'))).toBe(
      '2024-04-16T20:00:00.000Z'
    );
  });

  it('da lo mismo que la disponibilidad mandaba con convertUTCDateToLocalDate', () => {
    const date = new Date('2024-04-16T23:45:12.345');
    expect(toAlsDate(date)).toBe(convertUTCDateToLocalDate(date).toISOString());
  });

  it('acepta un string ISO (params de navegación)', () => {
    const date = new Date('2024-04-16T20:00:00');
    expect(toAlsDate(date.toISOString())).toBe('2024-04-16T20:00:00.000Z');
  });
});
