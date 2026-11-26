import moment from 'moment';
import { getReminderSeconds } from '../appointments';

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

  it('GOTCHA: una fecha elegida de noche se recorre al día siguiente (UTC)', () => {
    const date = new Date('2024-04-16T20:00:00'); // 02:00 del 17 en UTC
    expect(getReminderSeconds(date, '10:30', now)).toBe((24 + 1.5) * 3600);
  });
});
