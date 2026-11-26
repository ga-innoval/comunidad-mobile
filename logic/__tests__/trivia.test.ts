import {
  buildTriviaResult,
  buildTriviaShareMessage,
  computeTriviaCoins,
  getTriviaTimeLimit,
} from '../trivia';

const r = (is_correct: boolean) => ({ is_correct });

describe('computeTriviaCoins', () => {
  it('reparte maxPoints proporcional a las correctas', () => {
    expect(
      computeTriviaCoins([r(true), r(true), r(false), r(true)], 100, 4)
    ).toBe(75);
  });

  it('redondea al entero más cercano', () => {
    expect(computeTriviaCoins([r(true)], 10, 3)).toBe(3); // 3.33
    expect(computeTriviaCoins([r(true), r(true)], 10, 3)).toBe(7); // 6.67
  });

  it('si se acabó el tiempo, divide entre el total de la trivia, no entre las contestadas', () => {
    expect(computeTriviaCoins([r(true), r(true)], 100, 4)).toBe(50);
  });

  it('0 correctas → 0 monedas', () => {
    expect(computeTriviaCoins([r(false), r(false)], 100, 2)).toBe(0);
  });

  it('GOTCHA: una trivia sin preguntas da NaN', () => {
    expect(computeTriviaCoins([], 100, 0)).toBeNaN();
  });
});

describe('buildTriviaResult', () => {
  const question: any = { correct_answer: 'Uva' };

  it('marca correcta si la respuesta coincide exactamente', () => {
    expect(buildTriviaResult(question, 'Uva')).toEqual({
      text: 'Uva',
      question,
      is_correct: true,
    });
  });

  it('la comparación distingue mayúsculas y espacios', () => {
    expect(buildTriviaResult(question, 'uva').is_correct).toBe(false);
    expect(buildTriviaResult(question, 'Uva ').is_correct).toBe(false);
  });
});

describe('getTriviaTimeLimit', () => {
  it('da 8 segundos por pregunta', () => {
    expect(getTriviaTimeLimit(5)).toBe(40);
  });
});

describe('buildTriviaShareMessage', () => {
  it('incluye título, una marca por respuesta, monedas y liga a la tienda', () => {
    expect(
      buildTriviaShareMessage('Seguridad', [r(true), r(false), r(true)], 20)
    ).toBe(
      'Acabo de contestar la trivia\nSeguridad!\n\nMis resultados:\n✅❌✅\n\nPuntos ganados: 🍇20\n\nhttps://play.google.com/store/apps/details?id=com.innoval.comalta'
    );
  });
});
