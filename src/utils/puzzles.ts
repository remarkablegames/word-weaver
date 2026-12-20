import type { Difficulty, Puzzle } from 'src/types';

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
  difficulty: Difficulty,
  current: Puzzle,
  random: () => number = Math.random,
  excludeIds: readonly number[] = [],
) {
  const tier = puzzles.filter(
    (puzzle) => puzzle.difficulty === difficulty && puzzle.id !== current.id,
  );
  const unused = tier.filter((puzzle) => !excludeIds.includes(puzzle.id));
  const pool =
    unused.length > 0
      ? unused
      : tier.length > 0
        ? tier
        : puzzles.filter((puzzle) => puzzle.id !== current.id);

  return pickRandomPuzzle(pool.length > 0 ? pool : puzzles, random);
}
