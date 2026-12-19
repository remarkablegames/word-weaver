import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { SprintResultsPanel } from './SprintResultsPanel';

describe('SprintResultsPanel', () => {
  it('shows results, a new-best badge, and actions', async () => {
    const user = userEvent.setup();
    const onTryAgain = vi.fn();
    const onBackToFreePlay = vi.fn();

    render(
      <SprintResultsPanel
        bestScore={12}
        isNewBest
        longestChain={3}
        onBackToFreePlay={onBackToFreePlay}
        onTryAgain={onTryAgain}
        score={12}
        wordsFound={5}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Sprint complete' }),
    ).toBeVisible();
    expect(screen.getByText('New personal best')).toBeVisible();
    expect(screen.getByText('Words found')).toBeVisible();
    expect(screen.getByText('Longest chain')).toBeVisible();
    expect(screen.getByText('5')).toBeVisible();
    expect(screen.getByText('3')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    await user.click(screen.getByRole('button', { name: 'Back to free play' }));

    expect(onTryAgain).toHaveBeenCalledTimes(1);
    expect(onBackToFreePlay).toHaveBeenCalledTimes(1);
  });

  it('omits the new-best badge when not a personal best', () => {
    render(
      <SprintResultsPanel
        bestScore={20}
        isNewBest={false}
        longestChain={1}
        onBackToFreePlay={vi.fn()}
        onTryAgain={vi.fn()}
        score={4}
        wordsFound={2}
      />,
    );

    expect(screen.queryByText('New personal best')).not.toBeInTheDocument();
    expect(screen.getByText('20')).toBeVisible();
    expect(screen.getByText('4')).toBeVisible();
  });
});
