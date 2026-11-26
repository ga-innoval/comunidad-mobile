export const XP_PER_LEVEL = 100;

export function getLevelInfo(xp: number | null | undefined) {
  const level = xp != null ? Math.floor(xp / XP_PER_LEVEL) : 0;
  const nextLevel = level + 1;
  const xpForNextLevel = nextLevel * XP_PER_LEVEL;
  return { level, nextLevel, xpForNextLevel };
}

/** Ancho de la barra de progreso hacia el siguiente nivel, p. ej. '42%'. */
export function getLevelProgressWidth(xp: number): `${number}%` {
  const { xpForNextLevel } = getLevelInfo(xp);
  return `${100 - (xpForNextLevel - xp)}%`;
}
