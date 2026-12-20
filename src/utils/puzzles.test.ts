import type { Difficulty, Puzzle } from 'src/types';

import { pickNewLettersPuzzle, pickRandomPuzzle } from './puzzles';

function makePuzzle(id: number, difficulty: Difficulty): Puzzle {
  return {
    id,
    difficulty,
    letters: 'abcdefg',
    answers: [`word${String(id)}`],
  };
}

const EASY_A = makePuzzle(1, 'easy');
const EASY_B = makePuzzle(2, 'easy');
const EASY_C = makePuzzle(7, 'easy');
const NORMAL_A = makePuzzle(3, 'normal');
const NORMAL_B = makePuzzle(4, 'normal');
const HARD_A = makePuzzle(5, 'hard');
const HARD_B = makePuzzle(6, 'hard');

const PUZZLES: readonly Puzzle[] = [
  EASY_A,
  EASY_B,
  EASY_C,
  NORMAL_A,
  NORMAL_B,
  HARD_A,
  HARD_B,
];

describe('pickRandomPuzzle', () => {
  const RANDOM_POOL = [EASY_A, EASY_B, NORMAL_A];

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
  it('picks another puzzle from the requested difficulty tier', () => {
    expect(pickNewLettersPuzzle(PUZZLES, 'easy', EASY_A, () => 0)).toBe(EASY_B);
    expect(pickNewLettersPuzzle(PUZZLES, 'easy', EASY_A, () => 0.99)).toBe(
      EASY_C,
    );
    expect(pickNewLettersPuzzle(PUZZLES, 'normal', NORMAL_A, () => 0)).toBe(
      NORMAL_B,
    );
    expect(pickNewLettersPuzzle(PUZZLES, 'hard', HARD_A, () => 0)).toBe(HARD_B);
  });

  it('avoids repeating the current puzzle when possible', () => {
    expect(pickNewLettersPuzzle(PUZZLES, 'easy', EASY_B, () => 0)).toBe(EASY_A);
    expect(pickNewLettersPuzzle(PUZZLES, 'hard', HARD_B, () => 0)).toBe(HARD_A);
  });

  it('avoids every puzzle already used in the round', () => {
    expect(
      pickNewLettersPuzzle(PUZZLES, 'easy', EASY_A, () => 0, [
        EASY_A.id,
        EASY_B.id,
      ]),
    ).toBe(EASY_C);
  });

  it('reuses tier puzzles once the whole tier is used', () => {
    expect(
      pickNewLettersPuzzle(PUZZLES, 'easy', EASY_A, () => 0, [
        EASY_A.id,
        EASY_B.id,
        EASY_C.id,
      ]),
    ).toBe(EASY_B);
  });

  it('falls back to another tier when this tier has no alternative', () => {
    expect(pickNewLettersPuzzle([NORMAL_A], 'easy', EASY_A, () => 0)).toBe(
      NORMAL_A,
    );
  });

  it('returns the current puzzle when no alternative exists', () => {
    expect(pickNewLettersPuzzle([HARD_A], 'hard', HARD_A, () => 0)).toBe(
      HARD_A,
    );
  });
});
