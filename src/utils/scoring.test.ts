import { DIFFICULTY_LABELS, PANGRAM_BONUS } from 'src/constants';

import {
  getDifficulty,
  getDifficultyLabel,
  isPangram,
  scoreWord,
} from './scoring';

const LETTERS = 'aeginrs';

describe('scoring', () => {
  it('detects pangrams', () => {
    expect(isPangram('gainers', LETTERS)).toBe(true);
    expect(isPangram('age', LETTERS)).toBe(false);
  });

  it('scores words by length with a pangram bonus', () => {
    expect(PANGRAM_BONUS).toBe(3);
    expect(scoreWord('age', LETTERS)).toBe(1);
    expect(scoreWord('airs', LETTERS)).toBe(2);
    expect(scoreWord('earing', LETTERS)).toBe(4);
    expect(scoreWord('gainers', LETTERS)).toBe(8);
  });

  it('classifies difficulty by answer count', () => {
    expect(getDifficulty(54)).toBe('easy');
    expect(getDifficulty(55)).toBe('normal');
    expect(getDifficulty(89)).toBe('normal');
    expect(getDifficulty(90)).toBe('hard');
    expect(DIFFICULTY_LABELS).toEqual({
      easy: 'Easy',
      normal: 'Normal',
      hard: 'Hard',
    });
    expect(getDifficultyLabel(30)).toBe('Easy');
    expect(getDifficultyLabel(60)).toBe('Normal');
    expect(getDifficultyLabel(120)).toBe('Hard');
  });
});
