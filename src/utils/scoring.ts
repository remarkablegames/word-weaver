import { MIN_WORD_LENGTH, PANGRAM_BONUS } from 'src/constants';

export function isPangram(word: string, letters: string) {
  return Array.from(letters).every((letter) => word.includes(letter));
}

export function scoreWord(word: string, letters: string) {
  const basePoints = word.length - MIN_WORD_LENGTH + 1;

  return basePoints + (isPangram(word, letters) ? PANGRAM_BONUS : 0);
}
