import { MIN_WORD_LENGTH } from 'src/constants';
import {
  back,
  cancel,
  close,
  configure,
  deselect,
  error,
  hover,
  open,
  reaction,
  remove,
  success,
  type,
} from 'websfx';

configure({ volume: 0.6 });

export function playHoverSound() {
  hover({ volume: 0.35 });
}

export function playStartSound() {
  open({ pitch: 1.1, volume: 0.8 });
}

export function playLetterSound(letterCount: number) {
  type({
    pitch: (100 + Math.min(letterCount, 6) * 3) / 100,
    volume: 0.65,
  });
}

export function playErrorSound() {
  error({ volume: 0.4 });
}

export function playBackspaceSound() {
  remove({ volume: 0.55 });
}

export function playClearSound() {
  deselect({ volume: 0.55 });
}

export function playShuffleSound() {
  reaction({ pitch: 0.9, volume: 0.45 });
}

export function playNewLettersSound() {
  back({ volume: 0.7 });
}

export function playWordSound(wordLength: number, isPangram: boolean) {
  success({
    pitch:
      (100 +
        Math.min(wordLength - MIN_WORD_LENGTH, 4) * 4 +
        (isPangram ? 12 : 0)) /
      100,
    volume: 0.7,
  });
}

export function playDuplicateSound() {
  cancel({ volume: 0.55 });
}

export function playFinishSound(isNewBest: boolean) {
  if (isNewBest) {
    success({ pitch: 1.3, volume: 0.8 });
    return;
  }

  close({ volume: 0.65 });
}
