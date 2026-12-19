import type { Puzzle } from 'src/types/game';

import {
  DIFFICULTY_LABELS,
  getDifficulty,
  getDifficultyLabel,
  getMaxScore,
  getRankProgress,
  getScore,
  isPangram,
  PANGRAM_BONUS,
  RANKS,
  scoreWord,
} from './scoring';

const PUZZLE: Puzzle = {
  id: 1,
  letters: 'aeginrs',
  answers: ['age', 'airs', 'earing', 'earn', 'gainers'],
};

describe('scoring', () => {
  it('detects pangrams', () => {
    expect(isPangram('gainers', PUZZLE.letters)).toBe(true);
    expect(isPangram('age', PUZZLE.letters)).toBe(false);
  });

  it('scores words by length with a pangram bonus', () => {
    expect(PANGRAM_BONUS).toBe(3);
    expect(scoreWord('age', PUZZLE.letters)).toBe(1);
    expect(scoreWord('airs', PUZZLE.letters)).toBe(2);
    expect(scoreWord('earing', PUZZLE.letters)).toBe(4);
    expect(scoreWord('gainers', PUZZLE.letters)).toBe(8);
  });

  it('calculates maximum and current scores from discoveries', () => {
    expect(getMaxScore(PUZZLE)).toBe(17);
    expect(getScore(PUZZLE, {})).toBe(0);
    expect(
      getScore(PUZZLE, {
        age: 'found',
        airs: 'revealed',
        gainers: 'found',
      }),
    ).toBe(9);
  });

  it('tracks rank progress and points to the next rank', () => {
    expect(RANKS.length).toBeGreaterThan(0);
    expect(getRankProgress(0, 17)).toMatchObject({
      rank: { name: 'First Draft' },
      nextRank: { name: 'Byline' },
      pointsToNext: 2,
    });
    expect(getRankProgress(1, 17)).toMatchObject({
      rank: { name: 'First Draft' },
      nextRank: { name: 'Byline' },
      pointsToNext: 1,
    });
    expect(getRankProgress(5, 17)).toMatchObject({
      rank: { name: 'Columnist' },
      nextRank: { name: 'Section Editor' },
      pointsToNext: 3,
    });
    expect(getRankProgress(17, 17)).toMatchObject({
      rank: { name: 'Editor-in-Chief' },
      nextRank: null,
      pointsToNext: 0,
    });
  });

  it('classifies difficulty by answer count', () => {
    expect(getDifficulty(54)).toBe('light');
    expect(getDifficulty(55)).toBe('standard');
    expect(getDifficulty(89)).toBe('standard');
    expect(getDifficulty(90)).toBe('deep');
    expect(DIFFICULTY_LABELS).toEqual({
      light: 'Light',
      standard: 'Standard',
      deep: 'Deep',
    });
    expect(getDifficultyLabel(30)).toBe('Light');
    expect(getDifficultyLabel(60)).toBe('Standard');
    expect(getDifficultyLabel(120)).toBe('Deep');
  });
});
