import { shuffleArray } from '../arrays';

describe('shuffleArray', () => {
  it('conserva los mismos elementos', () => {
    const input = [1, 2, 3, 4, 5];
    expect([...shuffleArray([...input])].sort()).toEqual(input);
  });

  it('modifica y devuelve el mismo arreglo (in place)', () => {
    const input = [1, 2, 3];
    expect(shuffleArray(input)).toBe(input);
  });

  it('usa Math.random (Fisher-Yates)', () => {
    const spy = jest.spyOn(Math, 'random').mockReturnValue(0);
    expect(shuffleArray([1, 2, 3, 4])).toEqual([2, 3, 4, 1]);
    spy.mockRestore();
  });

  it('acepta arreglos vacíos', () => {
    expect(shuffleArray([])).toEqual([]);
  });
});
