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
    expect(timer).toHaveClass('sm:text-4xl');
    expect(screen.getByText(/next \+2/)).toBeVisible();
    expect(screen.getByText('Best')).toBeVisible();
    expect(screen.getByText('9')).toBeVisible();
    expect(screen.getByText('Valid words add time.')).toBeVisible();

    const stats = timer.closest('dl');
    expect(stats).toHaveClass(
      'grid-cols-[auto_auto_minmax(0,1fr)]',
      'sm:grid-cols-4',
    );
    expect(stats).not.toHaveClass('pr-14');
    expect(screen.getByText('Best').closest('div')).toHaveClass(
      'hidden',
      'sm:block',
    );

    const footer = screen.getByText('Valid words add time.').closest('div');
    expect(footer).toHaveClass('hidden', 'sm:flex');

    const endButton = screen.getByRole('button', { name: 'End game' });
    expect(endButton).toBeVisible();
    expect(endButton.closest('div')).toBe(footer);

    await user.click(endButton);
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
