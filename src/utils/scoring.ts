import {
  DIFFICULTY_LABELS,
  MIN_WORD_LENGTH,
  PANGRAM_BONUS,
} from 'src/constants';
import type { Difficulty } from 'src/types';

export function isPangram(word: string, letters: string) {
  return Array.from(letters).every((letter) => word.includes(letter));
}

export function scoreWord(word: string, letters: string) {
  const basePoints = word.length - MIN_WORD_LENGTH + 1;

  return basePoints + (isPangram(word, letters) ? PANGRAM_BONUS : 0);
}

export function getDifficulty(answerCount: number): Difficulty {
  if (answerCount <= 54) {
    return 'easy';
  }

  if (answerCount <= 89) {
    return 'normal';
  }

  return 'hard';
}

export function getDifficultyLabel(answerCount: number) {
  return DIFFICULTY_LABELS[getDifficulty(answerCount)];
}
