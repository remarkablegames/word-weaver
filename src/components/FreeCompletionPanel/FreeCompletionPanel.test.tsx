import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { FreeCompletionPanel } from './FreeCompletionPanel';

describe('FreeCompletionPanel', () => {
  it('celebrates a perfect issue and advances', async () => {
    const user = userEvent.setup();
    const onNextIssue = vi.fn();

    render(
      <FreeCompletionPanel
        foundCount={5}
        maxScore={17}
        onNextIssue={onNextIssue}
        revealedCount={0}
        score={17}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Every word woven.' }),
    ).toBeVisible();
    expect(
      screen.getByText('Perfect issue — not a single hint used.'),
    ).toBeVisible();
    expect(screen.getByText('Found')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Next issue' }));
    expect(onNextIssue).toHaveBeenCalledTimes(1);
  });

  it('shows revealed counts without the perfect note', () => {
    render(
      <FreeCompletionPanel
        foundCount={3}
        maxScore={17}
        onNextIssue={vi.fn()}
        revealedCount={2}
        score={9}
      />,
    );

    expect(screen.queryByText(/Perfect issue/)).not.toBeInTheDocument();
    expect(screen.getByText('Revealed')).toBeVisible();
    expect(screen.getByText('2')).toBeVisible();
  });
});
