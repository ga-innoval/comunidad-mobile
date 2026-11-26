import { currency } from '../Formats';

describe('currency (MXN, es-MX)', () => {
  it('formatea con signo, separador de miles y 2 decimales', () => {
    expect(currency.format(1234.5)).toBe('$1,234.50');
  });

  it('formatea cero y negativos', () => {
    expect(currency.format(0)).toBe('$0.00');
    expect(currency.format(-50)).toBe('-$50.00');
  });

  it('Number("") se formatea como $0.00 (useNomina inicia con strings vacíos)', () => {
    expect(currency.format(Number(''))).toBe('$0.00');
  });
});
