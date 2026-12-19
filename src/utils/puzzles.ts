import type { Puzzle } from 'src/types/game';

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
) {
  const difficulty = getDifficulty(current.answers.length);
  const tier = puzzles.filter(
    (puzzle) => getDifficulty(puzzle.answers.length) === difficulty,
  );
  const pool = tier.length > 0 ? tier : puzzles;

  return pickRandomPuzzle(pool, random, current.id);
}
