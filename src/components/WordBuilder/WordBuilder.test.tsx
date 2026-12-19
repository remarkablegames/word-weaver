import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { WordBuilder } from './WordBuilder';

const BASE_PROPS = {
  letterOrder: 'cdeklow',
  input: '',
  message: null,
  inputError: false,
  onLetter: vi.fn(),
  onBackspace: vi.fn(),
  onClear: vi.fn(),
  onShuffle: vi.fn(),
  onSubmit: vi.fn(),
  onReveal: vi.fn(),
};

describe('WordBuilder', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the empty free-play builder and handles controls', async () => {
    const user = userEvent.setup();
    render(<WordBuilder {...BASE_PROPS} mode="free" />);

    expect(screen.getByText(/Type or tap letters/)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Add word' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Undo last letter' }),
    ).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Shuffle' })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Add letter C' }));
    expect(BASE_PROPS.onLetter).toHaveBeenCalledWith('c');

    const order = screen
      .getAllByRole('button')
      .filter((button) => button.hasAttribute('data-letter-tile'))
      .map((button) => button.getAttribute('aria-label'));
    expect(order).toHaveLength(7);

    await user.click(screen.getByRole('button', { name: 'Shuffle' }));
    expect(BASE_PROPS.onShuffle).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Reveal a word' }));
    expect(BASE_PROPS.onReveal).toHaveBeenCalledTimes(1);
  });

  it('shows input, used tiles, messages, and enabled actions', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <WordBuilder
        {...BASE_PROPS}
        input="cde"
        inputError
        message={{ id: 1, tone: 'error', text: 'Not in the word list.' }}
        mode="free"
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
        mode="free"
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Woven!');

    rerender(
      <WordBuilder
        {...BASE_PROPS}
        input=""
        message={{ id: 3, tone: 'info', text: 'Already found.' }}
        mode="free"
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Already found.');
  });

  it('renders sprint mode without reveal controls', () => {
    render(
      <WordBuilder
        {...BASE_PROPS}
        input="c"
        message={null}
        mode="sprint"
        onReveal={undefined}
      />,
    );

    expect(
      screen.queryByRole('button', { name: 'Reveal a word' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/Stuck\?/)).not.toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Your word' })).toHaveTextContent(
      'C',
    );
  });
});
