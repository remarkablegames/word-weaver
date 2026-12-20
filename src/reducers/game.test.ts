import type { Puzzle } from 'src/types';
import { getInitialLetterOrder } from 'src/utils/gameplay';

import { createGameState, gameReducer } from './game';

const PUZZLE: Puzzle = {
  id: 3,
  difficulty: 'normal',
  letters: 'aeginrs',
  answers: ['age', 'airs', 'earing', 'earn', 'gainers'],
};

const NEXT_PUZZLE: Puzzle = {
  id: 4,
  difficulty: 'normal',
  letters: 'eilnrst',
  answers: ['inlet', 'islet', 'listen', 'lister', 'tinsel'],
};

function startGame(bestScore = 0) {
  return gameReducer(createGameState(PUZZLE), {
    type: 'start',
    puzzle: PUZZLE,
    bestScore,
  });
}

function typeWord(state: ReturnType<typeof startGame>, word: string) {
  let next = state;

  for (const letter of word) {
    next = gameReducer(next, { type: 'letter', letter, puzzle: PUZZLE });
  }

  return next;
}

function submitWord(state: ReturnType<typeof startGame>, word: string) {
  return gameReducer(typeWord(state, word), {
    type: 'submit',
    puzzle: PUZZLE,
  });
}

describe('gameReducer', () => {
  it('creates an idle game state', () => {
    expect(createGameState(PUZZLE)).toMatchObject({
      puzzleId: 3,
      status: 'idle',
      discoveries: {},
      input: '',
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
    });
  });

  it('starts a fresh 30-second run', () => {
    const state = startGame(4);

    expect(state).toMatchObject({
      puzzleId: 3,
      status: 'running',
      discoveries: {},
      input: '',
      score: 0,
      chain: 0,
      longestChain: 0,
      wordsFound: 0,
      timeAdjustmentMs: 0,
      bestBefore: 4,
      isNewBest: false,
      message: {
        id: 1,
        tone: 'info',
        text: 'Game started. 30 seconds on the clock!',
      },
      messageId: 1,
      inputError: false,
    });
    expect(state.letterOrder).toBe(getInitialLetterOrder(PUZZLE));

    const typed = typeWord(state, 'ag');
    const errored = gameReducer(typed, {
      type: 'submit',
      puzzle: PUZZLE,
    });
    const restarted = gameReducer(errored, {
      type: 'start',
      puzzle: PUZZLE,
      bestScore: 0,
    });

    expect(restarted.message?.id).toBe(errored.messageId + 1);
    expect(restarted.input).toBe('');
    expect(restarted.inputError).toBe(false);
  });

  it('ignores finish outside a running game', () => {
    const idle = createGameState(PUZZLE);
    expect(gameReducer(idle, { type: 'finish' })).toBe(idle);

    const finished = gameReducer(startGame(), { type: 'finish' });
    expect(gameReducer(finished, { type: 'finish' })).toBe(finished);
  });

  it('ignores gameplay actions outside a running game', () => {
    const idle = createGameState(PUZZLE);

    expect(
      gameReducer(idle, { type: 'letter', letter: 'a', puzzle: PUZZLE }),
    ).toBe(idle);
    expect(gameReducer(idle, { type: 'backspace' })).toBe(idle);
    expect(gameReducer(idle, { type: 'clear' })).toBe(idle);
    expect(gameReducer(idle, { type: 'shuffle' })).toBe(idle);
    expect(gameReducer(idle, { type: 'submit', puzzle: PUZZLE })).toBe(idle);
    expect(gameReducer(idle, { type: 'newLetters', puzzle: NEXT_PUZZLE })).toBe(
      idle,
    );
  });

  it('handles letters, backspace, clear, and shuffle while running', () => {
    let state = startGame();

    state = gameReducer(state, {
      type: 'letter',
      letter: 'z',
      puzzle: PUZZLE,
    });
    expect(state.message).toMatchObject({
      tone: 'error',
      text: 'There is no Z tile in this puzzle.',
    });

    state = gameReducer(state, {
      type: 'letter',
      letter: 'a',
      puzzle: PUZZLE,
    });
    expect(state.input).toBe('a');
    expect(state.message).toBeNull();

    const duplicate = gameReducer(state, {
      type: 'letter',
      letter: 'a',
      puzzle: PUZZLE,
    });
    expect(duplicate.message).toMatchObject({
      tone: 'error',
      text: 'A is already in your word.',
    });

    const shortState = gameReducer(typeWord(state, 'ag'), {
      type: 'submit',
      puzzle: PUZZLE,
    });
    expect(shortState.inputError).toBe(true);
    const recovered = gameReducer(shortState, {
      type: 'letter',
      letter: 'e',
      puzzle: PUZZLE,
    });
    expect(recovered.input).toBe('age');
    expect(recovered.inputError).toBe(false);

    const backspaced = gameReducer(recovered, { type: 'backspace' });
    expect(backspaced.input).toBe('ag');
    expect(backspaced.message).toBeNull();

    const cleared = gameReducer(backspaced, { type: 'clear' });
    expect(cleared.input).toBe('');
    expect(cleared.message).toBeNull();
    expect(cleared.inputError).toBe(false);
  });

  it('returns the same state on empty backspace, clear, and submit', () => {
    const state = startGame();

    expect(gameReducer(state, { type: 'backspace' })).toBe(state);
    expect(gameReducer(state, { type: 'clear' })).toBe(state);
    expect(gameReducer(state, { type: 'submit', puzzle: PUZZLE })).toBe(state);
  });

  it('clears feedback on clear after an error', () => {
    const shortState = gameReducer(typeWord(startGame(), 'ag'), {
      type: 'submit',
      puzzle: PUZZLE,
    });
    const cleared = gameReducer(shortState, { type: 'clear' });

    expect(cleared.input).toBe('');
    expect(cleared.message).toBeNull();
    expect(cleared.inputError).toBe(false);
  });

  it('shuffles letters while running', () => {
    const state = startGame();
    const shuffled = gameReducer(state, {
      type: 'shuffle',
      random: () => 0,
    });

    expect(Array.from(shuffled.letterOrder).sort().join('')).toBe(
      PUZZLE.letters,
    );
    expect(gameReducer(state, { type: 'shuffle' })).toHaveProperty(
      'letterOrder',
    );
  });

  it('scores words with momentum, pangram, and time bonuses', () => {
    const started = startGame();

    const first = submitWord(started, 'age');
    expect(first).toMatchObject({
      input: '',
      score: 1,
      chain: 1,
      longestChain: 1,
      wordsFound: 1,
      timeAdjustmentMs: 2000,
      discoveries: { age: true },
      inputError: false,
      message: { tone: 'success', text: 'Woven! AGE: +1 point, +2s.' },
    });

    const second = submitWord(first, 'airs');
    expect(second).toMatchObject({
      input: '',
      score: 4,
      chain: 2,
      longestChain: 2,
      wordsFound: 2,
      timeAdjustmentMs: 5000,
      discoveries: { age: true, airs: true },
      message: {
        tone: 'success',
        text: 'Woven! AIRS: +2 points, +1 momentum, +3s.',
      },
    });

    const third = submitWord(second, 'gainers');
    expect(third).toMatchObject({
      input: '',
      score: 14,
      chain: 3,
      longestChain: 3,
      wordsFound: 3,
      timeAdjustmentMs: 13000,
      message: {
        tone: 'success',
        text: 'Woven! GAINERS: +8 points, +2 momentum, +8s — pangram.',
      },
    });
  });

  it('keeps the same puzzle after five words', () => {
    let state = startGame();

    for (const word of PUZZLE.answers) {
      state = submitWord(state, word);
    }

    expect(state).toMatchObject({
      puzzleId: PUZZLE.id,
      wordsFound: 5,
      chain: 5,
      longestChain: 5,
      score: 27,
      timeAdjustmentMs: 21000,
    });
  });

  it('swaps the full puzzle for new letters while keeping score and chain', () => {
    let state = submitWord(startGame(), 'age');
    state = submitWord(state, 'airs');
    state = typeWord(state, 'ag');

    const swapped = gameReducer(state, {
      type: 'newLetters',
      puzzle: NEXT_PUZZLE,
    });

    expect(swapped).toMatchObject({
      puzzleId: NEXT_PUZZLE.id,
      discoveries: {},
      input: '',
      score: 4,
      chain: 2,
      longestChain: 2,
      wordsFound: 2,
      timeAdjustmentMs: 1000,
      inputError: false,
      message: {
        tone: 'info',
        text: 'Fresh letters — −4s.',
      },
    });
    expect(swapped.letterOrder).toBe(getInitialLetterOrder(NEXT_PUZZLE));
  });

  it('allows the swap penalty to push the time adjustment below zero', () => {
    const swapped = gameReducer(startGame(), {
      type: 'newLetters',
      puzzle: NEXT_PUZZLE,
    });

    expect(swapped.timeAdjustmentMs).toBe(-4000);
  });

  it('resets the chain on short, invalid, and duplicate submissions', () => {
    const started = startGame();
    const scored = submitWord(started, 'age');
    const chained = submitWord(scored, 'airs');
    const shortSubmission = gameReducer(typeWord(chained, 'a'), {
      type: 'submit',
      puzzle: PUZZLE,
    });

    expect(shortSubmission).toMatchObject({
      input: 'a',
      inputError: true,
      chain: 0,
      longestChain: 2,
      timeAdjustmentMs: 5000,
      message: {
        tone: 'error',
        text: 'Words need at least 3 letters.',
      },
    });

    const invalid = gameReducer(typeWord(shortSubmission, 'gs'), {
      type: 'submit',
      puzzle: PUZZLE,
    });
    expect(invalid).toMatchObject({
      input: 'ags',
      inputError: true,
      chain: 0,
      timeAdjustmentMs: 5000,
      message: {
        tone: 'error',
        text: 'Not in the word list. Try again.',
      },
    });

    const duplicate = gameReducer(
      typeWord(gameReducer(invalid, { type: 'clear' }), 'age'),
      {
        type: 'submit',
        puzzle: PUZZLE,
      },
    );
    expect(duplicate).toMatchObject({
      input: '',
      inputError: false,
      chain: 0,
      score: 4,
      timeAdjustmentMs: 5000,
      message: {
        tone: 'info',
        text: 'AGE is already in this game.',
      },
    });
  });

  it('caps the momentum bonus at five', () => {
    const state = {
      ...startGame(0),
      chain: 5,
      longestChain: 5,
      score: 10,
      input: 'age',
    };
    const result = gameReducer(state, {
      type: 'submit',
      puzzle: PUZZLE,
    });

    expect(result.score).toBe(16);
    expect(result.chain).toBe(6);
    expect(result.longestChain).toBe(6);
    expect(result.timeAdjustmentMs).toBe(2000);
    expect(result.message?.text).toBe(
      'Woven! AGE: +1 point, +5 momentum, +2s.',
    );
  });

  it('finishes with or without a new personal best', () => {
    const scored = submitWord(startGame(0), 'age');
    const newBest = gameReducer(scored, { type: 'finish' });

    expect(newBest).toMatchObject({
      status: 'finished',
      isNewBest: true,
      message: null,
      inputError: false,
    });

    const noBest = gameReducer(
      { ...scored, bestBefore: 5 },
      { type: 'finish' },
    );
    expect(noBest.status).toBe('finished');
    expect(noBest.isNewBest).toBe(false);
  });
});
