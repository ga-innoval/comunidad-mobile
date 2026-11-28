import { formatEventDate, formatEventRange, getEventStatus } from '../events';

describe('getEventStatus', () => {
  const today = '2024-04-16';

  it('activo si termina después de hoy', () => {
    expect(getEventStatus('2024-04-17', today)).toBe('active');
  });

  it('terminado si terminó antes de hoy', () => {
    expect(getEventStatus('2024-04-15', today)).toBe('finished');
  });

  it('el último día sigue activo', () => {
    expect(getEventStatus('2024-04-16', today)).toBe('active');
  });
});

describe('fechas de eventos en español', () => {
  it('formatea una fecha', () => {
    expect(formatEventDate('2024-04-16')).toBe('16 de abril de 2024');
  });

  it('rango de varios días', () => {
    expect(formatEventRange('2024-04-16', '2024-04-18')).toBe(
      ' Del 16 de abril de 2024 al 18 de abril de 2024'
    );
  });

  it('evento de un solo día', () => {
    expect(formatEventRange('2024-04-16', '2024-04-16')).toBe(
      ' 16 de abril de 2024'
    );
  });
});
