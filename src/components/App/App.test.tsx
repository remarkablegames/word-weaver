import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PUZZLES } from 'src/data/puzzles';
import { saveProgress } from 'src/services/storage';
import type { WordSource } from 'src/types/game';

import { App } from '.';

const FIRST_PUZZLE = PUZZLES[0];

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

function buildDiscoveries(source: WordSource) {
  const discoveries: Record<string, WordSource> = {};

  for (const word of FIRST_PUZZLE.answers) {
    discoveries[word] = source;
  }

  return discoveries;
}

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('plays free play with keyboard, tiles, feedback, shuffle, and reveal', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Word Weaver' }),
    ).toBeVisible();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Issue No. 01' }),
    ).toBeVisible();
    expect(screen.getByText(/Free play/)).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Score' })).toBeVisible();
    expect(screen.getByText('Ledger')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Reveal a word' })).toBeVisible();

    await user.keyboard('cod');
    expect(getWordDisplay()).toHaveTextContent('COD');
    await user.keyboard('{Backspace}');
    expect(getWordDisplay()).toHaveTextContent('CO');
    await user.keyboard('{Escape}');
    expect(screen.getByText(/Type or tap letters/)).toBeVisible();

    await user.keyboard('cod{Enter}');
    expect(screen.getByText('Woven! +1 point.')).toBeVisible();
    expect(
      screen.getByRole('progressbar', { name: 'Score progress' }),
    ).toHaveAttribute('aria-valuenow', '1');
    expect(
      screen.getByRole('list', { name: 'Ledger words' }),
    ).toHaveTextContent('cod');

    await user.click(screen.getByRole('button', { name: 'Add letter C' }));
    expect(getWordDisplay()).toHaveTextContent('C');
    await user.click(screen.getByRole('button', { name: 'C, already used' }));
    expect(screen.getByText('C is already in your word.')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Add letter O' }));
    await user.click(screen.getByRole('button', { name: 'Add letter D' }));
    await user.click(screen.getByRole('button', { name: 'Add letter E' }));
    expect(getWordDisplay()).toHaveTextContent('CODE');
    await user.keyboard('{Enter}');
    expect(screen.getByText('Woven! +2 points.')).toBeVisible();
    expect(
      screen.getByRole('progressbar', { name: 'Score progress' }),
    ).toHaveAttribute('aria-valuenow', '3');

    await user.keyboard('z');
    expect(screen.getByText('There is no Z tile in this issue.')).toBeVisible();

    await user.keyboard('kel{Enter}');
    expect(screen.getByText('Not in the word list. Try again.')).toBeVisible();
    expect(getWordDisplay()).toHaveTextContent('KEL');
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByText(/Type or tap letters/)).toBeVisible();

    const beforeShuffle = getTileLabels();
    await user.click(screen.getByRole('button', { name: 'Shuffle' }));
    expect(getTileLabels()).not.toEqual(beforeShuffle);

    await user.click(screen.getByRole('button', { name: 'Reveal a word' }));
    expect(
      screen.getByText('Revealed WEDLOCK (7 letters) for no points.'),
    ).toBeVisible();
    expect(screen.getByText('wedlock')).toBeVisible();
    expect(screen.getByText('hint')).toBeVisible();
    expect(screen.getByText('3 words')).toBeVisible();
    expect(
      screen.getByRole('progressbar', { name: 'Score progress' }),
    ).toHaveAttribute('aria-valuenow', '3');
  });

  it('restores saved progress without restoring transient input or messages', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.keyboard('cod{Enter}');
    expect(
      screen.getByRole('progressbar', { name: 'Score progress' }),
    ).toHaveAttribute('aria-valuenow', '1');
    await user.keyboard('ke');
    expect(getWordDisplay()).toHaveTextContent('KE');

    unmount();
    render(<App />);

    expect(
      screen.getByRole('progressbar', { name: 'Score progress' }),
    ).toHaveAttribute('aria-valuenow', '1');
    expect(
      screen.getByRole('list', { name: 'Ledger words' }),
    ).toHaveTextContent('cod');
    expect(screen.getByText(/Type or tap letters/)).toBeVisible();
    expect(screen.queryByText('Woven! +1 point.')).not.toBeInTheDocument();
  });

  it('advances immediately when untouched and confirms partial progress', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(screen.getByRole('button', { name: 'Next issue' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Issue No. 02' }),
    ).toBeVisible();

    unmount();
    window.localStorage.clear();
    saveProgress({
      puzzleIndex: 0,
      discoveries: { [FIRST_PUZZLE.answers[0]]: 'found' },
      revealsUsed: 0,
    });
    render(<App />);

    expect(screen.getByText('1 word')).toBeVisible();
    expect(
      screen.getByRole('progressbar', { name: 'Score progress' }),
    ).toHaveAttribute('aria-valuenow', '1');

    await user.click(screen.getByRole('button', { name: 'Next issue' }));
    const dialog = screen.getByRole('dialog', {
      name: 'Move to the next issue?',
    });
    expect(within(dialog).getByText(/Issue No\. 01/)).toBeVisible();

    await user.click(
      within(dialog).getByRole('button', { name: 'Keep playing' }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Issue No. 01' }),
    ).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Next issue' }));
    const confirmDialog = screen.getByRole('dialog', {
      name: 'Move to the next issue?',
    });
    await user.click(
      within(confirmDialog).getByRole('button', { name: 'Next issue' }),
    );

    expect(
      screen.getByRole('heading', { level: 2, name: 'Issue No. 02' }),
    ).toBeVisible();
    expect(
      screen.getByRole('progressbar', { name: 'Score progress' }),
    ).toHaveAttribute('aria-valuenow', '0');
  });

  it('shows the completion panel and advances from a complete issue', async () => {
    const user = userEvent.setup();
    saveProgress({
      puzzleIndex: 0,
      discoveries: buildDiscoveries('found'),
      revealsUsed: 0,
    });
    render(<App />);

    expect(
      screen.getByRole('heading', { name: 'Every word woven.' }),
    ).toBeVisible();
    expect(
      screen.getByText('Perfect issue — not a single hint used.'),
    ).toBeVisible();
    expect(
      screen.queryByRole('group', { name: 'Your word' }),
    ).not.toBeInTheDocument();

    const buttons = screen.getAllByRole('button', { name: 'Next issue' });
    const headerNext = buttons.at(0);
    expect(buttons).toHaveLength(2);
    expect(headerNext).toBeDefined();
    if (headerNext !== undefined) {
      await user.click(headerNext);
    }

    expect(
      screen.getByRole('heading', { level: 2, name: 'Issue No. 02' }),
    ).toBeVisible();
    expect(
      screen.queryByRole('heading', { name: 'Every word woven.' }),
    ).not.toBeInTheDocument();
  });

  it('opens help in free play without leaking keyboard input', async () => {
    const user = userEvent.setup();
    render(<App />);

    const helpButton = screen.getByRole('button', { name: 'How to play' });
    helpButton.focus();
    await user.click(helpButton);

    expect(screen.getByRole('dialog', { name: 'How to play' })).toBeVisible();
    expect(screen.getByRole('dialog')).toHaveFocus();

    await user.keyboard('c');
    expect(getWordDisplay()).toHaveTextContent('Type or tap letters');

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(helpButton).toHaveFocus();
    expect(getWordDisplay()).toHaveTextContent('Type or tap letters');
  });

  it('runs a full sprint without altering free-play progress', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.keyboard('cod{Enter}');
    expect(
      screen.getByRole('progressbar', { name: 'Score progress' }),
    ).toHaveAttribute('aria-valuenow', '1');

    await user.click(screen.getByRole('button', { name: 'Sprint' }));
    expect(
      screen.queryByRole('button', { name: 'Sprint' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('2:00');
    expect(screen.getByText('Sprint ledger')).toBeVisible();
    expect(
      screen.queryByRole('button', { name: 'Reveal a word' }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/next \+0/)).toBeVisible();

    await user.keyboard('code{Enter}');
    expect(screen.getByText('Woven! CODE: +2 points.')).toBeVisible();
    expect(screen.getByText(/next \+1/)).toBeVisible();

    await user.keyboard('cel{Enter}');
    expect(
      screen.getByText('Woven! CEL: +1 point, +1 momentum.'),
    ).toBeVisible();
    expect(screen.getByText(/next \+2/)).toBeVisible();
    expect(
      screen.getByRole('list', { name: 'Sprint ledger words' }),
    ).toHaveTextContent('code');

    await user.keyboard('kel{Enter}');
    expect(screen.getByText('Not in the word list. Try again.')).toBeVisible();
    expect(screen.getByText(/next \+0/)).toBeVisible();
    await user.keyboard('{Escape}');

    await user.click(screen.getByRole('button', { name: 'Pause sprint' }));
    expect(
      screen.getByRole('heading', { name: 'Clock stopped.' }),
    ).toBeVisible();
    await user.keyboard('c');
    await user.click(screen.getByRole('button', { name: 'Resume sprint' }));
    expect(screen.getByText(/Type or tap letters/)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'How to play' }));
    const helpDialog = screen.getByRole('dialog', { name: 'How to play' });
    expect(helpDialog).toBeVisible();
    await user.click(
      within(helpDialog).getByRole('button', { name: 'Got it' }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Clock stopped.' }),
    ).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'How to play' }));
    expect(screen.getByRole('dialog', { name: 'How to play' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(
      screen.getByRole('heading', { name: 'Clock stopped.' }),
    ).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Resume sprint' }));
    await user.click(screen.getByRole('button', { name: 'End sprint' }));

    expect(
      screen.getByRole('heading', { name: 'Sprint complete' }),
    ).toBeVisible();
    expect(screen.getByText('New personal best')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Back to free play' }));
    expect(screen.getByRole('heading', { name: 'Score' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Reveal a word' })).toBeVisible();
    expect(
      screen.getByRole('progressbar', { name: 'Score progress' }),
    ).toHaveAttribute('aria-valuenow', '1');
    expect(
      screen.getByRole('list', { name: 'Ledger words' }),
    ).toHaveTextContent('cod');
  });

  it('retries a sprint and keeps the previous best', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Sprint' }));
    await user.keyboard('cod{Enter}');
    await user.click(screen.getByRole('button', { name: 'End sprint' }));
    expect(screen.getByText('New personal best')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.queryByText('New personal best')).not.toBeInTheDocument();
    expect(
      screen.getByRole('timer', { name: 'Time remaining' }),
    ).toHaveTextContent('2:00');
    expect(screen.getByText(/next \+0/)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'End sprint' }));
    expect(
      screen.getByRole('heading', { name: 'Sprint complete' }),
    ).toBeVisible();
    expect(screen.queryByText('New personal best')).not.toBeInTheDocument();
    const results = screen.getByRole('region', { name: 'Sprint complete' });
    expect(within(results).getByText('Best for this issue')).toBeVisible();
    expect(within(results).getByText('1')).toBeVisible();

    await user.click(
      within(results).getByRole('button', { name: 'Back to free play' }),
    );
    expect(screen.getByRole('heading', { name: 'Score' })).toBeVisible();
  });
});
