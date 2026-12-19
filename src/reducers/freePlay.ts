import type { Message, Puzzle, WordSource } from 'src/types/game';
import {
  addLetterToInput,
  classifyGuess,
  getHintWord,
  getInitialLetterOrder,
  shuffleLetters,
} from 'src/utils/gameplay';
import { createMessage } from 'src/utils/messages';

export interface FreePlayState {
  puzzleIndex: number;
  discoveries: Record<string, WordSource>;
  input: string;
  letterOrder: string;
  revealsUsed: number;
  message: Message | null;
  messageId: number;
  inputError: boolean;
}

export type FreePlayAction =
  | { type: 'letter'; letter: string; puzzle: Puzzle }
  | { type: 'backspace' }
  | { type: 'clear' }
  | { type: 'shuffle'; random?: () => number }
  | { type: 'submit'; puzzle: Puzzle }
  | { type: 'reveal'; puzzle: Puzzle }
  | { type: 'next'; puzzle: Puzzle; puzzleIndex: number };

export function createFreePlayState(
  puzzle: Puzzle,
  puzzleIndex: number,
  saved?: {
    discoveries: Record<string, WordSource>;
    revealsUsed: number;
  },
): FreePlayState {
  return {
    puzzleIndex,
    discoveries: saved?.discoveries ?? {},
    input: '',
    letterOrder: getInitialLetterOrder(puzzle),
    revealsUsed: saved?.revealsUsed ?? 0,
    message: null,
    messageId: 0,
    inputError: false,
  };
}

function withMessage(
  state: FreePlayState,
  tone: Message['tone'],
  text: string,
): FreePlayState {
  return {
    ...state,
    ...createMessage(state.messageId, tone, text),
    inputError: false,
  };
}

export function freePlayReducer(
  state: FreePlayState,
  action: FreePlayAction,
): FreePlayState {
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
          inputError: true,
        };
      }

      if (classification.status === 'invalid') {
        return {
          ...withMessage(state, 'error', 'Not in the word list. Try again.'),
          inputError: true,
        };
      }

      const { isPangram, points, word } = classification;

      if (Object.hasOwn(state.discoveries, word)) {
        const existing = state.discoveries[word];

        return {
          ...withMessage(
            state,
            'info',
            existing === 'revealed'
              ? `${word.toUpperCase()} was already revealed as a hint.`
              : `${word.toUpperCase()} is already in your ledger.`,
          ),
          input: '',
        };
      }

      const text = isPangram
        ? `Woven! +${String(points)} points — pangram.`
        : `Woven! +${String(points)} ${points === 1 ? 'point' : 'points'}.`;

      return {
        ...withMessage(state, 'success', text),
        input: '',
        discoveries: {
          ...state.discoveries,
          [word]: 'found',
        },
      };
    }

    case 'reveal': {
      const hint = getHintWord(action.puzzle, state.discoveries);

      if (hint === null) {
        return state;
      }

      return {
        ...withMessage(
          state,
          'info',
          `Revealed ${hint.toUpperCase()} (${String(hint.length)} letters) for no points.`,
        ),
        inputError: false,
        revealsUsed: state.revealsUsed + 1,
        discoveries: {
          ...state.discoveries,
          [hint]: 'revealed',
        },
      };
    }

    case 'next': {
      return createFreePlayState(action.puzzle, action.puzzleIndex);
    }
  }
}
