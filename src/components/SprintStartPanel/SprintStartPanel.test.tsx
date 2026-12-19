import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { SprintStartPanel } from './SprintStartPanel';

describe('SprintStartPanel', () => {
  it('shows the clock, personal best, and starts the sprint', async () => {
    const user = userEvent.setup();
    const onStart = vi.fn();

    render(<SprintStartPanel bestScore={9} onStart={onStart} />);

    expect(screen.getByText('One minute')).toBeVisible();
    expect(
      screen.getByRole('heading', {
        name: 'Sixty seconds. One random issue.',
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
