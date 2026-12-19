import {
  FINAL_STRETCH_MS,
  formatClock,
  GAME_DURATION_MS,
  getGameAnnouncement,
  getNextMomentumBonus,
  getStage,
  isFinalStretch,
  isStageComplete,
  MAX_MOMENTUM_BONUS,
  STAGE_WORD_GOAL,
} from './game';

describe('game helpers', () => {
  it('caps the momentum bonus at five', () => {
    expect(MAX_MOMENTUM_BONUS).toBe(5);
    expect(getNextMomentumBonus(0)).toBe(0);
    expect(getNextMomentumBonus(2)).toBe(2);
    expect(getNextMomentumBonus(5)).toBe(5);
    expect(getNextMomentumBonus(9)).toBe(5);
  });

  it('tracks stage completion and the current stage number', () => {
    expect(STAGE_WORD_GOAL).toBe(5);
    expect(isStageComplete(0)).toBe(false);
    expect(isStageComplete(4)).toBe(false);
    expect(isStageComplete(5)).toBe(true);
    expect(isStageComplete(6)).toBe(true);
    expect(getStage(0)).toBe(1);
    expect(getStage(4)).toBe(1);
    expect(getStage(5)).toBe(2);
    expect(getStage(9)).toBe(2);
    expect(getStage(10)).toBe(3);
  });

  it('formats a 60-second countdown clock', () => {
    expect(GAME_DURATION_MS).toBe(60000);
    expect(formatClock(60000)).toBe('1:00');
    expect(formatClock(65000)).toBe('1:05');
    expect(formatClock(5000)).toBe('0:05');
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(-500)).toBe('0:00');
  });

  it('detects the final stretch', () => {
    expect(FINAL_STRETCH_MS).toBe(15000);
    expect(isFinalStretch(0)).toBe(false);
    expect(isFinalStretch(15000)).toBe(true);
    expect(isFinalStretch(15001)).toBe(false);
  });

  it('announces limited game warnings and completion', () => {
    expect(getGameAnnouncement('idle', 60000, 0)).toBe('');
    expect(getGameAnnouncement('running', 45000, 3)).toBe('');
    expect(getGameAnnouncement('running', 30000, 3)).toBe(
      '30 seconds remaining.',
    );
    expect(getGameAnnouncement('running', 10000, 3)).toBe(
      '10 seconds remaining.',
    );
    expect(getGameAnnouncement('finished', 0, 12)).toBe(
      'Game complete. Final score 12.',
    );
  });
});
