import { getTotalVotes, getVotePercentage } from '../voting';

describe('votaciones', () => {
  it('suma los votos de todas las opciones', () => {
    expect(getTotalVotes([{ votes: 3 }, { votes: 7 }])).toBe(10);
  });

  it('sin votación cargada el total es 0', () => {
    expect(getTotalVotes(null)).toBe(0);
    expect(getTotalVotes(undefined)).toBe(0);
  });

  it('porcentaje redondeado al entero', () => {
    expect(getVotePercentage(3, 10)).toBe('30%');
    expect(getVotePercentage(1, 3)).toBe('33%');
  });

  it('GOTCHA: los porcentajes redondeados pueden no sumar 100', () => {
    const parts = [1, 1, 1].map((v) => parseInt(getVotePercentage(v, 3), 10));
    expect(parts.reduce((a, b) => a + b, 0)).toBe(99);
  });
});
