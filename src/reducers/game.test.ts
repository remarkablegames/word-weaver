import type { Puzzle } from 'src/types/game';
import { getInitialLetterOrder } from 'src/utils/gameplay';

import { createGameState, gameReducer } from './game';

const PUZZLE: Puzzle = {
  id: 3,
  letters: 'aeginrs',
  answers: ['age', 'airs', 'earing', 'earn', 'gainers'],
};

const NEXT_PUZZLE: Puzzle = {
  id: 4,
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
      bestBefore: 0,
      isNewBest: false,
      message: null,
      messageId: 0,
      inputError: false,
    });
  });

  it('starts a fresh 60-second run', () => {
    const state = startGame(4);

    expect(state).toMatchObject({
      puzzleId: 3,
      status: 'running',
      discoveries: {},
      input: '',
      score: 0,
      chain: 0,
      longestChain: 0,
      bestBefore: 4,
      isNewBest: false,
      message: {
        id: 1,
        tone: 'info',
        text: 'Game started. 60 seconds on the clock — go!',
      },
      messageId: 1,
      inputError: false,
    });
    expect(state.letterOrder).toBe(getInitialLetterOrder(PUZZLE));

    const typed = typeWord(state, 'ag');
    const errored = gameReducer(typed, {
      type: 'submit',
      puzzle: PUZZLE,
      nextPuzzle: NEXT_PUZZLE,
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
    expect(
      gameReducer(idle, {
        type: 'submit',
        puzzle: PUZZLE,
        nextPuzzle: NEXT_PUZZLE,
      }),
    ).toBe(idle);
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
      nextPuzzle: NEXT_PUZZLE,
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
    expect(
      gameReducer(state, {
        type: 'submit',
        puzzle: PUZZLE,
        nextPuzzle: NEXT_PUZZLE,
      }),
    ).toBe(state);
  });

  it('clears feedback on clear after an error', () => {
    const shortState = gameReducer(typeWord(startGame(), 'ag'), {
      type: 'submit',
      puzzle: PUZZLE,
      nextPuzzle: NEXT_PUZZLE,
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

  it('scores words with momentum and pangram bonuses', () => {
    const started = startGame();

    const first = gameReducer(typeWord(started, 'age'), {
      type: 'submit',
      puzzle: PUZZLE,
      nextPuzzle: NEXT_PUZZLE,
    });
    expect(first).toMatchObject({
      input: '',
      score: 1,
      chain: 1,
      longestChain: 1,
      discoveries: { age: true },
      inputError: false,
      message: { tone: 'success', text: 'Woven! AGE: +1 point.' },
    });

    const second = gameReducer(typeWord(first, 'airs'), {
      type: 'submit',
      puzzle: PUZZLE,
      nextPuzzle: NEXT_PUZZLE,
    });
    expect(second).toMatchObject({
      input: '',
      score: 4,
      chain: 2,
      longestChain: 2,
      discoveries: { age: true, airs: true },
      message: {
        tone: 'success',
        text: 'Woven! AIRS: +2 points, +1 momentum.',
      },
    });

    const third = gameReducer(typeWord(second, 'gainers'), {
      type: 'submit',
      puzzle: PUZZLE,
      nextPuzzle: NEXT_PUZZLE,
    });
    expect(third).toMatchObject({
      input: '',
      score: 14,
      chain: 3,
      longestChain: 3,
      message: {
        tone: 'success',
        text: 'Woven! GAINERS: +8 points, +2 momentum — pangram.',
      },
    });
  });

  it('advances to the next puzzle after five words while keeping score and chain', () => {
    let state = startGame();

    for (const word of PUZZLE.answers.slice(0, 4)) {
      state = gameReducer(typeWord(state, word), {
        type: 'submit',
        puzzle: PUZZLE,
        nextPuzzle: NEXT_PUZZLE,
      });
    }
    expect(state).toMatchObject({
      puzzleId: PUZZLE.id,
      wordsFound: 4,
      chain: 4,
      score: 15,
    });

    const advanced = gameReducer(typeWord(state, 'gainers'), {
      type: 'submit',
      puzzle: PUZZLE,
      nextPuzzle: NEXT_PUZZLE,
    });

    expect(advanced).toMatchObject({
      puzzleId: NEXT_PUZZLE.id,
      discoveries: {},
      input: '',
      score: 27,
      chain: 5,
      longestChain: 5,
      wordsFound: 5,
      inputError: false,
      message: {
        tone: 'success',
        text: 'Woven! GAINERS: +8 points, +4 momentum — pangram. Puzzle cleared — next up: Puzzle No. 04.',
      },
    });
    expect(advanced.letterOrder).toBe(getInitialLetterOrder(NEXT_PUZZLE));
  });

  it('resets the chain on short, invalid, and duplicate submissions', () => {
    const started = startGame();
    const scored = gameReducer(typeWord(started, 'age'), {
      type: 'submit',
      puzzle: PUZZLE,
      nextPuzzle: NEXT_PUZZLE,
    });
    const chained = gameReducer(typeWord(scored, 'airs'), {
      type: 'submit',
      puzzle: PUZZLE,
      nextPuzzle: NEXT_PUZZLE,
    });
    const shortSubmission = gameReducer(typeWord(chained, 'a'), {
      type: 'submit',
      puzzle: PUZZLE,
      nextPuzzle: NEXT_PUZZLE,
    });

    expect(shortSubmission).toMatchObject({
      input: 'a',
      inputError: true,
      chain: 0,
      longestChain: 2,
      message: {
        tone: 'error',
        text: 'Words need at least 3 letters.',
      },
    });

    const invalid = gameReducer(typeWord(shortSubmission, 'gs'), {
      type: 'submit',
      puzzle: PUZZLE,
      nextPuzzle: NEXT_PUZZLE,
    });
    expect(invalid).toMatchObject({
      input: 'ags',
      inputError: true,
      chain: 0,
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
        nextPuzzle: NEXT_PUZZLE,
      },
    );
    expect(duplicate).toMatchObject({
      input: '',
      inputError: false,
      chain: 0,
      score: 4,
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
      nextPuzzle: NEXT_PUZZLE,
    });

    expect(result.score).toBe(16);
    expect(result.chain).toBe(6);
    expect(result.longestChain).toBe(6);
    expect(result.message?.text).toBe('Woven! AGE: +1 point, +5 momentum.');
  });

  it('finishes with or without a new personal best', () => {
    const scored = gameReducer(typeWord(startGame(0), 'age'), {
      type: 'submit',
      puzzle: PUZZLE,
      nextPuzzle: NEXT_PUZZLE,
    });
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
