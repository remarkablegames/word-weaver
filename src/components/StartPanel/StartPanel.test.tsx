import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { StartPanel } from './StartPanel';

describe('StartPanel', () => {
  it('shows the clock, personal best, and starts the game', async () => {
    const user = userEvent.setup();
    const onStart = vi.fn();

    render(<StartPanel bestScore={9} onStart={onStart} />);

    expect(screen.getByText('One minute')).toBeVisible();
    expect(
      screen.getByRole('heading', {
        name: 'Sixty seconds. One random puzzle.',
      }),
    ).toBeVisible();
    expect(screen.getByText('Clock')).toBeVisible();
    expect(screen.getByText('1:00')).toBeVisible();
    expect(screen.getByText('Personal best')).toBeVisible();
    expect(screen.getByText('9')).toBeVisible();
    expect(screen.getByText(/Find five words/)).toBeVisible();
    expect(screen.getByText(/no pause/)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Start game' }));
    expect(onStart).toHaveBeenCalledTimes(1);
  });
});
