export type ChestPrize = { id: number; value: number; type: 'xp' | 'coins' };

const repeat = (prize: ChestPrize, times: number) =>
  Array.from({ length: times }, () => ({ ...prize }));

/**
 * Tabla ponderada de premios del cofre: 10× 5 XP, 3× 15 XP, 1× 10 monedas.
 * El orden importa: la pantalla muestra la vista previa con los índices 0, 10 y 13.
 */
export const CHEST_PRIZES: ChestPrize[] = [
  ...repeat({ id: 0, value: 5, type: 'xp' }, 10),
  ...repeat({ id: 1, value: 15, type: 'xp' }, 3),
  { id: 2, value: 10, type: 'coins' },
];

export const CHEST_PREVIEW_PRIZES = [
  CHEST_PRIZES[0],
  CHEST_PRIZES[10],
  CHEST_PRIZES[13],
];

/** Horas de espera entre aperturas del cofre, contadas desde la última apertura. */
export const CHEST_COOLDOWN_HOURS = 24;

/** `random` es un número en [0, 1), como Math.random(). */
export function pickPrizeIndex(random: number, prizes = CHEST_PRIZES) {
  return Math.floor(random * prizes.length);
}

/** Cuerpo del PATCH a api/usuarios/:id/ con el nuevo saldo tras ganar un premio. */
export function buildPrizePatch(
  user: { coins: number; xp: number },
  prize: Pick<ChestPrize, 'value' | 'type'>
) {
  const data: { coins?: number; xp?: number } = {};
  if (prize.type === 'coins') {
    data.coins = user.coins + prize.value;
  } else {
    data.xp = user.xp + prize.value;
  }
  return data;
}
