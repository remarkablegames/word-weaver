import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PUZZLES } from 'src/data/puzzles';
import { loadGameBest, saveGameBest } from 'src/services/storage';
import { pickNewLettersPuzzle } from 'src/utils/puzzles';

import { App } from '.';

const FIRST_PUZZLE = PUZZLES[0];
const SECOND_PUZZLE = PUZZLES[1];
const THREE_LETTER_WORD = 'ale';
const FOUR_LETTER_WORD = 'late';

function getWordDisplay() {
  return screen.getByRole('group', { name: 'Your word' });
}

function getTileLabels() {
  return Array.from(
    screen
      .getByRole('group', { name: 'Letter tiles' })
      .querySelectorAll('button'),
  ).map((button) => button.getAttribute('aria-label'));
}

function submitGuess(word: string) {
  for (const letter of word) {
    fireEvent.keyDown(window, { key: letter });
  }

  fireEvent.keyDown(window, { key: 'Enter' });
}

function getEndGameButton() {
  return screen.getAllByRole('button', { name: 'End game' })[0];
}

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('plays a random 30-second game with keyboard, tiles, and feedback', async () => {
    const user = userEvent.setup();
    saveGameBest(3);
    vi.spyOn(Math, 'random').mockReturnValue(0);
    render(<App />);
    const appHeader = screen.getAllByRole('banner')[0];

    expect(
      screen.getByRole('heading', { level: 1, name: 'Word Weaver' }),
    ).toBeVisible();
    expect(
      within(appHeader).getByRole('button', { name: 'Instructions' }),
    ).toBeVisible();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Puzzle No. 01' }),
    ).toBeVisible();
    expect(
      screen.getByRole('heading', {
        name: 'Find as many words as you can.',
      }),
    ).toBeVisible();
    expect(screen.getByText('Timed Puzzle')).toBeVisible();
    expect(screen.getByText('0:30')).toBeVisible();
    expect(screen.getByText('Personal best')).toBeVisible();
    expect(screen.getByText('3')).toBeVisible();
    expect(screen.getByText('Word ledger')).toBeVisible();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Start game' }));

    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:30');
    expect(
      within(appHeader).getByRole('button', { name: 'End game' }),
    ).toBeVisible();
    expect(
      within(appHeader).getByRole('button', { name: 'Instructions' }),
    ).toHaveClass('max-sm:hidden');
    expect(
      screen.queryByRole('button', { name: 'Start game' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Reveal a word' }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/next \+0/)).toBeVisible();
    expect(screen.getByText(/Type or tap letters/)).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'New letters −3s' }),
    ).toBeVisible();

    await user.keyboard(THREE_LETTER_WORD);
    expect(getWordDisplay()).toHaveTextContent(THREE_LETTER_WORD.toUpperCase());
    await user.keyboard('{Backspace}');
    expect(getWordDisplay()).toHaveTextContent(
      THREE_LETTER_WORD.slice(0, 2).toUpperCase(),
    );
    await user.keyboard('{Escape}');
    expect(screen.getByText(/Type or tap letters/)).toBeVisible();

    await user.keyboard('aer{Enter}');
    expect(screen.getByText('Not in the word list. Try again.')).toBeVisible();
    await user.keyboard('{Escape}');
    expect(screen.getByText(/Type or tap letters/)).toBeVisible();

    await user.keyboard(`${THREE_LETTER_WORD}{Enter}`);
    expect(screen.getByText('Woven! ALE: +1 point, +3s.')).toBeVisible();
    expect(screen.getByText(/next \+1/)).toBeVisible();
    expect(screen.getByText('1 word')).toBeVisible();
    expect(
      screen.getByRole('list', { name: 'Word ledger words' }),
    ).toHaveTextContent(THREE_LETTER_WORD);

    await user.click(screen.getByRole('button', { name: 'Add letter L' }));
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByText(/Type or tap letters/)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Add letter L' }));
    expect(getWordDisplay()).toHaveTextContent('L');
    await user.click(screen.getByRole('button', { name: 'L, already used' }));
    expect(screen.getByText('L is already in your word.')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Add letter A' }));
    await user.click(screen.getByRole('button', { name: 'Add letter T' }));
    await user.click(screen.getByRole('button', { name: 'Add letter E' }));
    expect(getWordDisplay()).toHaveTextContent(FOUR_LETTER_WORD.toUpperCase());
    await user.keyboard('{Enter}');
    expect(
      screen.getByText('Woven! LATE: +2 points, +1 momentum, +4s.'),
    ).toBeVisible();
    expect(screen.getByText(/next \+2/)).toBeVisible();
    expect(screen.getByText('2 words')).toBeVisible();

    await user.keyboard(`${THREE_LETTER_WORD}{Enter}`);
    expect(screen.getByText('ALE is already in this game.')).toBeVisible();
    expect(screen.getByText(/next \+0/)).toBeVisible();

    const beforeShuffle = getTileLabels();
    await user.click(screen.getByRole('button', { name: 'Shuffle' }));
    expect(getTileLabels()).not.toEqual(beforeShuffle);

    await user.click(getEndGameButton());

    expect(
      screen.getByRole('heading', { name: 'Game complete' }),
    ).toBeVisible();
    expect(screen.getByText('New personal best')).toBeVisible();
    expect(screen.getByText('Longest chain')).toBeVisible();
    expect(loadGameBest()).toBe(4);
    expect(
      within(appHeader).queryByRole('button', { name: 'End game' }),
    ).not.toBeInTheDocument();
    expect(
      within(appHeader).getByRole('button', { name: 'Instructions' }),
    ).not.toHaveClass('hidden');
  });

  it('adds a word after a button was focused', async () => {
    const user = userEvent.setup();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Start game' }));

    const shuffleButton = screen.getByRole('button', { name: 'Shuffle' });
    await user.click(shuffleButton);
    expect(shuffleButton).toHaveFocus();

    await user.keyboard(`${FOUR_LETTER_WORD}{Enter}`);

    expect(screen.getByText('Woven! LATE: +2 points, +4s.')).toBeVisible();
    expect(shuffleButton).not.toHaveFocus();
  });

  it('retries on a fresh random puzzle and keeps a previous best', async () => {
    const user = userEvent.setup();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Start game' }));
    expect(
      screen.getByRole('heading', { name: 'Puzzle No. 01' }),
    ).toBeVisible();
    await user.keyboard(`${THREE_LETTER_WORD}{Enter}`);
    await user.click(getEndGameButton());
    expect(screen.getByText('New personal best')).toBeVisible();
    expect(loadGameBest()).toBe(1);

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(
      screen.getByRole('heading', {
        name: `Puzzle No. ${String(SECOND_PUZZLE.id).padStart(2, '0')}`,
      }),
    ).toBeVisible();
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:30');
    expect(screen.queryByText('New personal best')).not.toBeInTheDocument();
    expect(screen.getByText(/next \+0/)).toBeVisible();
    expect(screen.getByText(/Type or tap letters/)).toBeVisible();

    await user.click(getEndGameButton());
    expect(
      screen.getByRole('heading', { name: 'Game complete' }),
    ).toBeVisible();
    expect(screen.queryByText('New personal best')).not.toBeInTheDocument();
    expect(loadGameBest()).toBe(1);
  });

  it('starts with Space and retries with Enter from the page', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    render(<App />);

    fireEvent.keyDown(window, { key: ' ' });

    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:30');
    expect(
      screen.queryByRole('button', { name: 'Start game' }),
    ).not.toBeInTheDocument();

    fireEvent.click(getEndGameButton());
    expect(
      screen.getByRole('heading', { name: 'Game complete' }),
    ).toBeVisible();

    fireEvent.keyDown(window, { key: 'Enter' });

    expect(
      screen.getByRole('heading', {
        name: `Puzzle No. ${String(SECOND_PUZZLE.id).padStart(2, '0')}`,
      }),
    ).toBeVisible();
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:30');
  });

  it('does not start with Space while help is open', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Instructions' }));
    expect(screen.getByRole('dialog', { name: 'Instructions' })).toBeVisible();

    fireEvent.keyDown(window, { key: ' ' });

    expect(screen.getByRole('button', { name: 'Start game' })).toBeVisible();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
  });

  it('trades time for new letters while keeping score and chain', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const nextPuzzle = pickNewLettersPuzzle(
      PUZZLES,
      'easy',
      FIRST_PUZZLE,
      () => 0,
    );
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Start game' }));
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:20');

    submitGuess(THREE_LETTER_WORD);
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:23');
    expect(screen.getByText('1 word')).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'New letters −3s' }));

    expect(
      screen.getByRole('heading', {
        name: `Puzzle No. ${String(nextPuzzle.id).padStart(2, '0')}`,
      }),
    ).toBeVisible();
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:20');
    expect(screen.getByText('Fresh letters — −3s.')).toBeVisible();
    expect(screen.getByText('0 words')).toBeVisible();
    expect(screen.getByText('Words you find are stored here.')).toBeVisible();
    expect(screen.getByText(/next \+1/)).toBeVisible();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:19');

    fireEvent.click(getEndGameButton());

    const results = screen.getByRole('region', { name: 'Game complete' });
    expect(
      within(results).getByText('Words found').closest('div'),
    ).toHaveTextContent('1');
    expect(
      within(results).getByText('Final score').closest('div'),
    ).toHaveTextContent('1');
  });

  it('uses Space to swap letters when the page has focus, not a control', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const nextPuzzle = pickNewLettersPuzzle(
      PUZZLES,
      'easy',
      FIRST_PUZZLE,
      () => 0,
    );
    const thirdPuzzle = pickNewLettersPuzzle(
      PUZZLES,
      'easy',
      nextPuzzle,
      () => 0,
      [FIRST_PUZZLE.id, nextPuzzle.id],
    );
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Start game' }));
    act(() => {
      vi.advanceTimersByTime(10000);
    });

    fireEvent.keyDown(window, { key: ' ' });

    expect(
      screen.getByRole('heading', {
        name: `Puzzle No. ${String(nextPuzzle.id).padStart(2, '0')}`,
      }),
    ).toBeVisible();
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:17');

    fireEvent.keyDown(window, { key: ' ' });

    expect(
      screen.getByRole('heading', {
        name: `Puzzle No. ${String(thirdPuzzle.id).padStart(2, '0')}`,
      }),
    ).toBeVisible();
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:14');

    const newLettersButton = screen.getByRole('button', {
      name: 'New letters −3s',
    });
    newLettersButton.focus();
    fireEvent.keyDown(newLettersButton, { key: ' ' });

    expect(
      screen.getByRole('heading', {
        name: `Puzzle No. ${String(thirdPuzzle.id).padStart(2, '0')}`,
      }),
    ).toBeVisible();
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:14');
  });

  it('announces warnings and finishes when the clock reaches zero', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    vi.spyOn(Math, 'random').mockReturnValue(0);
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Start game' }));

    act(() => {
      vi.advanceTimersByTime(20000);
    });
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:10');
    expect(screen.getByText('10 seconds remaining.')).toBeVisible();

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:05');
    expect(screen.getByText('5 seconds remaining.')).toBeVisible();

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(
      screen.getByRole('heading', { name: 'Game complete' }),
    ).toBeVisible();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
    expect(screen.getByText('Final score')).toBeVisible();
    expect(screen.getByText('Game complete. Final score 0.')).toBeVisible();
    expect(loadGameBest()).toBe(0);
  });

  it('keeps the clock running while help is open and blocks keyboard input', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    vi.spyOn(Math, 'random').mockReturnValue(0);
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Start game' }));
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:20');

    const helpButton = screen.getByRole('button', { name: 'Instructions' });
    helpButton.focus();
    fireEvent.click(helpButton);

    expect(screen.getByRole('dialog', { name: 'Instructions' })).toBeVisible();
    expect(screen.getByRole('dialog')).toHaveFocus();

    fireEvent.keyDown(window, { key: 'a' });
    expect(getWordDisplay()).toHaveTextContent('Type or tap letters');

    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:10');

    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(helpButton).toHaveFocus();

    fireEvent.keyDown(window, { key: 'a' });
    expect(getWordDisplay()).toHaveTextContent('A');
  });
});
