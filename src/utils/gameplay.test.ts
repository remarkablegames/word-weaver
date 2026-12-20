import type { Puzzle } from 'src/types';

import {
  addLetterToInput,
  classifyGuess,
  createSeededRandom,
  getInitialLetterOrder,
  getLedgerEntries,
  shuffleLetters,
} from './gameplay';

const PUZZLE: Puzzle = {
  id: 3,
  difficulty: 'normal',
  letters: 'aeginrs',
  answers: ['age', 'airs', 'earing', 'earn', 'gainers'],
};

describe('gameplay helpers', () => {
  describe('addLetterToInput', () => {
    it('rejects letters that are not in the puzzle', () => {
      expect(addLetterToInput('', 'z', PUZZLE)).toEqual({
        ok: false,
        reason: 'unknown-letter',
      });
    });

    it('rejects letters already in the input', () => {
      expect(addLetterToInput('ag', 'g', PUZZLE)).toEqual({
        ok: false,
        reason: 'already-used',
      });
    });

    it('appends an available letter', () => {
      expect(addLetterToInput('ag', 'e', PUZZLE)).toEqual({
        ok: true,
        input: 'age',
      });
    });
  });

  describe('classifyGuess', () => {
    it('rejects guesses shorter than three letters', () => {
      expect(classifyGuess('ag', PUZZLE)).toEqual({ status: 'too-short' });
    });

    it('rejects words that are not in the answer list', () => {
      expect(classifyGuess('cat', PUZZLE)).toEqual({ status: 'invalid' });
    });

    it('accepts valid words and marks pangrams', () => {
      expect(classifyGuess('age', PUZZLE)).toEqual({
        status: 'valid',
        word: 'age',
        points: 1,
        isPangram: false,
      });
      expect(classifyGuess('gainers', PUZZLE)).toEqual({
        status: 'valid',
        word: 'gainers',
        points: 8,
        isPangram: true,
      });
    });
  });

  it('builds ledger entries in puzzle order', () => {
    const discoveries = {
      gainers: true,
      age: true,
    };

    expect(getLedgerEntries(PUZZLE, discoveries)).toEqual([
      { word: 'age' },
      { word: 'gainers' },
    ]);
    expect(getLedgerEntries(PUZZLE, {})).toEqual([]);
  });

  describe('shuffleLetters', () => {
    it('leaves strings shorter than two letters untouched', () => {
      expect(shuffleLetters('')).toBe('');
      expect(shuffleLetters('a')).toBe('a');
    });

    it('shuffles using the provided random source', () => {
      expect(shuffleLetters('abc', () => 0)).toBe('bca');
    });

    it('breaks up an unchanged shuffle by swapping the first two letters', () => {
      expect(shuffleLetters('ab', () => 0.99)).toBe('ba');
    });
  });

  it('creates a deterministic seeded random generator', () => {
    const first = createSeededRandom(42);
    const second = createSeededRandom(42);
    const values = [first(), first(), first()];

    expect(values).toEqual([second(), second(), second()]);
    expect(values.every((value) => value >= 0 && value < 1)).toBe(true);
  });

  it('generates a deterministic initial letter order', () => {
    const order = getInitialLetterOrder(PUZZLE);

    expect(order).toHaveLength(7);
    expect(Array.from(order).sort().join('')).toBe(PUZZLE.letters);
    expect(order).toBe(getInitialLetterOrder({ ...PUZZLE }));
  });
});
