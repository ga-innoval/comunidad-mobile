import { getReturnValues } from '../useCountdown';

const SEC = 1000;
const MIN = 60 * SEC;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

describe('getReturnValues', () => {
  it('descompone milisegundos en [días, horas, minutos, segundos]', () => {
    expect(getReturnValues(2 * DAY + 3 * HOUR + 4 * MIN + 5 * SEC + 999)).toEqual(
      [2, 3, 4, 5]
    );
  });

  it('devuelve ceros con 0 ms', () => {
    expect(getReturnValues(0)).toEqual([0, 0, 0, 0]);
  });

  it('con tiempo ya vencido devuelve valores negativos (comportamiento actual)', () => {
    expect(getReturnValues(-1500)).toEqual([-1, -1, -1, -2]);
  });
});
