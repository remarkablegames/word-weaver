import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { NextIssueDialog } from './NextIssueDialog';

describe('NextIssueDialog', () => {
  it('explains the current progress and handles both choices', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const onConfirm = vi.fn();

    render(
      <NextIssueDialog
        onCancel={onCancel}
        onConfirm={onConfirm}
        puzzleNumber={7}
      />,
    );

    expect(
      screen.getByRole('dialog', { name: 'Move to the next issue?' }),
    ).toBeVisible();
    expect(screen.getByText(/Issue No\. 07/)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Keep playing' }));
    expect(onCancel).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Next issue' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
