import { loadGameBest, saveGameBest } from './storage';

const STORAGE_KEY = 'org.remarkablegames.word-weaver';

function writeStored(value: unknown) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
}

function readStored(): Record<string, unknown> {
  const parsed: unknown = JSON.parse(
    window.localStorage.getItem(STORAGE_KEY) ?? '{}',
  );

  return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
    ? (parsed as Record<string, unknown>)
    : {};
}

describe('storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns zero when nothing is stored', () => {
    expect(loadGameBest()).toBe(0);
  });

  it('returns zero when storage access throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    expect(loadGameBest()).toBe(0);
  });

  it('returns zero for malformed or unsupported payloads', () => {
    window.localStorage.setItem(STORAGE_KEY, '{');
    expect(loadGameBest()).toBe(0);

    writeStored(null);
    expect(loadGameBest()).toBe(0);

    writeStored([]);
    expect(loadGameBest()).toBe(0);

    writeStored({ version: 2, gameBest: 10 });
    expect(loadGameBest()).toBe(0);

    writeStored({ version: 1 });
    expect(loadGameBest()).toBe(0);
  });

  it('rejects non-positive and non-integer best scores', () => {
    writeStored({ version: 1, gameBest: '5' });
    expect(loadGameBest()).toBe(0);

    writeStored({ version: 1, gameBest: 1.5 });
    expect(loadGameBest()).toBe(0);

    writeStored({ version: 1, gameBest: 0 });
    expect(loadGameBest()).toBe(0);

    writeStored({ version: 1, gameBest: -3 });
    expect(loadGameBest()).toBe(0);
  });

  it('loads a valid personal best', () => {
    writeStored({ version: 1, gameBest: 14 });

    expect(loadGameBest()).toBe(14);
  });

  it('saves a personal best and preserves unrelated stored data', () => {
    saveGameBest(9);
    expect(loadGameBest()).toBe(9);
    expect(readStored()).toEqual({ version: 1, gameBest: 9 });

    writeStored({ version: 1, gameBest: 9, legacy: 'keep' });
    saveGameBest(12);
    expect(readStored()).toEqual({
      version: 1,
      gameBest: 12,
      legacy: 'keep',
    });
  });

  it('ignores storage write failures', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });

    expect(() => {
      saveGameBest(5);
    }).not.toThrow();
  });
});
