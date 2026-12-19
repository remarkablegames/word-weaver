const STORAGE_KEY = 'org.remarkablegames.word-weaver';

interface StoredData {
  version: number;
  sprintBest?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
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

export function loadSprintBest(): number {
  const stored = loadStored();
  if (!stored) {
    return 0;
  }

  const best = stored.sprintBest;
  if (typeof best !== 'number' || !Number.isInteger(best) || best <= 0) {
    return 0;
  }

  return best;
}

export function saveSprintBest(score: number) {
  const stored = loadStored() ?? { version: 1 };
  saveStored({ ...stored, version: 1, sprintBest: score });
}
