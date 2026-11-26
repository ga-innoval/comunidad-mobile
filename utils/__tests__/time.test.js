import { convertUTCDateToLocalDate, convertDateToUTCDate } from '../time';

describe('convertUTCDateToLocalDate', () => {
  it('resta el offset de zona horaria de la fecha', () => {
    const date = new Date('2024-04-16T12:00:00Z');
    const result = convertUTCDateToLocalDate(date);
    expect(result.getTime()).toBe(
      date.getTime() - date.getTimezoneOffset() * 60 * 1000
    );
  });
});

describe('convertDateToUTCDate', () => {
  it('ignora su argumento y devuelve "ahora" (comportamiento actual)', () => {
    jest.useFakeTimers().setSystemTime(new Date('2024-04-16T12:34:56Z'));
    const a = convertDateToUTCDate(new Date('2000-01-01'));
    const b = convertDateToUTCDate(new Date('2030-01-01'));
    expect(a.getTime()).toBe(b.getTime());
    jest.useRealTimers();
  });
});
