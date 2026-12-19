import type { Difficulty, Puzzle } from 'src/types/game';

import { getDifficulty } from './scoring';

const DIFFICULTY_ORDER: readonly Difficulty[] = ['light', 'standard', 'deep'];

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

export function getNextDifficulty(difficulty: Difficulty): Difficulty {
  const index = DIFFICULTY_ORDER.indexOf(difficulty);
  const nextIndex = Math.min(index + 1, DIFFICULTY_ORDER.length - 1);

  return DIFFICULTY_ORDER[nextIndex];
}

export function pickNextStagePuzzle(
  puzzles: readonly Puzzle[],
  current: Puzzle,
  random: () => number = Math.random,
) {
  const nextDifficulty = getNextDifficulty(
    getDifficulty(current.answers.length),
  );
  const tier = puzzles.filter(
    (puzzle) => getDifficulty(puzzle.answers.length) === nextDifficulty,
  );
  const pool = tier.length > 0 ? tier : puzzles;

  return pickRandomPuzzle(pool, random, current.id);
}
