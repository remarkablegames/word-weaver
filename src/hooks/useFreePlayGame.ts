import { useEffect, useReducer } from 'react';
import { PUZZLES } from 'src/data/puzzles';
import type { FreePlayState } from 'src/reducers/freePlay';
import { createFreePlayState, freePlayReducer } from 'src/reducers/freePlay';
import { loadProgress, saveProgress } from 'src/services/storage';
import {
  getDiscoveredCount,
  getLedgerEntries,
  getRevealedCount,
  isPuzzleComplete,
} from 'src/utils/gameplay';
import {
  getDifficultyLabel,
  getMaxScore,
  getRankProgress,
  getScore,
} from 'src/utils/scoring';

export function createInitialFreePlayState(): FreePlayState {
  const saved = loadProgress();

  if (saved === null) {
    return createFreePlayState(PUZZLES[0], 0);
  }

  return createFreePlayState(
    PUZZLES[saved.puzzleIndex],
    saved.puzzleIndex,
    saved,
  );
}

export function useFreePlayGame() {
  const [state, dispatch] = useReducer(
    freePlayReducer,
    undefined,
    createInitialFreePlayState,
  );

  const puzzle = PUZZLES[state.puzzleIndex];
  const score = getScore(puzzle, state.discoveries);
  const maxScore = getMaxScore(puzzle);
  const discoveredCount = getDiscoveredCount(state.discoveries);
  const revealedCount = getRevealedCount(state.discoveries);
  const isComplete = isPuzzleComplete(puzzle, state.discoveries);
  const ledgerEntries = getLedgerEntries(puzzle, state.discoveries);
  const rankProgress = getRankProgress(score, maxScore);
  const difficultyLabel = getDifficultyLabel(puzzle.answers.length);

  useEffect(() => {
    saveProgress({
      puzzleIndex: state.puzzleIndex,
      discoveries: state.discoveries,
      revealsUsed: state.revealsUsed,
    });
  }, [state.puzzleIndex, state.discoveries, state.revealsUsed]);

  const addLetter = (letter: string) => {
    dispatch({ type: 'letter', letter, puzzle });
  };

  const backspace = () => {
    dispatch({ type: 'backspace' });
  };

  const clear = () => {
    dispatch({ type: 'clear' });
  };

  const shuffle = () => {
    dispatch({ type: 'shuffle' });
  };

  const submit = () => {
    dispatch({ type: 'submit', puzzle });
  };

  const reveal = () => {
    dispatch({ type: 'reveal', puzzle });
  };

  const nextPuzzle = () => {
    const nextIndex = (state.puzzleIndex + 1) % PUZZLES.length;

    dispatch({
      type: 'next',
      puzzle: PUZZLES[nextIndex],
      puzzleIndex: nextIndex,
    });
  };

  return {
    puzzle,
    puzzleNumber: puzzle.id,
    difficultyLabel,
    input: state.input,
    letterOrder: state.letterOrder,
    message: state.message,
    inputError: state.inputError,
    discoveries: state.discoveries,
    revealsUsed: state.revealsUsed,
    totalWords: puzzle.answers.length,
    score,
    maxScore,
    discoveredCount,
    revealedCount,
    isComplete,
    ledgerEntries,
    rankProgress,
    addLetter,
    backspace,
    clear,
    shuffle,
    submit,
    reveal,
    nextPuzzle,
  };
}
