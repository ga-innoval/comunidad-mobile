import { TriviaQuestion, TriviaResult } from '../types';

/** Segundos disponibles para contestar una trivia completa. */
export const SECONDS_PER_QUESTION = 8;

export function getTriviaTimeLimit(questionCount: number) {
  return questionCount * SECONDS_PER_QUESTION;
}

export function buildTriviaResult(
  question: TriviaQuestion,
  answer: string
): TriviaResult {
  return {
    text: answer,
    question,
    is_correct: answer === question.correct_answer,
  };
}

/**
 * Monedas ganadas: proporción de respuestas correctas sobre el total de preguntas
 * de la trivia (no sobre las contestadas), redondeada.
 * GOTCHA: con totalQuestions === 0 devuelve NaN.
 */
export function computeTriviaCoins(
  results: Pick<TriviaResult, 'is_correct'>[],
  maxPoints: number,
  totalQuestions: number
) {
  const correct = results.filter((answer) => answer.is_correct).length;
  return Math.round((correct * maxPoints) / totalQuestions);
}

export function buildTriviaShareMessage(
  title: string,
  results: Pick<TriviaResult, 'is_correct'>[],
  coins: number
) {
  const marks = results.map((result) => (result.is_correct ? '✅' : '❌'));
  return `Acabo de contestar la trivia\n${title}!\n\nMis resultados:\n${marks.join(
    ''
  )}\n\nPuntos ganados: 🍇${coins}\n\nhttps://play.google.com/store/apps/details?id=com.innoval.comalta`;
}
