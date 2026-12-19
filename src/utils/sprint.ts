import type { SprintStatus } from 'src/types/game';

export const SPRINT_DURATION_MS = 60 * 1000;
export const FINAL_STRETCH_MS = 15 * 1000;
export const MAX_MOMENTUM_BONUS = 5;
export const STAGE_WORD_GOAL = 5;

export function getNextMomentumBonus(chain: number) {
  return Math.min(chain, MAX_MOMENTUM_BONUS);
}

export function getStage(wordsFound: number) {
  return Math.floor(wordsFound / STAGE_WORD_GOAL) + 1;
}

export function isStageComplete(wordsInIssue: number) {
  return wordsInIssue >= STAGE_WORD_GOAL;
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

export function getSprintAnnouncement(
  status: SprintStatus,
  remainingMs: number,
  score: number,
) {
  if (status === 'finished') {
    return `Sprint complete. Final score ${String(score)}.`;
  }

  if (status === 'running') {
    if (remainingMs <= 10000) {
      return '10 seconds remaining.';
    }

    if (remainingMs <= 30000) {
      return '30 seconds remaining.';
    }
  }

  return '';
}
