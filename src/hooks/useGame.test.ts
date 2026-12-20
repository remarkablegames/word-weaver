import { act, renderHook } from '@testing-library/react';
import { DIFFICULTY_LABELS, GAME_DURATION_MS } from 'src/constants';
import { PUZZLES } from 'src/data/puzzles';
import {
  playBackspaceSound,
  playClearSound,
  playDuplicateSound,
  playErrorSound,
  playFinishSound,
  playLetterSound,
  playNewLettersSound,
  playShuffleSound,
  playStartSound,
  playWordSound,
} from 'src/services/sound';
import { loadGameBest, saveGameBest } from 'src/services/storage';
import type { Puzzle } from 'src/types';
import { pickNewLettersPuzzle } from 'src/utils/puzzles';

import { useGame } from './useGame';

vi.mock('src/services/sound', () => ({
  playBackspaceSound: vi.fn(),
  playClearSound: vi.fn(),
  playDuplicateSound: vi.fn(),
  playErrorSound: vi.fn(),
  playFinishSound: vi.fn(),
  playLetterSound: vi.fn(),
  playNewLettersSound: vi.fn(),
  playShuffleSound: vi.fn(),
  playStartSound: vi.fn(),
  playWordSound: vi.fn(),
}));

const FIRST_PUZZLE = PUZZLES[0];
const SECOND_PUZZLE = PUZZLES[1];
const FIRST_LETTER = FIRST_PUZZLE.letters[0];

function typeWord(game: ReturnType<typeof useGame>, word: string) {
  for (const letter of word) {
    game.addLetter(letter);
  }
}

function getAnswer(puzzle: Puzzle, length: number) {
  const answer = puzzle.answers.find((word) => word.length === length);

  if (answer === undefined) {
    throw new Error(`No ${String(length)}-letter answer`);
  }

  return answer;
}

const THREE_LETTER_WORD = getAnswer(FIRST_PUZZLE, 3);
const FOUR_LETTER_WORD = getAnswer(FIRST_PUZZLE, 4);
const SECOND_ROUND_WORD = getAnswer(SECOND_PUZZLE, 3);

