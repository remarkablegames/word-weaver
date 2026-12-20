import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { HowToPlayDialog } from './HowToPlayDialog';

describe('HowToPlayDialog', () => {
  it('shows the game rules and closes with the confirmation button', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<HowToPlayDialog onClose={onClose} />);

    expect(screen.getByRole('dialog', { name: 'Instructions' })).toBeVisible();
    expect(screen.getByText(/before the clock runs out/)).toBeVisible();
    expect(screen.getByText('Scoring')).toBeVisible();
    expect(screen.getByText('Time')).toBeVisible();
    expect(screen.getByText(/starts with 30 seconds/)).toBeVisible();
    expect(screen.getByText(/There is no pause/)).toBeVisible();
    expect(screen.getByText('New letters')).toBeVisible();
    expect(screen.getByText(/Difficulty ramps/)).toBeVisible();
    expect(screen.getByText(/costs 4 seconds/)).toBeVisible();
    expect(screen.getByText(/Click New letters or press Space/)).toBeVisible();
    expect(screen.getByText(/start or try again/)).toBeVisible();
    expect(screen.getByText('Keyboard')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Got it' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
