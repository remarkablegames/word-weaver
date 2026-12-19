import type { Puzzle } from 'src/types/game';
import { getInitialLetterOrder } from 'src/utils/gameplay';

import { createFreePlayState, freePlayReducer } from './freePlay';

const PUZZLE: Puzzle = {
  id: 3,
  letters: 'aeginrs',
  answers: ['age', 'airs', 'earing', 'earn', 'gainers'],
};

const NEXT_PUZZLE: Puzzle = {
  id: 4,
  letters: 'abcdeft',
  answers: ['ace', 'bade', 'face', 'faced'],
};

describe('freePlayReducer', () => {
  it('creates fresh and restored states', () => {
    const fresh = createFreePlayState(PUZZLE, 2);
    expect(fresh).toMatchObject({
      puzzleIndex: 2,
      discoveries: {},
      input: '',
      revealsUsed: 0,
      message: null,
      messageId: 0,
      inputError: false,
    });
    expect(fresh.letterOrder).toBe(getInitialLetterOrder(PUZZLE));

    const restored = createFreePlayState(PUZZLE, 2, {
      discoveries: { age: 'found' },
      revealsUsed: 1,
    });
    expect(restored.discoveries).toEqual({ age: 'found' });
    expect(restored.revealsUsed).toBe(1);
  });

  it('handles letter input and feedback', () => {
    const state = createFreePlayState(PUZZLE, 0);
    const withA = freePlayReducer(state, {
      type: 'letter',
      letter: 'a',
      puzzle: PUZZLE,
    });
    expect(withA.input).toBe('a');

    const unknown = freePlayReducer(withA, {
      type: 'letter',
      letter: 'z',
      puzzle: PUZZLE,
    });
    expect(unknown.input).toBe('a');
    expect(unknown.message).toMatchObject({
      tone: 'error',
      text: 'There is no Z tile in this issue.',
    });

    const duplicate = freePlayReducer(withA, {
      type: 'letter',
      letter: 'a',
      puzzle: PUZZLE,
    });
    expect(duplicate.message).toMatchObject({
      tone: 'error',
      text: 'A is already in your word.',
    });

    const shortState = freePlayReducer(withA, {
      type: 'submit',
      puzzle: PUZZLE,
    });
    expect(shortState.inputError).toBe(true);

    const recovered = freePlayReducer(shortState, {
      type: 'letter',
      letter: 'g',
      puzzle: PUZZLE,
    });
    expect(recovered.input).toBe('ag');
    expect(recovered.message).toBeNull();
    expect(recovered.inputError).toBe(false);
  });

  it('removes the last letter on backspace', () => {
    const state = createFreePlayState(PUZZLE, 0);
    expect(freePlayReducer(state, { type: 'backspace' })).toBe(state);

    const withInput = freePlayReducer(state, {
      type: 'letter',
      letter: 'a',
      puzzle: PUZZLE,
    });
    const errored = freePlayReducer(withInput, {
      type: 'submit',
      puzzle: PUZZLE,
    });
    const result = freePlayReducer(errored, { type: 'backspace' });

    expect(result.input).toBe('');
    expect(result.message).toBeNull();
    expect(result.inputError).toBe(false);
  });

  it('clears the whole input', () => {
    const state = createFreePlayState(PUZZLE, 0);
    expect(freePlayReducer(state, { type: 'clear' })).toBe(state);

    const withInput = freePlayReducer(state, {
      type: 'letter',
      letter: 'a',
      puzzle: PUZZLE,
    });
    const errored = freePlayReducer(withInput, {
      type: 'submit',
      puzzle: PUZZLE,
    });
    const result = freePlayReducer(errored, { type: 'clear' });

    expect(result.input).toBe('');
    expect(result.message).toBeNull();
    expect(result.inputError).toBe(false);
  });

  it('shuffles letters', () => {
    const state = createFreePlayState(PUZZLE, 0);
    const shuffled = freePlayReducer(state, {
      type: 'shuffle',
      random: () => 0,
    });

    expect(Array.from(shuffled.letterOrder).sort().join('')).toBe(
      PUZZLE.letters,
    );
    expect(freePlayReducer(state, { type: 'shuffle' })).toHaveProperty(
      'letterOrder',
    );
  });

  it('submits guesses with appropriate feedback', () => {
    const state = createFreePlayState(PUZZLE, 0);
    expect(freePlayReducer(state, { type: 'submit', puzzle: PUZZLE })).toBe(
      state,
    );

    const tooShort = freePlayReducer(
      { ...state, input: 'ag' },
      { type: 'submit', puzzle: PUZZLE },
    );
    expect(tooShort.input).toBe('ag');
    expect(tooShort.inputError).toBe(true);
    expect(tooShort.message).toMatchObject({
      tone: 'error',
      text: 'Words need at least 3 letters.',
    });

    const invalid = freePlayReducer(
      { ...state, input: 'cat' },
      { type: 'submit', puzzle: PUZZLE },
    );
    expect(invalid.input).toBe('cat');
    expect(invalid.inputError).toBe(true);
    expect(invalid.message).toMatchObject({
      tone: 'error',
      text: 'Not in the word list. Try again.',
    });

    const shortWord = freePlayReducer(
      { ...state, input: 'age' },
      { type: 'submit', puzzle: PUZZLE },
    );
    expect(shortWord.input).toBe('');
    expect(shortWord.inputError).toBe(false);
    expect(shortWord.discoveries).toEqual({ age: 'found' });
    expect(shortWord.message).toMatchObject({
      tone: 'success',
      text: 'Woven! +1 point.',
    });

    const regularWord = freePlayReducer(
      { ...state, input: 'airs' },
      { type: 'submit', puzzle: PUZZLE },
    );
    expect(regularWord.message).toMatchObject({
      tone: 'success',
      text: 'Woven! +2 points.',
    });

    const pangram = freePlayReducer(
      { ...state, input: 'gainers' },
      { type: 'submit', puzzle: PUZZLE },
    );
    expect(pangram.message).toMatchObject({
      tone: 'success',
      text: 'Woven! +8 points — pangram.',
    });
  });

  it('handles duplicate words', () => {
    const state = createFreePlayState(PUZZLE, 0);

    const foundDuplicate = freePlayReducer(
      { ...state, input: 'age', discoveries: { age: 'found' } },
      { type: 'submit', puzzle: PUZZLE },
    );
    expect(foundDuplicate.input).toBe('');
    expect(foundDuplicate.message).toMatchObject({
      tone: 'info',
      text: 'AGE is already in your ledger.',
    });

    const revealedDuplicate = freePlayReducer(
      { ...state, input: 'age', discoveries: { age: 'revealed' } },
      { type: 'submit', puzzle: PUZZLE },
    );
    expect(revealedDuplicate.input).toBe('');
    expect(revealedDuplicate.message).toMatchObject({
      tone: 'info',
      text: 'AGE was already revealed as a hint.',
    });
  });

  it('reveals the longest undiscovered word in alphabetical order', () => {
    let state = {
      ...createFreePlayState(PUZZLE, 0),
      inputError: true,
    };

    for (const word of ['gainers', 'earing', 'airs', 'earn', 'age']) {
      state = freePlayReducer(state, { type: 'reveal', puzzle: PUZZLE });
      expect(state.discoveries[word]).toBe('revealed');
      expect(state.inputError).toBe(false);
    }

    expect(state.revealsUsed).toBe(5);
    expect(state.message?.tone).toBe('info');
    expect(freePlayReducer(state, { type: 'reveal', puzzle: PUZZLE })).toBe(
      state,
    );
  });

  it('advances to a new issue', () => {
    const state = freePlayReducer(
      { ...createFreePlayState(PUZZLE, 0), discoveries: { age: 'found' } },
      { type: 'reveal', puzzle: PUZZLE },
    );
    const next = freePlayReducer(state, {
      type: 'next',
      puzzle: NEXT_PUZZLE,
      puzzleIndex: 5,
    });

    expect(next).toMatchObject({
      puzzleIndex: 5,
      discoveries: {},
      input: '',
      revealsUsed: 0,
      message: null,
      messageId: 0,
      inputError: false,
    });
    expect(next.letterOrder).toBe(getInitialLetterOrder(NEXT_PUZZLE));
  });
});
