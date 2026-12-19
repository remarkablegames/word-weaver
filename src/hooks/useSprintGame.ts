import { useEffect, useReducer, useRef, useState } from 'react';
import type { SprintAction, SprintState } from 'src/reducers/sprint';
import { createSprintState, sprintReducer } from 'src/reducers/sprint';
import type { SprintBests } from 'src/services/storage';
import { loadSprintBests, saveSprintBests } from 'src/services/storage';
import type { Puzzle } from 'src/types/game';
import { SPRINT_DURATION_MS } from 'src/utils/sprint';

const TICK_INTERVAL_MS = 100;

interface SprintGameState {
  game: SprintState;
  bests: SprintBests;
}

function createSprintGameState(puzzle: Puzzle): SprintGameState {
  return {
    game: createSprintState(puzzle),
    bests: loadSprintBests(),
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
      bests: {
        ...state.bests,
        [String(game.puzzleId)]: game.score,
      },
    };
  }

  return { ...state, game };
}

export function useSprintGame(puzzle: Puzzle) {
  const [gameState, dispatch] = useReducer(
    sprintGameReducer,
    puzzle,
    createSprintGameState,
  );
  const [remainingMs, setRemainingMs] = useState(SPRINT_DURATION_MS);
  const timerRef = useRef({
    deadline: 0,
    remaining: SPRINT_DURATION_MS,
  });

  const { bests, game: state } = gameState;
  const bestScore = bests[String(puzzle.id)] ?? 0;

  useEffect(() => {
    saveSprintBests(bests);
  }, [bests]);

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
      if (document.visibilityState !== 'hidden') {
        return;
      }

      const next = Math.max(0, timer.deadline - Date.now());
      timer.remaining = next;
      setRemainingMs(next);

      if (next === 0) {
        finish();
      } else {
        dispatch({ type: 'pause' });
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
    timerRef.current.remaining = SPRINT_DURATION_MS;
    setRemainingMs(SPRINT_DURATION_MS);
    dispatch({ type: 'start', puzzle, bestScore });
  };

  const pause = () => {
    if (state.status !== 'running') {
      return;
    }

    const next = Math.max(0, timerRef.current.deadline - Date.now());
    timerRef.current.remaining = next;
    setRemainingMs(next);

    if (next === 0) {
      dispatch({ type: 'finish' });
    } else {
      dispatch({ type: 'pause' });
    }
  };

  const resume = () => {
    dispatch({ type: 'resume' });
  };

  const end = () => {
    dispatch({ type: 'finish' });
  };

  const discard = () => {
    timerRef.current.remaining = SPRINT_DURATION_MS;
    setRemainingMs(SPRINT_DURATION_MS);
    dispatch({ type: 'discard' });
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
    dispatch({ type: 'submit', puzzle });
  };

  return {
    ...state,
    remainingMs,
    bestScore,
    start,
    pause,
    resume,
    end,
    discard,
    addLetter,
    backspace,
    clear,
    shuffle,
    submit,
  };
}
