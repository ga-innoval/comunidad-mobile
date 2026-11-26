import {
  getAchievementProgressWidth,
  getAchievementStatus,
} from '../achievements';

const item = (completed: boolean, progress: number, objective: number) => ({
  completed,
  progress,
  achievement: { objective },
});

describe('getAchievementStatus', () => {
  it('completado tiene prioridad', () => {
    expect(getAchievementStatus(item(true, 0, 10))).toBe('completed');
  });

  it('reclamable cuando el progreso alcanza el objetivo', () => {
    expect(getAchievementStatus(item(false, 10, 10))).toBe('claimable');
    expect(getAchievementStatus(item(false, 12, 10))).toBe('claimable');
  });

  it('bloqueado mientras no se alcance', () => {
    expect(getAchievementStatus(item(false, 9, 10))).toBe('locked');
  });
});

describe('getAchievementProgressWidth', () => {
  it('porcentaje de avance', () => {
    expect(getAchievementProgressWidth(5, 10)).toBe('50%');
  });

  it('GOTCHA: no se limita a 100% ni protege objective 0', () => {
    expect(getAchievementProgressWidth(15, 10)).toBe('150%');
    expect(getAchievementProgressWidth(0, 0)).toBe('NaN%');
    expect(getAchievementProgressWidth(1, 0)).toBe('Infinity%');
  });
});
