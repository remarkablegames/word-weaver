import type { LedgerEntry, Puzzle, WordSource } from 'src/types/game';

import { isPangram, MIN_WORD_LENGTH, scoreWord } from './scoring';

export type AddLetterResult =
  | { ok: true; input: string }
  | { ok: false; reason: 'unknown-letter' | 'already-used' };

export type GuessClassification =
  | { status: 'too-short' }
  | { status: 'invalid' }
  | {
      status: 'valid';
      word: string;
      points: number;
      isPangram: boolean;
    };

export function addLetterToInput(
  input: string,
  letter: string,
  puzzle: Puzzle,
) {
  if (!puzzle.letters.includes(letter)) {
    return { ok: false, reason: 'unknown-letter' } satisfies AddLetterResult;
  }

  if (input.includes(letter)) {
    return { ok: false, reason: 'already-used' } satisfies AddLetterResult;
  }

  return { ok: true, input: input + letter } satisfies AddLetterResult;
}

export function classifyGuess(
  input: string,
  puzzle: Puzzle,
): GuessClassification {
  if (input.length < MIN_WORD_LENGTH) {
    return { status: 'too-short' };
  }

  if (!puzzle.answers.includes(input)) {
    return { status: 'invalid' };
  }

  return {
    status: 'valid',
    word: input,
    points: scoreWord(input, puzzle.letters),
    isPangram: isPangram(input, puzzle.letters),
  };
}

export function getHintWord(
  puzzle: Puzzle,
  discoveries: Partial<Record<string, WordSource>>,
) {
  let hint: string | null = null;

  for (const word of puzzle.answers) {
    if (discoveries[word] === undefined) {
      if (hint === null || word.length > hint.length) {
        hint = word;
      }
    }
  }

  return hint;
}

export function getLedgerEntries(
  puzzle: Puzzle,
  discoveries: Partial<Record<string, WordSource>>,
): LedgerEntry[] {
  const entries: LedgerEntry[] = [];

  for (const word of puzzle.answers) {
    const source = discoveries[word];

    if (source !== undefined) {
      entries.push({ word, source });
    }
  }

  return entries;
}

export function getRevealedCount(
  discoveries: Partial<Record<string, WordSource>>,
) {
  return Object.values(discoveries).filter((source) => source === 'revealed')
    .length;
}

export function getDiscoveredCount(
  discoveries: Partial<Record<string, WordSource>>,
) {
  return Object.keys(discoveries).length;
}

export function isPuzzleComplete(
  puzzle: Puzzle,
  discoveries: Partial<Record<string, WordSource>>,
) {
  return puzzle.answers.every((word) => discoveries[word] !== undefined);
}

export function shuffleLetters(letters: string, random = Math.random) {
  const result = Array.from(letters);

  if (result.length < 2) {
    return letters;
  }

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    const current = result[index];
    result[index] = result[swapIndex];
    result[swapIndex] = current;
  }

  if (result.join('') === letters) {
    const first = result[0];
    result[0] = result[1];
    result[1] = first;
  }

  return result.join('');
}

export function createSeededRandom(seed: number) {
  let state = seed >>> 0;

  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function getInitialLetterOrder(puzzle: Puzzle) {
  return shuffleLetters(
    puzzle.letters,
    createSeededRandom(puzzle.id * 2654435761),
  );
}
