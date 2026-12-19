import { act, renderHook } from '@testing-library/react';
import { PUZZLES } from 'src/data/puzzles';
import { loadSprintBest, saveSprintBest } from 'src/services/storage';
import { pickNextStagePuzzle } from 'src/utils/puzzles';
import { getDifficultyLabel } from 'src/utils/scoring';
import { SPRINT_DURATION_MS } from 'src/utils/sprint';

import { useSprintGame } from './useSprintGame';

const FIRST_PUZZLE = PUZZLES[0];
const SECOND_PUZZLE = PUZZLES[1];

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
    vi.restoreAllMocks();
  });

  it('loads the best score and exposes an idle random issue', () => {
    saveSprintBest(7);
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { result } = renderHook(() => useSprintGame());

    expect(result.current.status).toBe('idle');
    expect(result.current.bestScore).toBe(7);
    expect(result.current.puzzle).toBe(FIRST_PUZZLE);
    expect(result.current.puzzleNumber).toBe(FIRST_PUZZLE.id);
    expect(result.current.totalWords).toBe(FIRST_PUZZLE.answers.length);
    expect(result.current.difficultyLabel).toBe(
      getDifficultyLabel(FIRST_PUZZLE.answers.length),
    );
    expect(result.current.score).toBe(0);
    expect(result.current.chain).toBe(0);
    expect(result.current.longestChain).toBe(0);
    expect(result.current.wordsFound).toBe(0);
    expect(result.current.stage).toBe(1);
    expect(result.current.stageWords).toBe(0);
    expect(result.current.remainingMs).toBe(SPRINT_DURATION_MS);
    expect(result.current.input).toBe('');
    expect(result.current.discoveries).toEqual({});
    expect(result.current.message).toBeNull();

    const initialOrder = result.current.letterOrder;
    act(() => {
      result.current.shuffle();
      result.current.end();
    });
    expect(result.current.status).toBe('idle');
    expect(result.current.letterOrder).toBe(initialOrder);
  });

  it('plays a sprint, saves a new best, and starts a random retry', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { result } = renderHook(() => useSprintGame());

    act(() => {
      result.current.start();
    });
    expect(result.current.status).toBe('running');
    expect(result.current.puzzle).toBe(FIRST_PUZZLE);
    expect(result.current.remainingMs).toBe(SPRINT_DURATION_MS);
    expect(result.current.message?.text).toBe(
      'Sprint started. 60 seconds on the clock — go!',
    );

    act(() => {
      result.current.addLetter('z');
    });
    expect(result.current.message).toMatchObject({
      tone: 'error',
      text: 'There is no Z tile in this issue.',
    });

    act(() => {
      result.current.addLetter('c');
      result.current.backspace();
    });
    expect(result.current.input).toBe('');

    act(() => {
      result.current.addLetter('c');
      result.current.clear();
    });
    expect(result.current.input).toBe('');

    const order = result.current.letterOrder;
    act(() => {
      result.current.shuffle();
    });
    expect(result.current.letterOrder).not.toBe(order);

    act(() => {
      typeWord(result.current, 'cod');
      result.current.submit();
    });
    expect(result.current.score).toBe(1);
    expect(result.current.chain).toBe(1);
    expect(result.current.longestChain).toBe(1);
    expect(result.current.discoveries).toEqual({ cod: true });
    expect(result.current.wordsFound).toBe(1);
    expect(result.current.stageWords).toBe(1);

    act(() => {
      typeWord(result.current, 'code');
      result.current.submit();
    });
    expect(result.current.score).toBe(4);
    expect(result.current.chain).toBe(2);
    expect(result.current.wordsFound).toBe(2);
    expect(result.current.stageWords).toBe(2);

    act(() => {
      result.current.end();
    });
    expect(result.current.status).toBe('finished');
    expect(result.current.isNewBest).toBe(true);
    expect(result.current.bestScore).toBe(4);
    expect(loadSprintBest()).toBe(4);

    act(() => {
      result.current.start();
    });
    expect(result.current.status).toBe('running');
    expect(result.current.puzzle).toBe(SECOND_PUZZLE);
    expect(result.current.score).toBe(0);
    expect(result.current.remainingMs).toBe(SPRINT_DURATION_MS);
    expect(result.current.bestScore).toBe(4);

    act(() => {
      typeWord(result.current, 'gor');
      result.current.submit();
      result.current.end();
    });
    expect(result.current.isNewBest).toBe(false);
    expect(result.current.bestScore).toBe(4);
    expect(loadSprintBest()).toBe(4);
  });

  it('advances to a harder issue after five words without resetting the clock', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const expectedPuzzle = pickNextStagePuzzle(PUZZLES, FIRST_PUZZLE, () => 0);
    const { result } = renderHook(() => useSprintGame());

    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(result.current.remainingMs).toBe(50000);

    for (const word of FIRST_PUZZLE.answers.slice(0, 5)) {
      act(() => {
        typeWord(result.current, word);
        result.current.submit();
      });
    }

    expect(result.current.puzzle).toBe(expectedPuzzle);
    expect(result.current.puzzle).not.toBe(FIRST_PUZZLE);
    expect(result.current.difficultyLabel).toBe('Standard');
    expect(result.current.status).toBe('running');
    expect(result.current.remainingMs).toBe(50000);
    expect(result.current.score).toBe(18);
    expect(result.current.chain).toBe(5);
    expect(result.current.wordsFound).toBe(5);
    expect(result.current.stage).toBe(2);
    expect(result.current.stageWords).toBe(0);
    expect(result.current.discoveries).toEqual({});
    expect(result.current.input).toBe('');
    expect(result.current.message?.text).toContain('Issue cleared');

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.remainingMs).toBe(49000);
  });

  it('ticks, catches up when visible, and auto-finishes at zero', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    let visibilityState: DocumentVisibilityState = 'visible';
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => visibilityState,
    });

    const { result } = renderHook(() => useSprintGame());

    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(result.current.remainingMs).toBe(58500);

    vi.setSystemTime(Date.now() + 1000);
    visibilityState = 'hidden';
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current.remainingMs).toBe(58500);

    visibilityState = 'visible';
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current.remainingMs).toBe(57500);

    act(() => {
      vi.advanceTimersByTime(57500);
    });
    expect(result.current.status).toBe('finished');
    expect(result.current.remainingMs).toBe(0);
    expect(result.current.isNewBest).toBe(false);
    expect(loadSprintBest()).toBe(0);
  });

  it('cleans up its timer on unmount', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { result, unmount } = renderHook(() => useSprintGame());

    act(() => {
      result.current.start();
    });
    unmount();

    expect(() => {
      vi.advanceTimersByTime(65000);
    }).not.toThrow();
  });
});
