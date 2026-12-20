import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ResultsPanel } from './ResultsPanel';

describe('ResultsPanel', () => {
  it('shows results, a new-best badge, and the retry action', async () => {
    const user = userEvent.setup();
    const onTryAgain = vi.fn();

    render(
      <ResultsPanel
        bestScore={12}
        isNewBest
        longestChain={3}
        onTryAgain={onTryAgain}
        score={12}
        wordsFound={5}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Game complete' }),
    ).toBeVisible();
    expect(screen.getByText('New personal best')).toBeVisible();
    expect(screen.getByText('Words found')).toBeVisible();
    expect(screen.getByText('Longest chain')).toBeVisible();
    expect(screen.getByText('5')).toBeVisible();
    expect(screen.getByText('3')).toBeVisible();
    expect(
      screen.getByText(
        'Every game starts with 30 seconds and a fresh random puzzle.',
      ),
    ).toBeVisible();

    expect(screen.getByText('or press Space / Enter')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onTryAgain).toHaveBeenCalledTimes(1);
  });

  it('omits the new-best badge when not a personal best', () => {
    render(
      <ResultsPanel
        bestScore={20}
        isNewBest={false}
        longestChain={1}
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
