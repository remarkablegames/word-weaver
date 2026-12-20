import {
  DIFFICULTY_RAMP_MS,
  EXTRA_LETTER_TIME_BONUS_MS,
  FINAL_STRETCH_MS,
  GAME_DURATION_MS,
  MAX_MOMENTUM_BONUS,
  NEW_LETTERS_PENALTY_MS,
  PANGRAM_TIME_BONUS_MS,
  WORD_TIME_BONUS_MS,
} from 'src/constants';

import {
  formatClock,
  getDifficultyForElapsedMs,
  getGameAnnouncement,
  getNextMomentumBonus,
  getWordTimeBonusMs,
  isFinalStretch,
} from './game';

describe('game helpers', () => {
  it('caps the momentum bonus at five', () => {
    expect(MAX_MOMENTUM_BONUS).toBe(5);
    expect(getNextMomentumBonus(0)).toBe(0);
    expect(getNextMomentumBonus(2)).toBe(2);
    expect(getNextMomentumBonus(5)).toBe(5);
    expect(getNextMomentumBonus(9)).toBe(5);
  });

  it('awards time for valid words and pangrams', () => {
    expect(WORD_TIME_BONUS_MS).toBe(3000);
    expect(EXTRA_LETTER_TIME_BONUS_MS).toBe(1000);
    expect(PANGRAM_TIME_BONUS_MS).toBe(2000);
    expect(NEW_LETTERS_PENALTY_MS).toBe(3000);

    expect(getWordTimeBonusMs('age', false)).toBe(3000);
    expect(getWordTimeBonusMs('code', false)).toBe(4000);
    expect(getWordTimeBonusMs('gainers', false)).toBe(7000);
    expect(getWordTimeBonusMs('gainers', true)).toBe(9000);
    expect(getWordTimeBonusMs('ab', false)).toBe(3000);
  });

  it('ramps difficulty by elapsed play time', () => {
    expect(DIFFICULTY_RAMP_MS).toBe(30000);
    expect(getDifficultyForElapsedMs(0)).toBe('easy');
    expect(getDifficultyForElapsedMs(29999)).toBe('easy');
    expect(getDifficultyForElapsedMs(30000)).toBe('normal');
    expect(getDifficultyForElapsedMs(59999)).toBe('normal');
    expect(getDifficultyForElapsedMs(60000)).toBe('hard');
    expect(getDifficultyForElapsedMs(120000)).toBe('hard');
  });

  it('formats a 30-second countdown clock', () => {
    expect(GAME_DURATION_MS).toBe(30000);
    expect(formatClock(30000)).toBe('0:30');
    expect(formatClock(65000)).toBe('1:05');
    expect(formatClock(5000)).toBe('0:05');
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(-500)).toBe('0:00');
  });

  it('detects the final stretch', () => {
    expect(FINAL_STRETCH_MS).toBe(10000);
    expect(isFinalStretch(0)).toBe(false);
    expect(isFinalStretch(10000)).toBe(true);
    expect(isFinalStretch(10001)).toBe(false);
  });

  it('announces limited game warnings and completion', () => {
    expect(getGameAnnouncement('idle', 30000, 0)).toBe('');
    expect(getGameAnnouncement('running', 15000, 3)).toBe('');
    expect(getGameAnnouncement('running', 10000, 3)).toBe(
      '10 seconds remaining.',
    );
    expect(getGameAnnouncement('running', 6000, 3)).toBe(
      '10 seconds remaining.',
    );
    expect(getGameAnnouncement('running', 5000, 3)).toBe(
      '5 seconds remaining.',
    );
    expect(getGameAnnouncement('finished', 0, 12)).toBe(
      'Game complete. Final score 12.',
    );
  });
});
