import { useEffect, useReducer, useRef, useState } from 'react';
import { DIFFICULTY_LABELS, GAME_DURATION_MS } from 'src/constants';
import { PUZZLES } from 'src/data/puzzles';
import type { GameAction, GameState } from 'src/reducers/game';
import { createGameState, gameReducer } from 'src/reducers/game';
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
import { getDifficultyForElapsedMs } from 'src/utils/game';
import { addLetterToInput, classifyGuess } from 'src/utils/gameplay';
import { pickNewLettersPuzzle, pickRandomPuzzle } from 'src/utils/puzzles';

const TICK_INTERVAL_MS = 100;
const EASY_PUZZLES = PUZZLES.filter((puzzle) => puzzle.difficulty === 'easy');

interface GameSessionState {
  game: GameState;
  bestScore: number;
}

function createGameSessionState(puzzles: readonly Puzzle[]): GameSessionState {
  return {
    game: createGameState(pickRandomPuzzle(puzzles)),
    bestScore: loadGameBest(),
  };
}

function gameSessionReducer(
  state: GameSessionState,
  action: GameAction,
): GameSessionState {
  const game = gameReducer(state.game, action);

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

export function useGame() {
  const [gameState, dispatch] = useReducer(
    gameSessionReducer,
    EASY_PUZZLES,
    createGameSessionState,
  );
  const [remainingMs, setRemainingMs] = useState(GAME_DURATION_MS);
  const timerRef = useRef({
    deadline: 0,
    remaining: GAME_DURATION_MS,
  });
  const appliedTimeAdjustmentRef = useRef(0);
  const usedPuzzleIdsRef = useRef<number[]>([]);
  const startedAtRef = useRef(0);
  const previousStatusRef = useRef(gameState.game.status);

  const { bestScore, game: state } = gameState;
  const puzzle = PUZZLES[state.puzzleId - 1];
  const difficultyLabel = DIFFICULTY_LABELS[puzzle.difficulty];

  useEffect(() => {
    saveGameBest(bestScore);
  }, [bestScore]);

  useEffect(() => {
    const previousStatus = previousStatusRef.current;
    previousStatusRef.current = state.status;

    if (previousStatus === 'running' && state.status === 'finished') {
      playFinishSound(state.isNewBest);
    }
  }, [state.isNewBest, state.status]);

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

  useEffect(() => {
    if (state.status !== 'running') {
      return;
    }

    const adjustment =
      state.timeAdjustmentMs - appliedTimeAdjustmentRef.current;

    if (adjustment === 0) {
      return;
    }

    appliedTimeAdjustmentRef.current = state.timeAdjustmentMs;
    const timer = timerRef.current;
    const current = Math.max(0, timer.deadline - Date.now());
    const next = Math.max(0, current + adjustment);
    timer.remaining = next;
    timer.deadline = Date.now() + next;
    setRemainingMs(next);

    if (next === 0) {
      dispatch({ type: 'finish' });
    }
  }, [state.status, state.timeAdjustmentMs]);

  const start = () => {
    const nextPuzzle =
      state.status === 'idle'
        ? puzzle
        : pickRandomPuzzle(EASY_PUZZLES, Math.random, puzzle.id);

    appliedTimeAdjustmentRef.current = 0;
    usedPuzzleIdsRef.current = [nextPuzzle.id];
    startedAtRef.current = Date.now();
    timerRef.current.remaining = GAME_DURATION_MS;
    setRemainingMs(GAME_DURATION_MS);
    playStartSound();
    dispatch({ type: 'start', puzzle: nextPuzzle, bestScore });
  };

  const end = () => {
    dispatch({ type: 'finish' });
  };

  const addLetter = (letter: string) => {
    if (state.status === 'running') {
      const result = addLetterToInput(state.input, letter, puzzle);

      if (result.ok) {
        playLetterSound(state.input.length);
      } else {
        playErrorSound();
      }
    }

    dispatch({ type: 'letter', letter, puzzle });
  };

  const backspace = () => {
    if (state.status === 'running' && state.input !== '') {
      playBackspaceSound();
    }

    dispatch({ type: 'backspace' });
  };

  const clear = () => {
    if (state.status === 'running' && state.input !== '') {
      playClearSound();
    }

    dispatch({ type: 'clear' });
  };

  const shuffle = () => {
    if (state.status === 'running') {
      playShuffleSound();
    }

    dispatch({ type: 'shuffle' });
  };

  const newLetters = () => {
    if (state.status !== 'running') {
      return;
    }

    const difficulty = getDifficultyForElapsedMs(
      Date.now() - startedAtRef.current,
    );
    const nextPuzzle = pickNewLettersPuzzle(
      PUZZLES,
      difficulty,
      puzzle,
      Math.random,
      usedPuzzleIdsRef.current,
    );
    usedPuzzleIdsRef.current.push(nextPuzzle.id);
    playNewLettersSound();
    dispatch({
      type: 'newLetters',
      puzzle: nextPuzzle,
    });
  };

  const submit = () => {
    if (state.status === 'running' && state.input !== '') {
      const classification = classifyGuess(state.input, puzzle);

      if (classification.status === 'valid') {
        if (Object.hasOwn(state.discoveries, classification.word)) {
          playDuplicateSound();
        } else {
          playWordSound(classification.word.length, classification.isPangram);
        }
      } else {
        playErrorSound();
      }
    }

    dispatch({ type: 'submit', puzzle });
  };

  return {
    ...state,
    puzzle,
    puzzleNumber: puzzle.id,
    difficultyLabel,
    totalWords: puzzle.answers.length,
    remainingMs,
    bestScore,
    start,
    end,
    addLetter,
    backspace,
    clear,
    shuffle,
    newLetters,
    submit,
  };
}
