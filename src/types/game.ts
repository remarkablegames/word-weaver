export type Difficulty = 'light' | 'standard' | 'deep';
export type WordSource = 'found' | 'revealed';
export type MessageTone = 'success' | 'error' | 'info';
export type GameMode = 'free' | 'sprint';
export type SprintStatus = 'idle' | 'running' | 'paused' | 'finished';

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

export interface Rank {
  name: string;
  threshold: number;
}

export interface RankProgress {
  rank: Rank;
  nextRank: Rank | null;
  pointsToNext: number;
}

export interface LedgerEntry {
  word: string;
  source: WordSource;
}

export interface SprintResult {
  score: number;
  wordsFound: number;
  longestChain: number;
  isNewBest: boolean;
}
