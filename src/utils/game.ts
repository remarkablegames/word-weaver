import type { GameStatus } from 'src/types/game';

import { MIN_WORD_LENGTH } from './scoring';

export const GAME_DURATION_MS = 30 * 1000;
export const FINAL_STRETCH_MS = 10 * 1000;
export const MAX_MOMENTUM_BONUS = 5;
export const WORD_TIME_BONUS_MS = 2 * 1000;
export const EXTRA_LETTER_TIME_BONUS_MS = 1 * 1000;
export const PANGRAM_TIME_BONUS_MS = 2 * 1000;
export const NEW_LETTERS_PENALTY_MS = 4 * 1000;

export function getNextMomentumBonus(chain: number) {
  return Math.min(chain, MAX_MOMENTUM_BONUS);
}

export function getWordTimeBonusMs(word: string, isPangram: boolean) {
  const extraLetters = Math.max(0, word.length - MIN_WORD_LENGTH);

  return (
    WORD_TIME_BONUS_MS +
    extraLetters * EXTRA_LETTER_TIME_BONUS_MS +
    (isPangram ? PANGRAM_TIME_BONUS_MS : 0)
  );
}

export function formatClock(remainingMs: number) {
  const totalSeconds = Math.ceil(Math.max(0, remainingMs) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes)}:${String(seconds).padStart(2, '0')}`;
}

export function isFinalStretch(remainingMs: number) {
  return remainingMs > 0 && remainingMs <= FINAL_STRETCH_MS;
}

export function getGameAnnouncement(
  status: GameStatus,
  remainingMs: number,
  score: number,
) {
  if (status === 'finished') {
    return `Game complete. Final score ${String(score)}.`;
  }

  if (status === 'running') {
    if (remainingMs <= 5000) {
      return '5 seconds remaining.';
    }

    if (remainingMs <= 10000) {
      return '10 seconds remaining.';
    }
  }

  return '';
}
