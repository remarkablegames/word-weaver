import { useEffect, useReducer, useRef, useState } from 'react';
import { PUZZLES } from 'src/data/puzzles';
import type { SprintAction, SprintState } from 'src/reducers/sprint';
import { createSprintState, sprintReducer } from 'src/reducers/sprint';
import { loadSprintBest, saveSprintBest } from 'src/services/storage';
import type { Puzzle } from 'src/types/game';
import { pickNextStagePuzzle, pickRandomPuzzle } from 'src/utils/puzzles';
import { getDifficultyLabel } from 'src/utils/scoring';
import { getStage, SPRINT_DURATION_MS } from 'src/utils/sprint';

const TICK_INTERVAL_MS = 100;

interface SprintGameState {
  game: SprintState;
  bestScore: number;
}

function createSprintGameState(puzzles: readonly Puzzle[]): SprintGameState {
  return {
    game: createSprintState(pickRandomPuzzle(puzzles)),
    bestScore: loadSprintBest(),
  };
}

function sprintGameReducer(
  state: SprintGameState,
  action: SprintAction,
): SprintGameState {
  const game = sprintReducer(state.game, action);

  if (game === state.game) {
    return state;
  }

  if (game.status === 'finished' && game.isNewBest) {
    return {
      game,
      bestScore: game.score,
    };
  }

  return { ...state, game };
}

export function useSprintGame() {
  const [gameState, dispatch] = useReducer(
    sprintGameReducer,
    PUZZLES,
    createSprintGameState,
  );
  const [remainingMs, setRemainingMs] = useState(SPRINT_DURATION_MS);
  const timerRef = useRef({
    deadline: 0,
    remaining: SPRINT_DURATION_MS,
  });

  const { bestScore, game: state } = gameState;
  const puzzle = PUZZLES[state.puzzleId - 1];
  const difficultyLabel = getDifficultyLabel(puzzle.answers.length);

  useEffect(() => {
    saveSprintBest(bestScore);
  }, [bestScore]);

  useEffect(() => {
    if (state.status !== 'running') {
      return undefined;
    }

    const timer = timerRef.current;
    timer.deadline = Date.now() + timer.remaining;
    let intervalId = 0;

    const finish = () => {
      window.clearInterval(intervalId);
      timer.remaining = 0;
      setRemainingMs(0);
      dispatch({ type: 'finish' });
    };

    const tick = () => {
      const next = Math.max(0, timer.deadline - Date.now());
      timer.remaining = next;
      setRemainingMs(next);

      if (next === 0) {
        finish();
      }
    };

    intervalId = window.setInterval(tick, TICK_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        tick();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      timer.deadline = 0;
    };
  }, [state.status]);

  const start = () => {
    const nextPuzzle =
      state.status === 'idle'
        ? puzzle
        : pickRandomPuzzle(PUZZLES, Math.random, puzzle.id);

    timerRef.current.remaining = SPRINT_DURATION_MS;
    setRemainingMs(SPRINT_DURATION_MS);
    dispatch({ type: 'start', puzzle: nextPuzzle, bestScore });
  };

  const end = () => {
    dispatch({ type: 'finish' });
  };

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
    dispatch({
      type: 'submit',
      puzzle,
      nextPuzzle: pickNextStagePuzzle(PUZZLES, puzzle),
    });
  };

  return {
    ...state,
    puzzle,
    puzzleNumber: puzzle.id,
    difficultyLabel,
    totalWords: puzzle.answers.length,
    stage: getStage(state.wordsFound),
    stageWords: Object.keys(state.discoveries).length,
    remainingMs,
    bestScore,
    start,
    end,
    addLetter,
    backspace,
    clear,
    shuffle,
    submit,
  };
}
