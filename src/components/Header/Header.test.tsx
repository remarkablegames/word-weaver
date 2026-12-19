import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Header } from './Header';

describe('Header', () => {
  it('shows the masthead and opens help', async () => {
    const user = userEvent.setup();
    const onOpenHelp = vi.fn();
    render(<Header onOpenHelp={onOpenHelp} />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Word Weaver' }),
    ).toBeVisible();
    expect(
      screen.getByText('Arrange the letters. Every word counts.'),
    ).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Instructions' }));
    expect(onOpenHelp).toHaveBeenCalledTimes(1);
  });
});
