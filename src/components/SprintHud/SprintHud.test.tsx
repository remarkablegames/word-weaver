import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { SprintHud } from './SprintHud';

describe('SprintHud', () => {
  it('shows running stats and handles pause and end', async () => {
    const user = userEvent.setup();
    const onPause = vi.fn();
    const onResume = vi.fn();
    const onEnd = vi.fn();

    render(
      <SprintHud
        bestScore={9}
        chain={2}
        onEnd={onEnd}
        onPause={onPause}
        onResume={onResume}
        remainingMs={65000}
        score={4}
        status="running"
      />,
    );

    const timer = screen.getByRole('timer', { name: 'Time remaining' });
    expect(timer).toBeVisible();
    expect(timer).toHaveTextContent('1:05');
    expect(timer).toHaveClass('text-ink');
    expect(screen.getByText(/next \+2/)).toBeVisible();
    expect(screen.getByText('Best')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Pause sprint' }));
    expect(onPause).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'End sprint' }));
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('shows paused state in the final stretch and handles resume', async () => {
    const user = userEvent.setup();
    const onResume = vi.fn();

    render(
      <SprintHud
        bestScore={0}
        chain={7}
        onEnd={vi.fn()}
        onPause={vi.fn()}
        onResume={onResume}
        remainingMs={5000}
        score={22}
        status="paused"
      />,
    );

    const timer = screen.getByRole('timer', { name: 'Time remaining' });
    expect(timer).toHaveTextContent('0:05');
    expect(timer).toHaveClass('text-accent');
    expect(screen.getByText(/next \+5/)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Resume sprint' }));
    expect(onResume).toHaveBeenCalledTimes(1);
  });
});
