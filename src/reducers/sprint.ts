import type { Message, Puzzle, SprintStatus, WordSource } from 'src/types/game';
import {
  addLetterToInput,
  classifyGuess,
  getInitialLetterOrder,
  shuffleLetters,
} from 'src/utils/gameplay';
import { createMessage } from 'src/utils/messages';
import { getNextMomentumBonus } from 'src/utils/sprint';

export interface SprintState {
  puzzleId: number;
  status: SprintStatus;
  discoveries: Record<string, WordSource>;
  input: string;
  letterOrder: string;
  score: number;
  chain: number;
  longestChain: number;
  bestBefore: number;
  isNewBest: boolean;
  message: Message | null;
  messageId: number;
  inputError: boolean;
}

export type SprintAction =
  | { type: 'start'; puzzle: Puzzle; bestScore: number }
  | { type: 'letter'; letter: string; puzzle: Puzzle }
  | { type: 'backspace' }
  | { type: 'clear' }
  | { type: 'shuffle'; random?: () => number }
  | { type: 'submit'; puzzle: Puzzle }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'finish' }
  | { type: 'discard' };

export function createSprintState(puzzle: Puzzle): SprintState {
  return {
    puzzleId: puzzle.id,
    status: 'idle',
    discoveries: {},
    input: '',
    letterOrder: getInitialLetterOrder(puzzle),
    score: 0,
    chain: 0,
    longestChain: 0,
    bestBefore: 0,
    isNewBest: false,
    message: null,
    messageId: 0,
    inputError: false,
  };
}

function withMessage(
  state: SprintState,
  tone: Message['tone'],
  text: string,
): SprintState {
  return {
    ...state,
    ...createMessage(state.messageId, tone, text),
    inputError: false,
  };
}

export function sprintReducer(
  state: SprintState,
  action: SprintAction,
): SprintState {
  switch (action.type) {
    case 'start': {
      return {
        ...createSprintState(action.puzzle),
        status: 'running',
        bestBefore: action.bestScore,
        ...createMessage(
          state.messageId,
          'info',
          'Sprint started. Two minutes on the clock — go!',
        ),
      };
    }

    case 'discard': {
      return {
        ...state,
        status: 'idle',
        discoveries: {},
        input: '',
        score: 0,
        chain: 0,
        longestChain: 0,
        bestBefore: 0,
        isNewBest: false,
        message: null,
        inputError: false,
      };
    }

    case 'pause': {
      if (state.status !== 'running') {
        return state;
      }

      return {
        ...state,
        status: 'paused',
        message: null,
        inputError: false,
      };
    }

    case 'resume': {
      if (state.status !== 'paused') {
        return state;
      }

      return {
        ...state,
        status: 'running',
        message: null,
        inputError: false,
      };
    }

    case 'finish': {
      if (state.status !== 'running' && state.status !== 'paused') {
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
            ? `There is no ${upperLetter} tile in this issue.`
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

    case 'submit': {
      if (state.input === '') {
        return state;
      }

      const classification = classifyGuess(state.input, action.puzzle);

      if (classification.status === 'too-short') {
        return {
          ...withMessage(state, 'error', 'Words need at least 3 letters.'),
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
            `${upperWord} is already in this sprint.`,
          ),
          input: '',
          chain: 0,
        };
      }

      const momentumBonus = getNextMomentumBonus(state.chain);
      const pointsMessage = `${String(points)} ${
        points === 1 ? 'point' : 'points'
      }`;
      const momentumMessage =
        momentumBonus > 0 ? `, +${String(momentumBonus)} momentum` : '';
      const pangramMessage = isPangram ? ' — pangram' : '';
      const text = `Woven! ${upperWord}: +${pointsMessage}${momentumMessage}${pangramMessage}.`;
      const nextChain = state.chain + 1;

      return {
        ...withMessage(state, 'success', text),
        input: '',
        score: state.score + points + momentumBonus,
        chain: nextChain,
        longestChain: Math.max(state.longestChain, nextChain),
        discoveries: {
          ...state.discoveries,
          [word]: 'found',
        },
      };
    }
  }
}
