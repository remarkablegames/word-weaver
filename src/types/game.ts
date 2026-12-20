export type Difficulty = 'easy' | 'normal' | 'hard';
export type MessageTone = 'success' | 'error' | 'info';
export type GameStatus = 'idle' | 'running' | 'finished';

export interface Puzzle {
  id: number;
  difficulty: Difficulty;
  letters: string;
  answers: readonly string[];
}

export interface Message {
  id: number;
  tone: MessageTone;
  text: string;
}

export interface LedgerEntry {
  word: string;
}

export interface GameResult {
  score: number;
  wordsFound: number;
  longestChain: number;
  isNewBest: boolean;
}
