import type { Puzzle } from 'src/types/game';
import { getInitialLetterOrder } from 'src/utils/gameplay';

import { createSprintState, sprintReducer } from './sprint';

const PUZZLE: Puzzle = {
  id: 3,
  letters: 'aeginrs',
  answers: ['age', 'airs', 'earing', 'earn', 'gainers'],
};

function startSprint(bestScore = 0) {
  return sprintReducer(createSprintState(PUZZLE), {
    type: 'start',
    puzzle: PUZZLE,
    bestScore,
  });
}

function typeWord(state: ReturnType<typeof startSprint>, word: string) {
  let next = state;

  for (const letter of word) {
    next = sprintReducer(next, { type: 'letter', letter, puzzle: PUZZLE });
  }

  return next;
}

describe('sprintReducer', () => {
  it('creates an idle sprint state', () => {
    expect(createSprintState(PUZZLE)).toMatchObject({
      puzzleId: 3,
      status: 'idle',
      discoveries: {},
      input: '',
      score: 0,
      chain: 0,
      longestChain: 0,
      bestBefore: 0,
      isNewBest: false,
      message: null,
      messageId: 0,
      inputError: false,
    });
  });

  it('starts a fresh run', () => {
    const state = startSprint(4);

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
        text: 'Sprint started. Two minutes on the clock — go!',
      },
      messageId: 1,
      inputError: false,
    });
    expect(state.letterOrder).toBe(getInitialLetterOrder(PUZZLE));

    const typed = typeWord(state, 'ag');
    const errored = sprintReducer(typed, {
      type: 'submit',
      puzzle: PUZZLE,
    });
    const restarted = sprintReducer(errored, {
      type: 'start',
      puzzle: PUZZLE,
      bestScore: 0,
    });

    expect(restarted.message?.id).toBe(errored.messageId + 1);
    expect(restarted.input).toBe('');
    expect(restarted.inputError).toBe(false);
  });

  it('discards a run back to idle', () => {
    const running = typeWord(startSprint(5), 'age');
    const scored = sprintReducer(running, {
      type: 'submit',
      puzzle: PUZZLE,
    });
    const discarded = sprintReducer(scored, { type: 'discard' });

    expect(discarded).toMatchObject({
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
    });
    expect(discarded.messageId).toBe(scored.messageId);
  });

  it('pauses and resumes a running sprint', () => {
    const idle = createSprintState(PUZZLE);
    expect(sprintReducer(idle, { type: 'pause' })).toBe(idle);
    expect(sprintReducer(idle, { type: 'resume' })).toBe(idle);

    const running = typeWord(startSprint(), 'ag');
    const errored = sprintReducer(running, {
      type: 'submit',
      puzzle: PUZZLE,
    });
    const paused = sprintReducer(errored, { type: 'pause' });

    expect(paused.status).toBe('paused');
    expect(paused.message).toBeNull();
    expect(paused.inputError).toBe(false);

    const resumed = sprintReducer(
      { ...paused, message: { id: 99, tone: 'error', text: 'x' } },
      { type: 'resume' },
    );
    expect(resumed.status).toBe('running');
    expect(resumed.message).toBeNull();
    expect(resumed.inputError).toBe(false);
    expect(sprintReducer(resumed, { type: 'resume' })).toBe(resumed);
  });

  it('finishes a sprint and tracks new bests', () => {
    const idle = createSprintState(PUZZLE);
    expect(sprintReducer(idle, { type: 'finish' })).toBe(idle);

    const running = typeWord(startSprint(0), 'age');
    const scored = sprintReducer(running, {
      type: 'submit',
      puzzle: PUZZLE,
    });
    const finished = sprintReducer(scored, { type: 'finish' });

    expect(finished.status).toBe('finished');
    expect(finished.isNewBest).toBe(true);
    expect(finished.message).toBeNull();
    expect(finished.inputError).toBe(false);
    expect(sprintReducer(finished, { type: 'finish' })).toBe(finished);

    const tied = sprintReducer(
      { ...scored, score: 0, bestBefore: 0 },
      { type: 'finish' },
    );
    expect(tied.isNewBest).toBe(false);

    const paused = sprintReducer(typeWord(startSprint(), 'ag'), {
      type: 'pause',
    });
    expect(sprintReducer(paused, { type: 'finish' }).status).toBe('finished');
  });

  it('ignores gameplay actions outside a running sprint', () => {
    const idle = createSprintState(PUZZLE);

    expect(
      sprintReducer(idle, { type: 'letter', letter: 'a', puzzle: PUZZLE }),
    ).toBe(idle);
    expect(sprintReducer(idle, { type: 'backspace' })).toBe(idle);
    expect(sprintReducer(idle, { type: 'clear' })).toBe(idle);
    expect(sprintReducer(idle, { type: 'shuffle' })).toBe(idle);
    expect(sprintReducer(idle, { type: 'submit', puzzle: PUZZLE })).toBe(idle);
  });

  it('handles letters, backspace, clear, and shuffle while running', () => {
    let state = startSprint();

    state = sprintReducer(state, {
      type: 'letter',
      letter: 'z',
      puzzle: PUZZLE,
    });
    expect(state.message).toMatchObject({
      tone: 'error',
      text: 'There is no Z tile in this issue.',
    });

    state = sprintReducer(state, {
      type: 'letter',
      letter: 'a',
      puzzle: PUZZLE,
    });
    expect(state.input).toBe('a');
    expect(state.message).toBeNull();

    const duplicate = sprintReducer(state, {
      type: 'letter',
      letter: 'a',
      puzzle: PUZZLE,
    });
    expect(duplicate.message).toMatchObject({
      tone: 'error',
      text: 'A is already in your word.',
    });

    const shortState = sprintReducer(
      { ...state, input: 'ag' },
      { type: 'submit', puzzle: PUZZLE },
    );
    expect(shortState.inputError).toBe(true);
    const recovered = sprintReducer(shortState, {
      type: 'letter',
      letter: 'e',
      puzzle: PUZZLE,
    });
    expect(recovered.input).toBe('age');
    expect(recovered.inputError).toBe(false);

    const backspaced = sprintReducer(recovered, { type: 'backspace' });
    expect(backspaced.input).toBe('ag');
    expect(backspaced.message).toBeNull();

    const empty = sprintReducer(backspaced, { type: 'backspace' });
    expect(empty.input).toBe('a');
    const clearedState = sprintReducer(empty, { type: 'clear' });
    expect(clearedState.input).toBe('');
    expect(sprintReducer(empty, { type: 'backspace' })).not.toBeNull();
  });

  it('returns the same state on empty backspace and clear', () => {
    const state = startSprint();
    expect(sprintReducer(state, { type: 'backspace' })).toBe(state);
    expect(sprintReducer(state, { type: 'clear' })).toBe(state);
  });

  it('clears feedback on clear', () => {
    const shortState = sprintReducer(typeWord(startSprint(), 'ag'), {
      type: 'submit',
      puzzle: PUZZLE,
    });
    const cleared = sprintReducer(shortState, { type: 'clear' });

    expect(cleared.input).toBe('');
    expect(cleared.message).toBeNull();
    expect(cleared.inputError).toBe(false);
  });

  it('shuffles letters while running', () => {
    const state = startSprint();
    const shuffled = sprintReducer(state, {
      type: 'shuffle',
      random: () => 0,
    });

    expect(Array.from(shuffled.letterOrder).sort().join('')).toBe(
      PUZZLE.letters,
    );
    expect(sprintReducer(state, { type: 'shuffle' })).toHaveProperty(
      'letterOrder',
    );
  });

  it('ignores empty submissions', () => {
    const state = startSprint();
    expect(sprintReducer(state, { type: 'submit', puzzle: PUZZLE })).toBe(
      state,
    );
  });

  it('scores words with momentum and pangram bonuses', () => {
    const started = startSprint();

    const first = sprintReducer(typeWord(started, 'age'), {
      type: 'submit',
      puzzle: PUZZLE,
    });
    expect(first).toMatchObject({
      input: '',
      score: 1,
      chain: 1,
      longestChain: 1,
      discoveries: { age: 'found' },
      inputError: false,
      message: { tone: 'success', text: 'Woven! AGE: +1 point.' },
    });

    const second = sprintReducer(typeWord(first, 'airs'), {
      type: 'submit',
      puzzle: PUZZLE,
    });
    expect(second).toMatchObject({
      input: '',
      score: 4,
      chain: 2,
      longestChain: 2,
      discoveries: { age: 'found', airs: 'found' },
      message: {
        tone: 'success',
        text: 'Woven! AIRS: +2 points, +1 momentum.',
      },
    });

    const third = sprintReducer(typeWord(second, 'gainers'), {
      type: 'submit',
      puzzle: PUZZLE,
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

  it('resets the chain on short, invalid, and duplicate submissions', () => {
    const started = startSprint();
    const scored = sprintReducer(typeWord(started, 'age'), {
      type: 'submit',
      puzzle: PUZZLE,
    });
    const chained = sprintReducer(typeWord(scored, 'airs'), {
      type: 'submit',
      puzzle: PUZZLE,
    });
    const shortSubmission = sprintReducer(typeWord(chained, 'a'), {
      type: 'submit',
      puzzle: PUZZLE,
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

    const invalidTyped = typeWord(shortSubmission, 'gs');
    expect(invalidTyped.input).toBe('ags');
    const invalid = sprintReducer(invalidTyped, {
      type: 'submit',
      puzzle: PUZZLE,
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

    const duplicateTyped = typeWord(
      sprintReducer(invalid, { type: 'clear' }),
      'age',
    );
    const duplicate = sprintReducer(duplicateTyped, {
      type: 'submit',
      puzzle: PUZZLE,
    });
    expect(duplicate).toMatchObject({
      input: '',
      inputError: false,
      chain: 0,
      score: 4,
      message: {
        tone: 'info',
        text: 'AGE is already in this sprint.',
      },
    });
  });

  it('caps the momentum bonus at five', () => {
    const state = {
      ...startSprint(0),
      chain: 5,
      longestChain: 5,
      score: 10,
      input: 'age',
    };
    const result = sprintReducer(state, {
      type: 'submit',
      puzzle: PUZZLE,
    });

    expect(result.score).toBe(16);
    expect(result.chain).toBe(6);
    expect(result.longestChain).toBe(6);
    expect(result.message?.text).toBe('Woven! AGE: +1 point, +5 momentum.');
  });
});
