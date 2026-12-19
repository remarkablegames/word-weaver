import { PUZZLES } from 'src/data/puzzles';
import type { WordSource } from 'src/types/game';

export interface SavedProgress {
  puzzleIndex: number;
  discoveries: Record<string, WordSource>;
  revealsUsed: number;
}

export type SprintBests = Record<string, number>;

const STORAGE_KEY = 'org.remarkablegames.word-weaver';

interface StoredData {
  version: number;
  progress?: SavedProgress;
  sprintBests?: SprintBests;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isWordSource(value: unknown): value is WordSource {
  return value === 'found' || value === 'revealed';
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function loadStored(): StoredData | null {
  let stored: string | null;

  try {
    stored = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }

  if (stored === null) {
    return null;
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(stored) as unknown;
  } catch {
    return null;
  }

  if (!isRecord(parsed) || parsed.version !== 1) {
    return null;
  }

  return parsed as unknown as StoredData;
}

function saveStored(data: StoredData) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    return;
  }
}

export function loadProgress(): SavedProgress | null {
  const stored = loadStored();
  if (!stored) {
    return null;
  }

  const progress = stored.progress;
  if (!isRecord(progress)) {
    return null;
  }

  const { discoveries, puzzleIndex, revealsUsed } = progress;

  if (
    typeof puzzleIndex !== 'number' ||
    !Number.isInteger(puzzleIndex) ||
    puzzleIndex < 0 ||
    puzzleIndex >= PUZZLES.length
  ) {
    return null;
  }

  if (!isRecord(discoveries) || !isNonNegativeInteger(revealsUsed)) {
    return null;
  }

  const puzzle = PUZZLES[puzzleIndex];
  const validDiscoveries: Record<string, WordSource> = {};

  for (const [word, source] of Object.entries(discoveries)) {
    if (!puzzle.answers.includes(word) || !isWordSource(source)) {
      return null;
    }

    validDiscoveries[word] = source;
  }

  return {
    puzzleIndex,
    discoveries: validDiscoveries,
    revealsUsed,
  };
}

export function saveProgress(progress: SavedProgress) {
  const stored = loadStored() ?? { version: 1 };
  saveStored({ ...stored, version: 1, progress });
}

export function loadSprintBests(): SprintBests {
  const stored = loadStored();
  if (!stored) {
    return {};
  }

  const bests = stored.sprintBests;
  if (!isRecord(bests)) {
    return {};
  }

  const result: SprintBests = {};

  for (const [puzzleId, score] of Object.entries(bests)) {
    const puzzle = PUZZLES.find(
      (candidate) => String(candidate.id) === puzzleId,
    );

    if (
      puzzle === undefined ||
      typeof score !== 'number' ||
      !Number.isInteger(score) ||
      score <= 0
    ) {
      return {};
    }

    result[puzzleId] = score;
  }

  return result;
}

export function saveSprintBests(bests: SprintBests) {
  const stored = loadStored() ?? { version: 1 };
  saveStored({ ...stored, version: 1, sprintBests: bests });
}