describe('useGame', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('loads the best score and exposes an idle random puzzle', () => {
    saveGameBest(7);
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { result } = renderHook(() => useGame());

    expect(result.current.status).toBe('idle');
    expect(result.current.bestScore).toBe(7);
    expect(result.current.puzzle).toBe(FIRST_PUZZLE);
    expect(result.current.puzzleNumber).toBe(FIRST_PUZZLE.id);
    expect(result.current.totalWords).toBe(FIRST_PUZZLE.answers.length);
    expect(result.current.difficultyLabel).toBe(
      DIFFICULTY_LABELS[FIRST_PUZZLE.difficulty],
    );
    expect(result.current.score).toBe(0);
    expect(result.current.chain).toBe(0);
    expect(result.current.longestChain).toBe(0);
    expect(result.current.wordsFound).toBe(0);
    expect(result.current.timeAdjustmentMs).toBe(0);
    expect(result.current.remainingMs).toBe(GAME_DURATION_MS);
    expect(result.current.input).toBe('');
    expect(result.current.discoveries).toEqual({});
    expect(result.current.message).toBeNull();

    const initialOrder = result.current.letterOrder;
    act(() => {
      result.current.shuffle();
      result.current.newLetters();
      result.current.end();
    });
    expect(result.current.status).toBe('idle');
    expect(result.current.puzzle).toBe(FIRST_PUZZLE);
    expect(result.current.letterOrder).toBe(initialOrder);
  });

  it('plays a game, saves a new best, and starts a random retry', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { result } = renderHook(() => useGame());

    act(() => {
      result.current.start();
    });
    expect(result.current.status).toBe('running');
    expect(result.current.puzzle).toBe(FIRST_PUZZLE);
    expect(result.current.remainingMs).toBe(GAME_DURATION_MS);
    expect(result.current.message?.text).toBe(
      'Game started. 30 seconds on the clock!',
    );

    act(() => {
      result.current.addLetter('z');
    });
    expect(result.current.message).toMatchObject({
      tone: 'error',
      text: 'There is no Z tile in this puzzle.',
    });

    act(() => {
      result.current.addLetter(FIRST_LETTER);
      result.current.backspace();
    });
    expect(result.current.input).toBe('');

    act(() => {
      result.current.addLetter(FIRST_LETTER);
      result.current.clear();
    });
    expect(result.current.input).toBe('');

    const order = result.current.letterOrder;
    act(() => {
      result.current.shuffle();
    });
    expect(result.current.letterOrder).not.toBe(order);

    act(() => {
      typeWord(result.current, THREE_LETTER_WORD);
      result.current.submit();
    });
    expect(result.current.score).toBe(1);
    expect(result.current.chain).toBe(1);
    expect(result.current.longestChain).toBe(1);
    expect(result.current.discoveries).toEqual({ [THREE_LETTER_WORD]: true });
    expect(result.current.wordsFound).toBe(1);
    expect(result.current.timeAdjustmentMs).toBe(3000);
    expect(result.current.remainingMs).toBe(33000);

    act(() => {
      typeWord(result.current, FOUR_LETTER_WORD);
      result.current.submit();
    });
    expect(result.current.score).toBe(4);
    expect(result.current.chain).toBe(2);
    expect(result.current.wordsFound).toBe(2);
    expect(result.current.timeAdjustmentMs).toBe(7000);
    expect(result.current.remainingMs).toBe(37000);

    act(() => {
      result.current.end();
    });
    expect(result.current.status).toBe('finished');
    expect(result.current.isNewBest).toBe(true);
    expect(result.current.bestScore).toBe(4);
    expect(loadGameBest()).toBe(4);

    act(() => {
      result.current.start();
    });
    expect(result.current.status).toBe('running');
    expect(result.current.puzzle).toBe(SECOND_PUZZLE);
    expect(result.current.score).toBe(0);
    expect(result.current.timeAdjustmentMs).toBe(0);
    expect(result.current.remainingMs).toBe(GAME_DURATION_MS);
    expect(result.current.bestScore).toBe(4);

    act(() => {
      typeWord(result.current, SECOND_ROUND_WORD);
      result.current.submit();
      result.current.end();
    });
    expect(result.current.isNewBest).toBe(false);
    expect(result.current.bestScore).toBe(4);
    expect(loadGameBest()).toBe(4);
  });

  it('adds word time to the running clock', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { result } = renderHook(() => useGame());

    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(result.current.remainingMs).toBe(20000);

    act(() => {
      typeWord(result.current, THREE_LETTER_WORD);
      result.current.submit();
    });
    expect(result.current.remainingMs).toBe(23000);

    act(() => {
      typeWord(result.current, FOUR_LETTER_WORD);
      result.current.submit();
    });
    expect(result.current.remainingMs).toBe(27000);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.remainingMs).toBe(26000);
  });

  it('swaps to a same-tier puzzle for a time penalty and keeps progress', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const expectedPuzzle = pickNewLettersPuzzle(
      PUZZLES,
      'easy',
      FIRST_PUZZLE,
      () => 0,
    );
    const { result } = renderHook(() => useGame());

    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(result.current.remainingMs).toBe(20000);

    act(() => {
      typeWord(result.current, THREE_LETTER_WORD);
      result.current.submit();
    });
    expect(result.current.remainingMs).toBe(23000);

    act(() => {
      result.current.newLetters();
    });

    expect(result.current.puzzle).toBe(expectedPuzzle);
    expect(result.current.puzzle).not.toBe(FIRST_PUZZLE);
    expect(result.current.difficultyLabel).toBe(
      DIFFICULTY_LABELS[expectedPuzzle.difficulty],
    );
    expect(result.current.status).toBe('running');
    expect(result.current.remainingMs).toBe(20000);
    expect(result.current.score).toBe(1);
    expect(result.current.chain).toBe(1);
    expect(result.current.longestChain).toBe(1);
    expect(result.current.wordsFound).toBe(1);
    expect(result.current.timeAdjustmentMs).toBe(0);
    expect(result.current.discoveries).toEqual({});
    expect(result.current.input).toBe('');
    expect(result.current.message?.text).toBe('Fresh letters — −3s.');

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.remainingMs).toBe(19000);
  });

  it('does not reuse any puzzle already seen in the round', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { result } = renderHook(() => useGame());

    act(() => {
      result.current.start();
    });

    const puzzleIds = [result.current.puzzle.id];

    for (let index = 0; index < 5; index += 1) {
      act(() => {
        result.current.newLetters();
      });
      puzzleIds.push(result.current.puzzle.id);
    }

    expect(new Set(puzzleIds).size).toBe(puzzleIds.length);
    expect(result.current.remainingMs).toBe(15000);
  });

  it('ramps from easy to normal to hard based on elapsed play time', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { result } = renderHook(() => useGame());
    const longestWords = [...FIRST_PUZZLE.answers].sort(
      (first, second) => second.length - first.length,
    );
    const normalPuzzle = pickNewLettersPuzzle(
      PUZZLES,
      'normal',
      FIRST_PUZZLE,
      () => 0,
    );
    const hardPuzzle = pickNewLettersPuzzle(
      PUZZLES,
      'hard',
      normalPuzzle,
      () => 0,
      [FIRST_PUZZLE.id, normalPuzzle.id],
    );

    act(() => {
      result.current.start();
    });

    for (const word of longestWords) {
      if (result.current.remainingMs >= 95000) {
        break;
      }

      act(() => {
        typeWord(result.current, word);
        result.current.submit();
      });
    }

    expect(result.current.remainingMs).toBeGreaterThanOrEqual(95000);

    act(() => {
      vi.advanceTimersByTime(30000);
    });
    act(() => {
      result.current.newLetters();
    });

    expect(result.current.status).toBe('running');
    expect(result.current.puzzle).toBe(normalPuzzle);
    expect(result.current.difficultyLabel).toBe('Normal');

    act(() => {
      vi.advanceTimersByTime(30000);
    });
    act(() => {
      result.current.newLetters();
    });

    expect(result.current.status).toBe('running');
    expect(result.current.puzzle).toBe(hardPuzzle);
    expect(result.current.difficultyLabel).toBe('Hard');
  });

  it('finishes when the new-letters penalty reaches zero', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { result } = renderHook(() => useGame());

    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(27000);
    });
    expect(result.current.remainingMs).toBe(3000);

    act(() => {
      result.current.newLetters();
    });

    expect(result.current.status).toBe('finished');
    expect(result.current.remainingMs).toBe(0);
    expect(result.current.isNewBest).toBe(false);
    expect(loadGameBest()).toBe(0);
  });

  it('keeps the same puzzle after five words while building time', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { result } = renderHook(() => useGame());

    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(result.current.remainingMs).toBe(20000);

    for (const word of FIRST_PUZZLE.answers.slice(0, 5)) {
      act(() => {
        typeWord(result.current, word);
        result.current.submit();
      });
    }

    expect(result.current.puzzle).toBe(FIRST_PUZZLE);
    expect(result.current.status).toBe('running');
    expect(result.current.remainingMs).toBe(38000);
    expect(result.current.timeAdjustmentMs).toBe(18000);
    expect(result.current.score).toBe(18);
    expect(result.current.chain).toBe(5);
    expect(result.current.longestChain).toBe(5);
    expect(result.current.wordsFound).toBe(5);
    expect(Object.keys(result.current.discoveries)).toHaveLength(5);
  });

  it('ticks, catches up when visible, and auto-finishes at zero', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    let visibilityState: DocumentVisibilityState = 'visible';
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => visibilityState,
    });

    const { result } = renderHook(() => useGame());

    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(result.current.remainingMs).toBe(28500);

    vi.setSystemTime(Date.now() + 1000);
    visibilityState = 'hidden';
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current.remainingMs).toBe(28500);

    visibilityState = 'visible';
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(result.current.remainingMs).toBe(27500);

    act(() => {
      vi.advanceTimersByTime(27500);
    });
    expect(result.current.status).toBe('finished');
    expect(result.current.remainingMs).toBe(0);
    expect(result.current.isNewBest).toBe(false);
    expect(loadGameBest()).toBe(0);
  });

  it('cleans up its timer on unmount', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { result, unmount } = renderHook(() => useGame());

    act(() => {
      result.current.start();
    });
    unmount();

    expect(() => {
      vi.advanceTimersByTime(35000);
    }).not.toThrow();
  });

  it('plays sounds for actions, mistakes, words, and finish results', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { result } = renderHook(() => useGame());

    act(() => {
      result.current.addLetter(FIRST_LETTER);
      result.current.backspace();
      result.current.clear();
      result.current.shuffle();
      result.current.newLetters();
      result.current.submit();
      result.current.end();
    });
    expect(playStartSound).not.toHaveBeenCalled();
    expect(playLetterSound).not.toHaveBeenCalled();
    expect(playErrorSound).not.toHaveBeenCalled();
    expect(playBackspaceSound).not.toHaveBeenCalled();
    expect(playClearSound).not.toHaveBeenCalled();
    expect(playShuffleSound).not.toHaveBeenCalled();
    expect(playNewLettersSound).not.toHaveBeenCalled();
    expect(playWordSound).not.toHaveBeenCalled();
    expect(playDuplicateSound).not.toHaveBeenCalled();
    expect(playFinishSound).not.toHaveBeenCalled();

    act(() => {
      result.current.start();
    });
    expect(playStartSound).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.backspace();
      result.current.clear();
      result.current.submit();
    });
    expect(playBackspaceSound).not.toHaveBeenCalled();
    expect(playClearSound).not.toHaveBeenCalled();
    expect(playErrorSound).not.toHaveBeenCalled();
    expect(playWordSound).not.toHaveBeenCalled();

    act(() => {
      result.current.addLetter('z');
    });
    expect(playErrorSound).toHaveBeenCalledTimes(1);
    expect(playLetterSound).not.toHaveBeenCalled();

    act(() => {
      result.current.addLetter(FIRST_LETTER);
    });
    act(() => {
      result.current.addLetter(FIRST_LETTER);
    });
    expect(playLetterSound).toHaveBeenLastCalledWith(0);
    expect(playErrorSound).toHaveBeenCalledTimes(2);

    act(() => {
      result.current.backspace();
    });
    expect(playBackspaceSound).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.addLetter(FIRST_LETTER);
    });
    act(() => {
      result.current.clear();
    });
    expect(playClearSound).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.addLetter(FIRST_LETTER);
    });
    act(() => {
      result.current.submit();
    });
    expect(playErrorSound).toHaveBeenCalledTimes(3);
    act(() => {
      result.current.clear();
    });

    act(() => {
      typeWord(result.current, 'aer');
    });
    act(() => {
      result.current.submit();
    });
    expect(playErrorSound).toHaveBeenCalledTimes(4);
    expect(playWordSound).not.toHaveBeenCalled();
    act(() => {
      result.current.clear();
    });

    act(() => {
      result.current.shuffle();
    });
    expect(playShuffleSound).toHaveBeenCalledTimes(1);

    act(() => {
      typeWord(result.current, THREE_LETTER_WORD);
    });
    act(() => {
      result.current.submit();
    });
    expect(playWordSound).toHaveBeenLastCalledWith(
      THREE_LETTER_WORD.length,
      false,
    );

    act(() => {
      typeWord(result.current, THREE_LETTER_WORD);
    });
    act(() => {
      result.current.submit();
    });
    expect(playDuplicateSound).toHaveBeenCalledTimes(1);

    act(() => {
      typeWord(result.current, 'trample');
    });
    act(() => {
      result.current.submit();
    });
    expect(playWordSound).toHaveBeenLastCalledWith(7, true);

    act(() => {
      result.current.newLetters();
    });
    expect(playNewLettersSound).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.end();
    });
    expect(playFinishSound).toHaveBeenLastCalledWith(true);

    act(() => {
      result.current.start();
    });
    expect(playStartSound).toHaveBeenCalledTimes(2);

    act(() => {
      result.current.end();
    });
    expect(playFinishSound).toHaveBeenLastCalledWith(false);
  });
});
