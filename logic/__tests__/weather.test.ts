import {
  findWeatherLocation,
  getForecastIconIndex,
  isNightHour,
} from '../weather';

describe('getForecastIconIndex', () => {
  it('despejado con poca nubosidad', () => {
    expect(getForecastIconIndex(0, 0)).toBe(0);
    expect(getForecastIconIndex(49, 0)).toBe(0);
  });

  it('medio nublado / medio lluvioso entre 50 y 99', () => {
    expect(getForecastIconIndex(50, 0)).toBe(1);
    expect(getForecastIconIndex(99, 0.2)).toBe(2);
  });

  it('nublado / lluvioso con 100', () => {
    expect(getForecastIconIndex(100, 0)).toBe(3);
    expect(getForecastIconIndex(100, 5)).toBe(4);
  });

  it('GOTCHA: con poca nubosidad se muestra despejado aunque llueva', () => {
    expect(getForecastIconIndex(20, 3)).toBe(0);
  });
});

describe('isNightHour', () => {
  it('noche desde las 19:00', () => {
    expect(isNightHour(18)).toBe(false);
    expect(isNightHour(19)).toBe(true);
    expect(isNightHour(23)).toBe(true);
  });

  it('GOTCHA: la madrugada cuenta como día', () => {
    expect(isNightHour(2)).toBe(false);
  });
});

describe('findWeatherLocation', () => {
  const locations = [
    { name: 'Rancho Norte', id: 1 },
    { name: 'Rancho Sur', id: 2 },
  ];

  it('encuentra la estación comparando en mayúsculas', () => {
    expect(findWeatherLocation(locations, 'RANCHO SUR')?.id).toBe(2);
  });

  it('GOTCHA: el nombre de la sesión no se normaliza', () => {
    expect(findWeatherLocation(locations, 'Rancho Sur')).toBeUndefined();
  });
});
