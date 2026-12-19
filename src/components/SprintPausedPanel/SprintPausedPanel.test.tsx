import { render, screen } from '@testing-library/react';

import { SprintPausedPanel } from './SprintPausedPanel';

describe('SprintPausedPanel', () => {
  it('shows the paused message', () => {
    render(<SprintPausedPanel />);

    expect(screen.getByText('Sprint paused')).toBeVisible();
    expect(
      screen.getByRole('heading', { name: 'Clock stopped.' }),
    ).toBeVisible();
    expect(screen.getByText(/Resume from the controls above/)).toBeVisible();
  });
});
