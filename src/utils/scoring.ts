import type {
  Difficulty,
  Puzzle,
  Rank,
  RankProgress,
  WordSource,
} from 'src/types/game';

export const MIN_WORD_LENGTH = 3;
export const PANGRAM_BONUS = 3;

export const RANKS: readonly Rank[] = [
  { name: 'First Draft', threshold: 0 },
  { name: 'Byline', threshold: 0.1 },
  { name: 'Columnist', threshold: 0.25 },
  { name: 'Section Editor', threshold: 0.45 },
  { name: 'Managing Editor', threshold: 0.65 },
  { name: 'Editor-in-Chief', threshold: 0.85 },
];

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  light: 'Light',
  standard: 'Standard',
  deep: 'Deep',
};

export function isPangram(word: string, letters: string) {
  return Array.from(letters).every((letter) => word.includes(letter));
}

export function scoreWord(word: string, letters: string) {
  const basePoints = word.length - MIN_WORD_LENGTH + 1;

  return basePoints + (isPangram(word, letters) ? PANGRAM_BONUS : 0);
}

export function getMaxScore(puzzle: Puzzle) {
  return puzzle.answers.reduce(
    (total, word) => total + scoreWord(word, puzzle.letters),
    0,
  );
}

export function getScore(
  puzzle: Puzzle,
  discoveries: Partial<Record<string, WordSource>>,
) {
  return puzzle.answers.reduce((total, word) => {
    if (discoveries[word] === 'found') {
      return total + scoreWord(word, puzzle.letters);
    }

    return total;
  }, 0);
}

export function getRankProgress(score: number, maxScore: number): RankProgress {
  let rank = RANKS[0];
  let nextRank: Rank | null = null;

  for (const candidate of RANKS) {
    if (score >= Math.ceil(maxScore * candidate.threshold)) {
      rank = candidate;
    } else {
      nextRank = candidate;
      break;
    }
  }

  return {
    rank,
    nextRank,
    pointsToNext:
      nextRank === null ? 0 : Math.ceil(maxScore * nextRank.threshold) - score,
  };
}

export function getDifficulty(answerCount: number): Difficulty {
  if (answerCount <= 54) {
    return 'light';
  }

  if (answerCount <= 89) {
    return 'standard';
  }

  return 'deep';
}

export function getDifficultyLabel(answerCount: number) {
  return DIFFICULTY_LABELS[getDifficulty(answerCount)];
}
