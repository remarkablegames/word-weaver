import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { StartPanel } from './StartPanel';

describe('StartPanel', () => {
  it('shows the clock, personal best, and starts the game', async () => {
    const user = userEvent.setup();
    const onStart = vi.fn();

    render(<StartPanel bestScore={9} onStart={onStart} />);

    expect(screen.getByText('Timed Puzzle')).toBeVisible();
    expect(
      screen.getByRole('heading', {
        name: 'Find as many words as you can.',
      }),
    ).toBeVisible();
    expect(screen.getByText('Clock')).toBeVisible();
    expect(screen.getByText('0:30')).toBeVisible();
    expect(screen.getByText('Personal best')).toBeVisible();
    expect(screen.getByText('9')).toBeVisible();
    expect(screen.getByText(/Difficulty rises/)).toBeVisible();
    expect(screen.getByText(/Swap in a fresh set of letters/)).toBeVisible();
    expect(screen.getByText('or press Space / Enter')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Start game' }));
    expect(onStart).toHaveBeenCalledTimes(1);
  });
});
