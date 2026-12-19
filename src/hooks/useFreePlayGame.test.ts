import { act, renderHook } from '@testing-library/react';
import { PUZZLES } from 'src/data/puzzles';
import { loadProgress, saveProgress } from 'src/services/storage';
import { getInitialLetterOrder } from 'src/utils/gameplay';

import { createInitialFreePlayState, useFreePlayGame } from './useFreePlayGame';

const FIRST_PUZZLE = PUZZLES[0];
const VALID_WORD = FIRST_PUZZLE.answers[0];
const VALID_PANGRAM = FIRST_PUZZLE.answers.find((word) => word.length === 7);

describe('useFreePlayGame', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('creates initial state from storage when available', () => {
    const empty = createInitialFreePlayState();
    expect(empty.puzzleIndex).toBe(0);
    expect(empty.discoveries).toEqual({});
    expect(empty.letterOrder).toBe(getInitialLetterOrder(PUZZLES[0]));

    saveProgress({
      puzzleIndex: 2,
      discoveries: { [PUZZLES[2].answers[0]]: 'found' },
      revealsUsed: 3,
    });

    const restored = createInitialFreePlayState();
    expect(restored.puzzleIndex).toBe(2);
    expect(restored.discoveries).toEqual({
      [PUZZLES[2].answers[0]]: 'found',
    });
    expect(restored.revealsUsed).toBe(3);
    expect(restored.input).toBe('');
    expect(restored.message).toBeNull();
  });

  it('exposes derived state and gameplay actions', () => {
    const { result } = renderHook(() => useFreePlayGame());

    expect(result.current.puzzle).toBe(FIRST_PUZZLE);
    expect(result.current.puzzleNumber).toBe(FIRST_PUZZLE.id);
    expect(result.current.difficultyLabel).toBe('Light');
    expect(result.current.totalWords).toBe(FIRST_PUZZLE.answers.length);
    expect(result.current.score).toBe(0);
    expect(result.current.maxScore).toBeGreaterThan(0);
    expect(result.current.discoveredCount).toBe(0);
    expect(result.current.revealedCount).toBe(0);
    expect(result.current.isComplete).toBe(false);
    expect(result.current.ledgerEntries).toEqual([]);
    expect(result.current.rankProgress.rank.name).toBe('First Draft');
    expect(result.current.input).toBe('');
    expect(result.current.message).toBeNull();
    expect(result.current.inputError).toBe(false);

    act(() => {
      for (const letter of VALID_WORD) {
        result.current.addLetter(letter);
      }
    });
    expect(result.current.input).toBe(VALID_WORD);

    act(() => {
      result.current.backspace();
    });
    expect(result.current.input).toBe(VALID_WORD.slice(0, -1));

    act(() => {
      result.current.clear();
    });
    expect(result.current.input).toBe('');

    act(() => {
      for (const letter of VALID_WORD) {
        result.current.addLetter(letter);
      }
      result.current.submit();
    });
    expect(result.current.score).toBe(1);
    expect(result.current.discoveredCount).toBe(1);
    expect(result.current.ledgerEntries).toEqual([
      { word: VALID_WORD, source: 'found' },
    ]);
    expect(result.current.message).toMatchObject({
      tone: 'success',
      text: 'Woven! +1 point.',
    });
    expect(loadProgress()).toMatchObject({
      puzzleIndex: 0,
      discoveries: { [VALID_WORD]: 'found' },
    });

    const beforeShuffle = result.current.letterOrder;
    act(() => {
      result.current.shuffle();
    });
    expect(result.current.letterOrder).not.toBe(beforeShuffle);
    expect(Array.from(result.current.letterOrder).sort().join('')).toBe(
      FIRST_PUZZLE.letters,
    );

    act(() => {
      result.current.reveal();
    });
    expect(result.current.revealedCount).toBe(1);
    expect(result.current.discoveredCount).toBe(2);
    expect(result.current.score).toBe(1);
    expect(result.current.ledgerEntries).toHaveLength(2);

    act(() => {
      result.current.nextPuzzle();
    });
    expect(result.current.puzzleNumber).toBe(PUZZLES[1].id);
    expect(result.current.discoveredCount).toBe(0);
    expect(result.current.score).toBe(0);
    expect(result.current.input).toBe('');
    expect(result.current.message).toBeNull();
  });

  it('scores a pangram correctly and wraps after issue 60', () => {
    saveProgress({
      puzzleIndex: PUZZLES.length - 1,
      discoveries: {},
      revealsUsed: 0,
    });

    const { result } = renderHook(() => useFreePlayGame());

    expect(result.current.puzzleNumber).toBe(PUZZLES.length);
    act(() => {
      result.current.nextPuzzle();
    });
    expect(result.current.puzzleNumber).toBe(PUZZLES[0].id);

    expect(VALID_PANGRAM).toBeDefined();
    if (VALID_PANGRAM !== undefined) {
      act(() => {
        for (const letter of VALID_PANGRAM) {
          result.current.addLetter(letter);
        }
        result.current.submit();
      });
      expect(result.current.score).toBe(8);
    }
  });
});
