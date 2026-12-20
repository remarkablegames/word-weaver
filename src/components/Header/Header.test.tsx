import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Header } from './Header';

describe('Header', () => {
  it('shows the masthead and opens help outside a round', async () => {
    const user = userEvent.setup();
    const onEnd = vi.fn();
    const onOpenHelp = vi.fn();
    render(<Header isRunning={false} onEnd={onEnd} onOpenHelp={onOpenHelp} />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Word Weaver' }),
    ).toBeVisible();
    expect(
      screen.getByText('Arrange the letters. Every word counts.'),
    ).toBeVisible();

    const instructions = screen.getByRole('button', { name: 'Instructions' });
    expect(instructions).not.toHaveClass('hidden');
    expect(
      screen.queryByRole('button', { name: 'End game' }),
    ).not.toBeInTheDocument();

    await user.click(instructions);
    expect(onOpenHelp).toHaveBeenCalledTimes(1);
    expect(onEnd).not.toHaveBeenCalled();
  });

  it('swaps Instructions for End game on mobile during a round', async () => {
    const user = userEvent.setup();
    const onEnd = vi.fn();
    const onOpenHelp = vi.fn();
    render(<Header isRunning onEnd={onEnd} onOpenHelp={onOpenHelp} />);

    const instructions = screen.getByRole('button', { name: 'Instructions' });
    expect(instructions).toHaveClass('max-sm:hidden');

    const endButton = screen.getByRole('button', { name: 'End game' });
    expect(endButton).toBeVisible();
    expect(endButton).toHaveClass('sm:hidden');

    await user.click(endButton);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onOpenHelp).not.toHaveBeenCalled();
  });
});
