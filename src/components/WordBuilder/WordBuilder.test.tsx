import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { playHoverSound } from 'src/services/sound';

import { WordBuilder } from './WordBuilder';

vi.mock('src/services/sound', () => ({
  playHoverSound: vi.fn(),
}));

const BASE_PROPS = {
  letterOrder: 'cdeklow',
  input: '',
  message: null,
  inputError: false,
  onLetter: vi.fn(),
  onBackspace: vi.fn(),
  onClear: vi.fn(),
  onNewLetters: vi.fn(),
  onShuffle: vi.fn(),
  onSubmit: vi.fn(),
};

describe('WordBuilder', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the empty builder and handles controls', async () => {
    const user = userEvent.setup();
    render(<WordBuilder {...BASE_PROPS} />);

    expect(screen.getByText(/Type or tap letters/)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Add word' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Undo last letter' }),
    ).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Shuffle' })).toBeEnabled();
    expect(
      screen.getByRole('button', { name: 'New letters −3s' }),
    ).toBeEnabled();
    expect(screen.getByText('or press Space')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Add letter C' }));
    expect(BASE_PROPS.onLetter).toHaveBeenCalledWith('c');

    const order = screen
      .getAllByRole('button')
      .filter((button) => button.hasAttribute('data-letter-tile'))
      .map((button) => button.getAttribute('aria-label'));
    expect(order).toHaveLength(7);
    expect(
      screen.queryByRole('button', { name: 'Reveal a word' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/Stuck\?/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Shuffle' }));
    expect(BASE_PROPS.onShuffle).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'New letters −3s' }));
    expect(BASE_PROPS.onNewLetters).toHaveBeenCalledTimes(1);
  });

  it('shows input, used tiles, messages, and enabled actions', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <WordBuilder
        {...BASE_PROPS}
        input="cde"
        inputError
        message={{ id: 1, tone: 'error', text: 'Not in the word list.' }}
      />,
    );

    expect(screen.getByText('CDE')).toBeVisible();
    const wordGroup = screen.getByRole('group', { name: 'Your word' });
    expect(wordGroup).toHaveClass('animate-shake');

    const usedTile = screen.getByRole('button', { name: 'C, already used' });
    expect(usedTile).toHaveAttribute('aria-disabled', 'true');
    await user.click(usedTile);
    expect(BASE_PROPS.onLetter).toHaveBeenCalledWith('c');

    const unusedTile = screen.getByRole('button', { name: 'Add letter L' });
    expect(unusedTile).toHaveAttribute('aria-disabled', 'false');
    await user.click(unusedTile);
    expect(BASE_PROPS.onLetter).toHaveBeenCalledWith('l');

    expect(screen.getByRole('status')).toHaveTextContent(
      'Not in the word list.',
    );

    await user.click(screen.getByRole('button', { name: 'Add word' }));
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    await user.click(screen.getByRole('button', { name: 'Undo last letter' }));
    expect(BASE_PROPS.onSubmit).toHaveBeenCalledTimes(1);
    expect(BASE_PROPS.onClear).toHaveBeenCalledTimes(1);
    expect(BASE_PROPS.onBackspace).toHaveBeenCalledTimes(1);

    rerender(
      <WordBuilder
        {...BASE_PROPS}
        input=""
        message={{ id: 2, tone: 'success', text: 'Woven!' }}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Woven!');

    rerender(
      <WordBuilder
        {...BASE_PROPS}
        input=""
        message={{ id: 3, tone: 'info', text: 'Already found.' }}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Already found.');
  });

  it('plays a hover sound for unused tiles but not used tiles or touch', () => {
    render(<WordBuilder {...BASE_PROPS} input="c" />);
    const usedTile = screen.getByRole('button', { name: 'C, already used' });
    const unusedTile = screen.getByRole('button', { name: 'Add letter D' });

    fireEvent.pointerEnter(usedTile, { pointerType: 'mouse' });
    expect(playHoverSound).not.toHaveBeenCalled();

    fireEvent.pointerEnter(unusedTile, { pointerType: 'mouse' });
    expect(playHoverSound).toHaveBeenCalledTimes(1);

    fireEvent.pointerEnter(unusedTile, { pointerType: 'touch' });
    expect(playHoverSound).toHaveBeenCalledTimes(1);
  });
});
