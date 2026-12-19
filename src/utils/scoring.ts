import type { Difficulty } from 'src/types/game';

export const MIN_WORD_LENGTH = 3;
export const PANGRAM_BONUS = 3;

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
