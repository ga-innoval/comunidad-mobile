import {
  CHEST_PREVIEW_PRIZES,
  CHEST_PRIZES,
  buildPrizePatch,
  pickPrizeIndex,
} from '../chest';

describe('CHEST_PRIZES', () => {
  it('tiene la distribución 10× 5 XP, 3× 15 XP, 1× 10 monedas', () => {
    const count = (type: string, value: number) =>
      CHEST_PRIZES.filter((p) => p.type === type && p.value === value).length;
    expect(CHEST_PRIZES).toHaveLength(14);
    expect(count('xp', 5)).toBe(10);
    expect(count('xp', 15)).toBe(3);
    expect(count('coins', 10)).toBe(1);
  });

  it('la vista previa muestra un premio de cada tipo', () => {
    expect(CHEST_PREVIEW_PRIZES.map((p) => [p.type, p.value])).toEqual([
      ['xp', 5],
      ['xp', 15],
      ['coins', 10],
    ]);
  });
});

describe('pickPrizeIndex', () => {
  it('mapea [0, 1) a un índice válido de la tabla', () => {
    expect(pickPrizeIndex(0)).toBe(0);
    expect(pickPrizeIndex(0.999999)).toBe(13);
    expect(CHEST_PRIZES[pickPrizeIndex(0.72)].value).toBe(15); // índice 10
  });
});

describe('buildPrizePatch', () => {
  const user = { coins: 30, xp: 120 };

  it('suma monedas al saldo actual', () => {
    expect(buildPrizePatch(user, { type: 'coins', value: 10 })).toEqual({
      coins: 40,
    });
  });

  it('suma XP al total actual', () => {
    expect(buildPrizePatch(user, { type: 'xp', value: 15 })).toEqual({
      xp: 135,
    });
  });
});
