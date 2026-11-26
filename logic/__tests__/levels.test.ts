import { getLevelInfo, getLevelProgressWidth } from '../levels';

describe('getLevelInfo', () => {
  it('cada 100 XP es un nivel', () => {
    expect(getLevelInfo(0)).toEqual({
      level: 0,
      nextLevel: 1,
      xpForNextLevel: 100,
    });
    expect(getLevelInfo(99)).toEqual({
      level: 0,
      nextLevel: 1,
      xpForNextLevel: 100,
    });
    expect(getLevelInfo(100)).toEqual({
      level: 1,
      nextLevel: 2,
      xpForNextLevel: 200,
    });
    expect(getLevelInfo(250)).toEqual({
      level: 2,
      nextLevel: 3,
      xpForNextLevel: 300,
    });
  });

  it('sin usuario cargado (null/undefined) es nivel 0', () => {
    expect(getLevelInfo(null).level).toBe(0);
    expect(getLevelInfo(undefined).level).toBe(0);
  });
});

describe('getLevelProgressWidth', () => {
  it('es el avance dentro del nivel actual', () => {
    expect(getLevelProgressWidth(0)).toBe('0%');
    expect(getLevelProgressWidth(42)).toBe('42%');
    expect(getLevelProgressWidth(250)).toBe('50%');
    expect(getLevelProgressWidth(199)).toBe('99%');
  });
});
