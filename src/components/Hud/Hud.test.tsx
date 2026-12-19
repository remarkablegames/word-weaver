import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Hud } from './Hud';

describe('Hud', () => {
  it('shows running stats and handles ending the game', async () => {
    const user = userEvent.setup();
    const onEnd = vi.fn();

    render(
      <Hud
        bestScore={9}
        chain={2}
        onEnd={onEnd}
        remainingMs={45000}
        score={4}
      />,
    );

    const timer = screen.getByRole('timer', { name: 'Time remaining' });
    expect(timer).toBeVisible();
    expect(timer).toHaveTextContent('0:45');
    expect(timer).toHaveClass('text-ink');
    expect(screen.getByText(/next \+2/)).toBeVisible();
    expect(screen.getByText('Best')).toBeVisible();
    expect(screen.getByText('9')).toBeVisible();
    expect(screen.getByText('Valid words add time.')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'End game' }));
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('highlights the final stretch and caps the next momentum bonus', () => {
    render(
      <Hud
        bestScore={0}
        chain={7}
        onEnd={vi.fn()}
        remainingMs={5000}
        score={22}
      />,
    );

    const timer = screen.getByRole('timer', { name: 'Time remaining' });
    expect(timer).toHaveTextContent('0:05');
    expect(timer).toHaveClass('text-accent');
    expect(screen.getByText(/next \+5/)).toBeVisible();
  });
});
