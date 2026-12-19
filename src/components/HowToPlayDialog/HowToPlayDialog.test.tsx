import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { HowToPlayDialog } from './HowToPlayDialog';

describe('HowToPlayDialog', () => {
  it('shows the sprint rules and closes with the confirmation button', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<HowToPlayDialog onClose={onClose} />);

    expect(screen.getByRole('dialog', { name: 'How to play' })).toBeVisible();
    expect(screen.getByText(/seven letters in one minute/)).toBeVisible();
    expect(screen.getByText('Scoring')).toBeVisible();
    expect(screen.getByText('Sprint')).toBeVisible();
    expect(screen.getByText(/Find 5 words/)).toBeVisible();
    expect(screen.getByText(/There is no pause/)).toBeVisible();
    expect(screen.getByText('Keyboard')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Got it' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
