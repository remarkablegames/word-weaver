import type { Difficulty } from 'src/types';

export const GAME_DURATION_MS = 30_000;
export const DIFFICULTY_RAMP_MS = 30_000;
export const FINAL_STRETCH_MS = 10_000;
export const MAX_MOMENTUM_BONUS = 5;
export const WORD_TIME_BONUS_MS = 2_000;
export const EXTRA_LETTER_TIME_BONUS_MS = 1000;
export const PANGRAM_TIME_BONUS_MS = 2_000;
export const NEW_LETTERS_PENALTY_MS = 4_000;

export const MIN_WORD_LENGTH = 3;
export const PANGRAM_BONUS = 3;

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};
