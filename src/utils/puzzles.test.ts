import type { Puzzle } from 'src/types';

import { pickNewLettersPuzzle, pickRandomPuzzle } from './puzzles';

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
const LIGHT_C = makePuzzle(7, 20);
const STANDARD_A = makePuzzle(3, 55);
const STANDARD_B = makePuzzle(4, 89);
const DEEP_A = makePuzzle(5, 90);
const DEEP_B = makePuzzle(6, 120);

const PUZZLES: readonly Puzzle[] = [
  LIGHT_A,
  LIGHT_B,
  LIGHT_C,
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

describe('pickNewLettersPuzzle', () => {
  it('picks another puzzle from the same difficulty tier', () => {
    expect(pickNewLettersPuzzle(PUZZLES, LIGHT_A, () => 0)).toBe(LIGHT_B);
    expect(pickNewLettersPuzzle(PUZZLES, LIGHT_A, () => 0.99)).toBe(LIGHT_C);
    expect(pickNewLettersPuzzle(PUZZLES, STANDARD_A, () => 0)).toBe(STANDARD_B);
    expect(pickNewLettersPuzzle(PUZZLES, DEEP_A, () => 0)).toBe(DEEP_B);
  });

  it('avoids repeating the current puzzle when possible', () => {
    expect(pickNewLettersPuzzle(PUZZLES, LIGHT_B, () => 0)).toBe(LIGHT_A);
    expect(pickNewLettersPuzzle(PUZZLES, DEEP_B, () => 0)).toBe(DEEP_A);
  });

  it('avoids every puzzle already used in the round', () => {
    expect(
      pickNewLettersPuzzle(PUZZLES, LIGHT_A, () => 0, [LIGHT_A.id, LIGHT_B.id]),
    ).toBe(LIGHT_C);

    expect(
      pickNewLettersPuzzle(PUZZLES, LIGHT_A, () => 0, [
        LIGHT_A.id,
        LIGHT_B.id,
        LIGHT_C.id,
      ]),
    ).toBe(LIGHT_B);
  });

  it('falls back to all puzzles when the tier is empty', () => {
    expect(pickNewLettersPuzzle([STANDARD_A], LIGHT_A, () => 0)).toBe(
      STANDARD_A,
    );
  });

  it('returns the current puzzle when it is the only one in its tier', () => {
    expect(pickNewLettersPuzzle([DEEP_A], DEEP_A, () => 0)).toBe(DEEP_A);
  });
});
