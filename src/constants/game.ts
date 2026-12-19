import type { Difficulty } from 'src/types/game';

export const GAME_DURATION_MS = 30 * 1000;
export const FINAL_STRETCH_MS = 10 * 1000;
export const MAX_MOMENTUM_BONUS = 5;
export const WORD_TIME_BONUS_MS = 2 * 1000;
export const EXTRA_LETTER_TIME_BONUS_MS = 1 * 1000;
export const PANGRAM_TIME_BONUS_MS = 2 * 1000;
export const NEW_LETTERS_PENALTY_MS = 4 * 1000;

export const MIN_WORD_LENGTH = 3;
export const PANGRAM_BONUS = 3;

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  light: 'Light',
  standard: 'Standard',
  deep: 'Deep',
};
