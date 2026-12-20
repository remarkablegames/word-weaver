import { PANGRAM_BONUS } from 'src/constants';

import { isPangram, scoreWord } from './scoring';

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
});
