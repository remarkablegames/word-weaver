import { PUZZLES } from 'src/data/puzzles';

import {
  loadProgress,
  loadSprintBests,
  saveProgress,
  saveSprintBests,
} from './storage';

const STORAGE_KEY = 'org.remarkablegames.word-weaver';
const FIRST_PUZZLE = PUZZLES[0];
const VALID_WORD = FIRST_PUZZLE.answers[0];

function readStored(): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? '{}',
    );
    return typeof value === 'object' && value !== null
      ? (value as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function writeProgress(value: unknown) {
  const existing = readStored();
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ ...existing, version: 1, progress: value }),
  );
}

function writeBests(value: unknown) {
  const existing = readStored();
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ ...existing, version: 1, sprintBests: value }),
  );
}

describe('storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('loadProgress', () => {
    it('returns null when nothing is stored', () => {
      expect(loadProgress()).toBeNull();
    });

    it('returns null when storage access throws', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('blocked');
      });

      expect(loadProgress()).toBeNull();
    });

    it('returns null for malformed or non-object payloads', () => {
      window.localStorage.setItem(STORAGE_KEY, '{');
      expect(loadProgress()).toBeNull();

      writeProgress('text');
      expect(loadProgress()).toBeNull();

      writeProgress(null);
      expect(loadProgress()).toBeNull();

      writeProgress([]);
      expect(loadProgress()).toBeNull();
    });

    it('returns null for an unsupported version', () => {
      writeProgress({ version: 2 });
      expect(loadProgress()).toBeNull();
    });

    it('returns null when the stored payload has an unsupported version', () => {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 2 }));
      expect(loadProgress()).toBeNull();
    });

    it('returns null for invalid puzzle indexes', () => {
      const base = {
        version: 1,
        discoveries: {},
        revealsUsed: 0,
      };

      writeProgress({ ...base, puzzleIndex: '0' });
      expect(loadProgress()).toBeNull();

      writeProgress({ ...base, puzzleIndex: 1.5 });
      expect(loadProgress()).toBeNull();

      writeProgress({ ...base, puzzleIndex: -1 });
      expect(loadProgress()).toBeNull();

      writeProgress({ ...base, puzzleIndex: PUZZLES.length });
      expect(loadProgress()).toBeNull();
    });

    it('returns null for invalid discoveries or reveal counts', () => {
      const base = {
        version: 1,
        puzzleIndex: 0,
        discoveries: {},
      };

      writeProgress({ ...base, revealsUsed: 0, discoveries: [] });
      expect(loadProgress()).toBeNull();

      writeProgress({ ...base, revealsUsed: '0' });
      expect(loadProgress()).toBeNull();

      writeProgress({ ...base, revealsUsed: 1.5 });
      expect(loadProgress()).toBeNull();

      writeProgress({ ...base, revealsUsed: -1 });
      expect(loadProgress()).toBeNull();
    });

    it('returns null when any discovery is unknown or has an invalid source', () => {
      const base = {
        version: 1,
        puzzleIndex: 0,
        revealsUsed: 0,
      };

      writeProgress({
        ...base,
        discoveries: { notaword: 'found' },
      });
      expect(loadProgress()).toBeNull();

      writeProgress({
        ...base,
        discoveries: { [VALID_WORD]: 'guessed' },
      });
      expect(loadProgress()).toBeNull();
    });

    it('round-trips valid progress', () => {
      saveProgress({
        puzzleIndex: 0,
        discoveries: { [VALID_WORD]: 'found' },
        revealsUsed: 2,
      });

      expect(loadProgress()).toEqual({
        puzzleIndex: 0,
        discoveries: { [VALID_WORD]: 'found' },
        revealsUsed: 2,
      });
    });

    it('accepts both found and revealed sources', () => {
      const [first, second] = FIRST_PUZZLE.answers;

      writeProgress({
        version: 1,
        puzzleIndex: 0,
        discoveries: { [first]: 'found', [second]: 'revealed' },
        revealsUsed: 1,
      });

      expect(loadProgress()).toEqual({
        puzzleIndex: 0,
        discoveries: { [first]: 'found', [second]: 'revealed' },
        revealsUsed: 1,
      });
    });

    it('ignores storage write failures', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('full');
      });

      expect(() => {
        saveProgress({ puzzleIndex: 0, discoveries: {}, revealsUsed: 0 });
      }).not.toThrow();
    });
  });

  describe('sprint bests', () => {
    it('returns an empty map when nothing is stored', () => {
      expect(loadSprintBests()).toEqual({});
    });

    it('returns an empty map when storage access throws', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('blocked');
      });

      expect(loadSprintBests()).toEqual({});
    });

    it('returns an empty map for malformed or invalid payloads', () => {
      window.localStorage.setItem(STORAGE_KEY, '{');
      expect(loadSprintBests()).toEqual({});

      writeBests([]);
      expect(loadSprintBests()).toEqual({});

      writeBests({ version: 2, bests: {} });
      expect(loadSprintBests()).toEqual({});

      writeBests({ version: 1, bests: [] });
      expect(loadSprintBests()).toEqual({});
    });

    it('returns an empty map when the stored payload has an unsupported version', () => {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 2 }));
      expect(loadSprintBests()).toEqual({});
    });

    it('rejects invalid entries and returns an empty map', () => {
      const id = String(FIRST_PUZZLE.id);

      writeBests({ version: 1, bests: { 999: 5 } });
      expect(loadSprintBests()).toEqual({});

      writeBests({ version: 1, bests: { [id]: '5' } });
      expect(loadSprintBests()).toEqual({});

      writeBests({ version: 1, bests: { [id]: 1.5 } });
      expect(loadSprintBests()).toEqual({});

      writeBests({ version: 1, bests: { [id]: 0 } });
      expect(loadSprintBests()).toEqual({});
    });

    it('round-trips valid bests', () => {
      const bests = {
        [String(PUZZLES[0].id)]: 12,
        [String(PUZZLES[1].id)]: 4,
      };

      saveSprintBests(bests);
      expect(loadSprintBests()).toEqual(bests);
    });

    it('ignores storage write failures', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('full');
      });

      expect(() => {
        saveSprintBests({ 1: 5 });
      }).not.toThrow();
    });
  });
});
