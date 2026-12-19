import {
  GAME_DURATION_MS,
  MIN_WORD_LENGTH,
  NEW_LETTERS_PENALTY_MS,
} from 'src/constants';
import type { GameStatus, Message, Puzzle } from 'src/types/game';
import { getNextMomentumBonus, getWordTimeBonusMs } from 'src/utils/game';
import {
  addLetterToInput,
  classifyGuess,
  getInitialLetterOrder,
  shuffleLetters,
} from 'src/utils/gameplay';
import { createMessage } from 'src/utils/messages';

export interface GameState {
  puzzleId: number;
  status: GameStatus;
  discoveries: Record<string, true>;
  input: string;
  letterOrder: string;
  score: number;
  chain: number;
  longestChain: number;
  wordsFound: number;
  timeAdjustmentMs: number;
  bestBefore: number;
  isNewBest: boolean;
  message: Message | null;
  messageId: number;
  inputError: boolean;
}

export type GameAction =
  | { type: 'start'; puzzle: Puzzle; bestScore: number }
  | { type: 'letter'; letter: string; puzzle: Puzzle }
  | { type: 'backspace' }
  | { type: 'clear' }
  | { type: 'shuffle'; random?: () => number }
  | { type: 'submit'; puzzle: Puzzle }
  | { type: 'newLetters'; puzzle: Puzzle }
  | { type: 'finish' };

export function createGameState(puzzle: Puzzle): GameState {
  return {
    puzzleId: puzzle.id,
    status: 'idle',
    discoveries: {},
    input: '',
    letterOrder: getInitialLetterOrder(puzzle),
    score: 0,
    chain: 0,
    longestChain: 0,
    wordsFound: 0,
    timeAdjustmentMs: 0,
    bestBefore: 0,
    isNewBest: false,
    message: null,
    messageId: 0,
    inputError: false,
  };
}

function withMessage(
  state: GameState,
  tone: Message['tone'],
  text: string,
): GameState {
  return {
    ...state,
    ...createMessage(state.messageId, tone, text),
    inputError: false,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'start': {
      return {
        ...createGameState(action.puzzle),
        status: 'running',
        bestBefore: action.bestScore,
        ...createMessage(
          state.messageId,
          'info',
          `Game started. ${String(GAME_DURATION_MS / 1000)} seconds on the clock!`,
        ),
      };
    }

    case 'finish': {
      if (state.status !== 'running') {
        return state;
      }

      return {
        ...state,
        status: 'finished',
        isNewBest: state.score > state.bestBefore,
        message: null,
        inputError: false,
      };
    }
  }

  if (state.status !== 'running') {
    return state;
  }

  switch (action.type) {
    case 'letter': {
      const result = addLetterToInput(
        state.input,
        action.letter,
        action.puzzle,
      );
      const upperLetter = action.letter.toUpperCase();

      if (!result.ok) {
        return withMessage(
          state,
          'error',
          result.reason === 'unknown-letter'
            ? `There is no ${upperLetter} tile in this puzzle.`
            : `${upperLetter} is already in your word.`,
        );
      }

      return {
        ...state,
        input: result.input,
        message: null,
        inputError: false,
      };
    }

    case 'backspace': {
      if (state.input === '') {
        return state;
      }

      return {
        ...state,
        input: state.input.slice(0, -1),
        message: null,
        inputError: false,
      };
    }

    case 'clear': {
      if (state.input === '') {
        return state;
      }

      return {
        ...state,
        input: '',
        message: null,
        inputError: false,
      };
    }

    case 'shuffle': {
      return {
        ...state,
        letterOrder: shuffleLetters(state.letterOrder, action.random),
      };
    }

    case 'newLetters': {
      return {
        ...withMessage(
          state,
          'info',
          `Fresh letters — −${String(NEW_LETTERS_PENALTY_MS / 1000)}s.`,
        ),
        puzzleId: action.puzzle.id,
        discoveries: {},
        input: '',
        letterOrder: getInitialLetterOrder(action.puzzle),
        timeAdjustmentMs: state.timeAdjustmentMs - NEW_LETTERS_PENALTY_MS,
      };
    }

    case 'submit': {
      if (state.input === '') {
        return state;
      }

      const classification = classifyGuess(state.input, action.puzzle);

      if (classification.status === 'too-short') {
        return {
          ...withMessage(
            state,
            'error',
            `Words need at least ${String(MIN_WORD_LENGTH)} letters.`,
          ),
          chain: 0,
          inputError: true,
        };
      }

      if (classification.status === 'invalid') {
        return {
          ...withMessage(state, 'error', 'Not in the word list. Try again.'),
          chain: 0,
          inputError: true,
        };
      }

      const { isPangram, points, word } = classification;
      const upperWord = word.toUpperCase();

      if (Object.hasOwn(state.discoveries, word)) {
        return {
          ...withMessage(
            state,
            'info',
            `${upperWord} is already in this game.`,
          ),
          input: '',
          chain: 0,
        };
      }

      const momentumBonus = getNextMomentumBonus(state.chain);
      const timeBonusMs = getWordTimeBonusMs(word, isPangram);
      const pointsMessage = `${String(points)} ${
        points === 1 ? 'point' : 'points'
      }`;
      const momentumMessage =
        momentumBonus > 0 ? `, +${String(momentumBonus)} momentum` : '';
      const timeMessage = `, +${String(timeBonusMs / 1000)}s`;
      const pangramMessage = isPangram ? ' — pangram' : '';
      const wordMessage = `Woven! ${upperWord}: +${pointsMessage}${momentumMessage}${timeMessage}${pangramMessage}.`;
      const nextChain = state.chain + 1;

      return {
        ...withMessage(state, 'success', wordMessage),
        input: '',
        score: state.score + points + momentumBonus,
        chain: nextChain,
        longestChain: Math.max(state.longestChain, nextChain),
        wordsFound: state.wordsFound + 1,
        timeAdjustmentMs: state.timeAdjustmentMs + timeBonusMs,
        discoveries: {
          ...state.discoveries,
          [word]: true,
        },
      };
    }
  }
}
