import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { IssueHeader } from './IssueHeader';

describe('IssueHeader', () => {
  it('shows free-play controls and handles their actions', async () => {
    const user = userEvent.setup();
    const onStartSprint = vi.fn();
    const onRequestNext = vi.fn();
    render(
      <IssueHeader
        difficultyLabel="Standard"
        isSprint={false}
        onRequestNext={onRequestNext}
        onStartSprint={onStartSprint}
        puzzleNumber={5}
        wordCount={70}
      />,
    );

    expect(screen.getByText(/Free play/)).toBeVisible();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Issue No. 05' }),
    ).toBeVisible();
    expect(screen.getByText(/Standard/)).toBeVisible();
    expect(screen.getByText(/70/)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Sprint' }));
    await user.click(screen.getByRole('button', { name: 'Next issue' }));

    expect(onStartSprint).toHaveBeenCalledTimes(1);
    expect(onRequestNext).toHaveBeenCalledTimes(1);
  });

  it('hides free-play controls during a sprint', () => {
    render(
      <IssueHeader
        difficultyLabel="Deep"
        isSprint
        onRequestNext={vi.fn()}
        onStartSprint={vi.fn()}
        puzzleNumber={12}
        wordCount={120}
      />,
    );

    expect(screen.getByText(/Sprint/)).toBeVisible();
    expect(
      screen.queryByRole('button', { name: 'Next issue' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sprint' })).toBeNull();
  });
});
