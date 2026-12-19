import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PUZZLES } from 'src/data/puzzles';
import { loadSprintBest, saveSprintBest } from 'src/services/storage';
import { pickNextStagePuzzle } from 'src/utils/puzzles';

import { App } from '.';

const FIRST_PUZZLE = PUZZLES[0];
const SECOND_PUZZLE = PUZZLES[1];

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

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('plays a random 60-second sprint with keyboard, tiles, and feedback', async () => {
    const user = userEvent.setup();
    saveSprintBest(3);
    vi.spyOn(Math, 'random').mockReturnValue(0);
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Word Weaver' }),
    ).toBeVisible();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Issue No. 01' }),
    ).toBeVisible();
    expect(
      screen.getByRole('heading', {
        name: 'Sixty seconds. One random issue.',
      }),
    ).toBeVisible();
    expect(screen.getByText(/One minute/)).toBeVisible();
    expect(screen.getByText('1:00')).toBeVisible();
    expect(screen.getByText('Personal best')).toBeVisible();
    expect(screen.getByText('3')).toBeVisible();
    expect(screen.getByText('Word ledger')).toBeVisible();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Start game' }));

    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('1:00');
    expect(
      screen.queryByRole('button', { name: 'Start game' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Reveal a word' }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/next \+0/)).toBeVisible();
    expect(screen.getByText(/Type or tap letters/)).toBeVisible();
    expect(screen.getByText('Stage 1')).toBeVisible();
    expect(screen.getByText('0 / 5 words to next issue')).toBeVisible();

    await user.keyboard('cod');
    expect(getWordDisplay()).toHaveTextContent('COD');
    await user.keyboard('{Backspace}');
    expect(getWordDisplay()).toHaveTextContent('CO');
    await user.keyboard('{Escape}');
    expect(screen.getByText(/Type or tap letters/)).toBeVisible();

    await user.keyboard('kel{Enter}');
    expect(screen.getByText('Not in the word list. Try again.')).toBeVisible();
    await user.keyboard('{Escape}');
    expect(screen.getByText(/Type or tap letters/)).toBeVisible();

    await user.keyboard('cod{Enter}');
    expect(screen.getByText('Woven! COD: +1 point.')).toBeVisible();
    expect(screen.getByText(/next \+1/)).toBeVisible();
    expect(screen.getByText('1 word')).toBeVisible();
    expect(
      screen.getByRole('list', { name: 'Word ledger words' }),
    ).toHaveTextContent('cod');
    expect(screen.getByText('1 / 5 words to next issue')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Add letter C' }));
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByText(/Type or tap letters/)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Add letter C' }));
    expect(getWordDisplay()).toHaveTextContent('C');
    await user.click(screen.getByRole('button', { name: 'C, already used' }));
    expect(screen.getByText('C is already in your word.')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Add letter O' }));
    await user.click(screen.getByRole('button', { name: 'Add letter D' }));
    await user.click(screen.getByRole('button', { name: 'Add letter E' }));
    expect(getWordDisplay()).toHaveTextContent('CODE');
    await user.keyboard('{Enter}');
    expect(
      screen.getByText('Woven! CODE: +2 points, +1 momentum.'),
    ).toBeVisible();
    expect(screen.getByText(/next \+2/)).toBeVisible();
    expect(screen.getByText('2 words')).toBeVisible();
    expect(screen.getByText('2 / 5 words to next issue')).toBeVisible();

    await user.keyboard('cod{Enter}');
    expect(screen.getByText('COD is already in this sprint.')).toBeVisible();
    expect(screen.getByText(/next \+0/)).toBeVisible();

    const beforeShuffle = getTileLabels();
    await user.click(screen.getByRole('button', { name: 'Shuffle' }));
    expect(getTileLabels()).not.toEqual(beforeShuffle);

    await user.click(screen.getByRole('button', { name: 'End sprint' }));

    expect(
      screen.getByRole('heading', { name: 'Sprint complete' }),
    ).toBeVisible();
    expect(screen.getByText('New personal best')).toBeVisible();
    expect(screen.getByText('Longest chain')).toBeVisible();
    expect(loadSprintBest()).toBe(4);
  });

  it('retries on a fresh random issue and keeps a previous best', async () => {
    const user = userEvent.setup();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Start game' }));
    expect(screen.getByRole('heading', { name: 'Issue No. 01' })).toBeVisible();
    await user.keyboard('cod{Enter}');
    await user.click(screen.getByRole('button', { name: 'End sprint' }));
    expect(screen.getByText('New personal best')).toBeVisible();
    expect(loadSprintBest()).toBe(1);

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(
      screen.getByRole('heading', {
        name: `Issue No. ${String(SECOND_PUZZLE.id).padStart(2, '0')}`,
      }),
    ).toBeVisible();
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('1:00');
    expect(screen.queryByText('New personal best')).not.toBeInTheDocument();
    expect(screen.getByText(/next \+0/)).toBeVisible();
    expect(screen.getByText(/Type or tap letters/)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'End sprint' }));
    expect(
      screen.getByRole('heading', { name: 'Sprint complete' }),
    ).toBeVisible();
    expect(screen.queryByText('New personal best')).not.toBeInTheDocument();
    expect(loadSprintBest()).toBe(1);
  });

  it('advances to a harder issue after five words without resetting the clock', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const nextIssue = pickNextStagePuzzle(PUZZLES, FIRST_PUZZLE, () => 0);
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Start game' }));
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:50');

    for (const word of FIRST_PUZZLE.answers.slice(0, 5)) {
      submitGuess(word);
    }

    expect(
      screen.getByRole('heading', {
        name: `Issue No. ${String(nextIssue.id).padStart(2, '0')}`,
      }),
    ).toBeVisible();
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:50');
    expect(screen.getByText('Stage 2')).toBeVisible();
    expect(screen.getByText('0 / 5 words to next issue')).toBeVisible();
    expect(
      screen.getByText(/Issue cleared — next up: Issue No\./),
    ).toBeVisible();
    expect(screen.getByText('0 words')).toBeVisible();
    expect(screen.getByText('Words you find will collect here.')).toBeVisible();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:49');

    fireEvent.click(screen.getByRole('button', { name: 'End sprint' }));

    const results = screen.getByRole('region', { name: 'Sprint complete' });
    expect(within(results).getByText('Words found')).toBeVisible();
    expect(
      within(results).getByText('Words found').closest('div'),
    ).toHaveTextContent('5');
  });

  it('announces warnings and finishes when the clock reaches zero', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    vi.spyOn(Math, 'random').mockReturnValue(0);
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Start game' }));

    act(() => {
      vi.advanceTimersByTime(30000);
    });
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:30');
    expect(screen.getByText('30 seconds remaining.')).toBeVisible();

    act(() => {
      vi.advanceTimersByTime(20000);
    });
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:10');
    expect(screen.getByText('10 seconds remaining.')).toBeVisible();

    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(
      screen.getByRole('heading', { name: 'Sprint complete' }),
    ).toBeVisible();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
    expect(screen.getByText('Final score')).toBeVisible();
    expect(screen.getByText('Sprint complete. Final score 0.')).toBeVisible();
    expect(loadSprintBest()).toBe(0);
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
    ).toHaveTextContent('0:50');

    const helpButton = screen.getByRole('button', { name: 'How to play' });
    helpButton.focus();
    fireEvent.click(helpButton);

    expect(screen.getByRole('dialog', { name: 'How to play' })).toBeVisible();
    expect(screen.getByRole('dialog')).toHaveFocus();

    fireEvent.keyDown(window, { key: 'c' });
    expect(getWordDisplay()).toHaveTextContent('Type or tap letters');

    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('0:40');

    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(helpButton).toHaveFocus();

    fireEvent.keyDown(window, { key: 'c' });
    expect(getWordDisplay()).toHaveTextContent('C');
  });
});
