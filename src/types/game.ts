export type Difficulty = 'light' | 'standard' | 'deep';
export type MessageTone = 'success' | 'error' | 'info';
export type SprintStatus = 'idle' | 'running' | 'finished';

export interface Puzzle {
  id: number;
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

export interface SprintResult {
  score: number;
  wordsFound: number;
  longestChain: number;
  isNewBest: boolean;
}
