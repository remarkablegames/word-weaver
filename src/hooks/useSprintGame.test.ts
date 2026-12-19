import { act, renderHook } from '@testing-library/react';
import { PUZZLES } from 'src/data/puzzles';
import { loadSprintBests, saveSprintBests } from 'src/services/storage';
import { SPRINT_DURATION_MS } from 'src/utils/sprint';

import { useSprintGame } from './useSprintGame';

const FIRST_PUZZLE = PUZZLES[0];
const SHORT_WORD = FIRST_PUZZLE.answers.find((word) => word.length === 3);

function getShortWord() {
  if (SHORT_WORD === undefined) {
    throw new Error('Expected a three-letter answer');
  }

  return SHORT_WORD;
}

function typeWord(game: ReturnType<typeof useSprintGame>, word: string) {
  for (const letter of word) {
    game.addLetter(letter);
  }
}

describe('useSprintGame', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('loads stored bests and exposes idle state', () => {
    saveSprintBests({ [String(FIRST_PUZZLE.id)]: 7 });
    const { result } = renderHook(() => useSprintGame(FIRST_PUZZLE));

    expect(result.current.status).toBe('idle');
    expect(result.current.bestScore).toBe(7);
    expect(result.current.bestBefore).toBe(0);
    expect(result.current.score).toBe(0);
    expect(result.current.chain).toBe(0);
    expect(result.current.longestChain).toBe(0);
    expect(result.current.remainingMs).toBe(SPRINT_DURATION_MS);
    expect(result.current.input).toBe('');
    expect(result.current.discoveries).toEqual({});
    expect(result.current.message).toBeNull();

    const initialOrder = result.current.letterOrder;
    act(() => {
      result.current.pause();
      result.current.shuffle();
    });
    expect(result.current.status).toBe('idle');
    expect(result.current.letterOrder).toBe(initialOrder);
  });

  it('handles gameplay actions and records a new best', () => {
    const word = getShortWord();
    const { result } = renderHook(() => useSprintGame(FIRST_PUZZLE));

    act(() => {
      result.current.start();
    });
    expect(result.current.status).toBe('running');
    expect(result.current.remainingMs).toBe(SPRINT_DURATION_MS);

    act(() => {
      result.current.addLetter('z');
    });
    expect(result.current.message).toMatchObject({
      tone: 'error',
      text: 'There is no Z tile in this issue.',
    });

    act(() => {
      result.current.addLetter(word[0]);
      result.current.backspace();
    });
    expect(result.current.input).toBe('');

    act(() => {
      result.current.addLetter(word[0]);
      result.current.clear();
    });
    expect(result.current.input).toBe('');

    const order = result.current.letterOrder;
    act(() => {
      result.current.shuffle();
    });
    expect(result.current.letterOrder).not.toBe(order);

    act(() => {
      typeWord(result.current, word);
      result.current.submit();
    });
    expect(result.current.score).toBe(1);
    expect(result.current.chain).toBe(1);
    expect(result.current.longestChain).toBe(1);
    expect(result.current.discoveries).toEqual({ [word]: 'found' });

    act(() => {
      result.current.end();
    });
    expect(result.current.status).toBe('finished');
    expect(result.current.isNewBest).toBe(true);
    expect(result.current.bestScore).toBe(1);
    expect(loadSprintBests()).toEqual({ [String(FIRST_PUZZLE.id)]: 1 });

    act(() => {
      result.current.start();
    });
    expect(result.current.status).toBe('running');
    expect(result.current.score).toBe(0);
    expect(result.current.remainingMs).toBe(SPRINT_DURATION_MS);
    expect(result.current.bestBefore).toBe(1);

    act(() => {
      typeWord(result.current, word);
      result.current.submit();
      result.current.end();
    });
    expect(result.current.isNewBest).toBe(false);
    expect(result.current.bestScore).toBe(1);
    expect(loadSprintBests()).toEqual({ [String(FIRST_PUZZLE.id)]: 1 });
  });

  it('ticks, pauses, resumes, and discards', () => {
    const { result } = renderHook(() => useSprintGame(FIRST_PUZZLE));

    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(result.current.remainingMs).toBe(118500);

    act(() => {
      result.current.pause();
    });
    expect(result.current.status).toBe('paused');
    expect(result.current.remainingMs).toBe(118500);

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.status).toBe('paused');
    expect(result.current.remainingMs).toBe(118500);

    act(() => {
      result.current.resume();
    });
    expect(result.current.status).toBe('running');

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.remainingMs).toBe(117500);

    act(() => {
      result.current.discard();
    });
    expect(result.current.status).toBe('idle');
    expect(result.current.remainingMs).toBe(SPRINT_DURATION_MS);
    expect(result.current.score).toBe(0);
  });

  it('auto-finishes when the clock reaches zero', () => {
    const { result } = renderHook(() => useSprintGame(FIRST_PUZZLE));

    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(119900);
    });
    expect(result.current.status).toBe('running');
    expect(result.current.remainingMs).toBe(100);

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current.status).toBe('finished');
    expect(result.current.remainingMs).toBe(0);
    expect(result.current.isNewBest).toBe(false);
    expect(loadSprintBests()).toEqual({});
  });

  it('finishes if paused exactly at the deadline', () => {
    const { result } = renderHook(() => useSprintGame(FIRST_PUZZLE));

    act(() => {
      result.current.start();
    });
    vi.setSystemTime(Date.now() + SPRINT_DURATION_MS);
    act(() => {
      result.current.pause();
    });

    expect(result.current.status).toBe('finished');
    expect(result.current.remainingMs).toBe(0);
  });

  it('auto-pauses when the tab is hidden and finishes if time is up', () => {
    let visibilityState: DocumentVisibilityState = 'visible';
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => visibilityState,
    });

    const { result } = renderHook(() => useSprintGame(FIRST_PUZZLE));

    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.remainingMs).toBe(118000);

    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current.status).toBe('running');

    visibilityState = 'hidden';
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current.status).toBe('paused');
    expect(result.current.remainingMs).toBe(118000);

    act(() => {
      result.current.resume();
    });
    expect(result.current.status).toBe('running');

    vi.setSystemTime(Date.now() + 200000);
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current.status).toBe('finished');
    expect(result.current.remainingMs).toBe(0);
  });

  it('cleans up its timer on unmount', () => {
    const { result, unmount } = renderHook(() => useSprintGame(FIRST_PUZZLE));

    act(() => {
      result.current.start();
    });
    unmount();

    expect(() => {
      vi.advanceTimersByTime(130000);
    }).not.toThrow();
  });
});
