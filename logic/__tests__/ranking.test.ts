import { getFirstName, getRankingWithPoints, getTopRanking } from '../ranking';

describe('ranking', () => {
  it('excluye usuarios sin XP y conserva el orden del backend', () => {
    const list = [{ xp: 50 }, { xp: 0 }, { xp: 90 }, { xp: -1 }];
    expect(getRankingWithPoints(list)).toEqual([{ xp: 50 }, { xp: 90 }]);
  });

  it('muestra solo el top 10', () => {
    const list = Array.from({ length: 15 }, (_, i) => i);
    expect(getTopRanking(list)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('usa solo el primer nombre en el podio', () => {
    expect(getFirstName('María José')).toBe('María');
    expect(getFirstName('Ana')).toBe('Ana');
  });
});
