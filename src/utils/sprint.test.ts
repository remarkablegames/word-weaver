import {
  FINAL_STRETCH_MS,
  formatClock,
  getNextMomentumBonus,
  getSprintAnnouncement,
  isFinalStretch,
  MAX_MOMENTUM_BONUS,
  SPRINT_DURATION_MS,
} from './sprint';

describe('sprint helpers', () => {
  it('caps the momentum bonus at five', () => {
    expect(MAX_MOMENTUM_BONUS).toBe(5);
    expect(getNextMomentumBonus(0)).toBe(0);
    expect(getNextMomentumBonus(2)).toBe(2);
    expect(getNextMomentumBonus(5)).toBe(5);
    expect(getNextMomentumBonus(9)).toBe(5);
  });

  it('formats a countdown clock', () => {
    expect(SPRINT_DURATION_MS).toBe(120000);
    expect(formatClock(120000)).toBe('2:00');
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

  it('announces limited sprint warnings and completion', () => {
    expect(getSprintAnnouncement('idle', 120000, 0)).toBe('');
    expect(getSprintAnnouncement('running', 60000, 3)).toBe('');
    expect(getSprintAnnouncement('running', 30000, 3)).toBe(
      '30 seconds remaining.',
    );
    expect(getSprintAnnouncement('paused', 25000, 3)).toBe(
      '30 seconds remaining.',
    );
    expect(getSprintAnnouncement('running', 10000, 3)).toBe(
      '10 seconds remaining.',
    );
    expect(getSprintAnnouncement('paused', 5000, 3)).toBe(
      '10 seconds remaining.',
    );
    expect(getSprintAnnouncement('finished', 0, 12)).toBe(
      'Sprint complete. Final score 12.',
    );
  });
});
