import type { Puzzle } from 'src/types/game';

import {
  getNextDifficulty,
  pickNextStagePuzzle,
  pickRandomPuzzle,
} from './puzzles';

function makePuzzle(id: number, answerCount: number): Puzzle {
  return {
    id,
    letters: 'abcdefg',
    answers: Array.from(
      { length: answerCount },
      (_, index) => `word${String(id)}x${String(index)}`,
    ),
  };
}

const LIGHT_A = makePuzzle(1, 54);
const LIGHT_B = makePuzzle(2, 10);
const STANDARD_A = makePuzzle(3, 55);
const STANDARD_B = makePuzzle(4, 89);
const DEEP_A = makePuzzle(5, 90);
const DEEP_B = makePuzzle(6, 120);

const PUZZLES: readonly Puzzle[] = [
  LIGHT_A,
  LIGHT_B,
  STANDARD_A,
  STANDARD_B,
  DEEP_A,
  DEEP_B,
];

describe('pickRandomPuzzle', () => {
  const RANDOM_POOL = [LIGHT_A, LIGHT_B, STANDARD_A];

  it('picks a puzzle using the random source', () => {
    expect(pickRandomPuzzle(RANDOM_POOL, () => 0)).toBe(RANDOM_POOL[0]);
    expect(pickRandomPuzzle(RANDOM_POOL, () => 0.5)).toBe(RANDOM_POOL[1]);
    expect(pickRandomPuzzle(RANDOM_POOL, () => 0.99)).toBe(RANDOM_POOL[2]);
  });

  it('avoids repeating the excluded puzzle', () => {
    expect(pickRandomPuzzle(RANDOM_POOL, () => 0, 1)).toBe(RANDOM_POOL[1]);
    expect(pickRandomPuzzle(RANDOM_POOL, () => 0.99, 1)).toBe(RANDOM_POOL[2]);
  });

  it('falls back to the full list when every puzzle is excluded', () => {
    const onlyPuzzle = RANDOM_POOL.slice(0, 1);

    expect(pickRandomPuzzle(onlyPuzzle, () => 0, 1)).toBe(onlyPuzzle[0]);
  });
});

describe('stage progression helpers', () => {
  it('steps difficulty up and stays at deep', () => {
    expect(getNextDifficulty('light')).toBe('standard');
    expect(getNextDifficulty('standard')).toBe('deep');
    expect(getNextDifficulty('deep')).toBe('deep');
  });

  it('picks from the next difficulty tier', () => {
    expect(pickNextStagePuzzle(PUZZLES, LIGHT_A, () => 0)).toBe(STANDARD_A);
    expect(pickNextStagePuzzle(PUZZLES, LIGHT_A, () => 0.99)).toBe(STANDARD_B);
    expect(pickNextStagePuzzle(PUZZLES, STANDARD_A, () => 0)).toBe(DEEP_A);
    expect(pickNextStagePuzzle(PUZZLES, STANDARD_B, () => 0.99)).toBe(DEEP_B);
  });

  it('picks another deep puzzle and avoids repeating the current one', () => {
    expect(pickNextStagePuzzle(PUZZLES, DEEP_A, () => 0)).toBe(DEEP_B);
    expect(pickNextStagePuzzle(PUZZLES, DEEP_B, () => 0)).toBe(DEEP_A);
  });

  it('falls back to all puzzles when the next tier is empty', () => {
    const lightOnly = [LIGHT_A, LIGHT_B];

    expect(pickNextStagePuzzle(lightOnly, LIGHT_A, () => 0)).toBe(LIGHT_B);
  });

  it('uses the full pool when the current puzzle is the only puzzle', () => {
    expect(pickNextStagePuzzle([DEEP_A], DEEP_A, () => 0)).toBe(DEEP_A);
  });
});
