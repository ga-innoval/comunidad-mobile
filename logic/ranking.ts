/**
 * Solo usuarios con XP. GOTCHA: no ordena; depende de que el backend
 * ya mande la lista ordenada por XP descendente.
 */
export function getRankingWithPoints<T extends { xp: number }>(ranking: T[]) {
  return ranking.filter((item) => item.xp > 0);
}

export const RANKING_LIMIT = 10;

export function getTopRanking<T>(rankingWithPoints: T[]) {
  return rankingWithPoints.slice(0, RANKING_LIMIT);
}

export function getFirstName(firstName: string) {
  return firstName.split(' ')[0];
}
