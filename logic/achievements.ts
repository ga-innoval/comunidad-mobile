export type AchievementStatus = 'completed' | 'claimable' | 'locked';

export function getAchievementStatus(item: {
  completed: boolean;
  progress: number;
  achievement: { objective: number };
}): AchievementStatus {
  if (item.completed) {
    return 'completed';
  }
  return item.progress >= item.achievement.objective ? 'claimable' : 'locked';
}

/** GOTCHA: no se limita a 100% y con objective 0 da 'NaN%' o 'Infinity%'. */
export function getAchievementProgressWidth(
  progress: number,
  objective: number
): `${number}%` {
  return `${(progress / objective) * 100}%`;
}
