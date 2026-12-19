import type { Puzzle } from 'src/types';

import { getDifficulty } from './scoring';

export function pickRandomPuzzle(
  puzzles: readonly Puzzle[],
  random: () => number = Math.random,
  excludeId?: number,
) {
  const candidates =
    excludeId === undefined
      ? puzzles
      : puzzles.filter((puzzle) => puzzle.id !== excludeId);
  const pool = candidates.length > 0 ? candidates : puzzles;

  return pool[Math.floor(random() * pool.length)];
}

export function pickNewLettersPuzzle(
  puzzles: readonly Puzzle[],
  current: Puzzle,
  random: () => number = Math.random,
  excludeIds: readonly number[] = [],
) {
  const difficulty = getDifficulty(current.answers.length);
  const tier = puzzles.filter(
    (puzzle) => getDifficulty(puzzle.answers.length) === difficulty,
  );
  const withoutCurrent = tier.filter((puzzle) => puzzle.id !== current.id);
  const unused = withoutCurrent.filter(
    (puzzle) => !excludeIds.includes(puzzle.id),
  );
  const pool = unused.length > 0 ? unused : withoutCurrent;
  const fallbackPool =
    pool.length > 0 ? pool : tier.length > 0 ? tier : puzzles;

  return pickRandomPuzzle(fallbackPool, random);
}
