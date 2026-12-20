import {
  DIFFICULTY_RAMP_MS,
  EXTRA_LETTER_TIME_BONUS_MS,
  FINAL_STRETCH_MS,
  MAX_MOMENTUM_BONUS,
  MIN_WORD_LENGTH,
  PANGRAM_TIME_BONUS_MS,
  WORD_TIME_BONUS_MS,
} from 'src/constants';
import type { Difficulty, GameStatus } from 'src/types';

export function getNextMomentumBonus(chain: number) {
  return Math.min(chain, MAX_MOMENTUM_BONUS);
}

export function getDifficultyForElapsedMs(elapsedMs: number): Difficulty {
  if (elapsedMs < DIFFICULTY_RAMP_MS) {
    return 'easy';
  }

  if (elapsedMs < DIFFICULTY_RAMP_MS * 2) {
    return 'normal';
  }

  return 'hard';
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
    if (remainingMs <= FINAL_STRETCH_MS / 2) {
      return '5 seconds remaining.';
    }

    if (remainingMs <= FINAL_STRETCH_MS) {
      return '10 seconds remaining.';
    }
  }

  return '';
}
