import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import { Dialog } from './Dialog';

function DialogHarness() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => {
          setOpen(true);
        }}
        type="button"
      >
        Open dialog
      </button>
      {open && (
        <Dialog
          onClose={() => {
            setOpen(false);
          }}
          title="Test dialog"
        >
          <p>Dialog body</p>
          <button type="button">First action</button>
          <button type="button">Last action</button>
        </Dialog>
      )}
    </>
  );
}

describe('Dialog', () => {
  it('manages focus, scroll lock, keyboard, and closing', async () => {
    const user = userEvent.setup();
    document.body.style.overflow = 'clip';
    render(<DialogHarness />);

    const openButton = screen.getByRole('button', { name: 'Open dialog' });
    openButton.focus();
    await user.click(openButton);

    const dialog = screen.getByRole('dialog', { name: 'Test dialog' });
    expect(dialog).toBeVisible();
    expect(dialog).toHaveFocus();
    expect(document.body.style.overflow).toBe('hidden');

    await user.click(screen.getByText('Dialog body'));
    expect(screen.getByRole('dialog', { name: 'Test dialog' })).toBeVisible();

    const closeButton = screen.getByRole('button', { name: 'Close dialog' });
    const firstAction = screen.getByRole('button', { name: 'First action' });
    const lastAction = screen.getByRole('button', { name: 'Last action' });

    closeButton.focus();
    await user.keyboard('x');
    expect(closeButton).toHaveFocus();

    lastAction.focus();
    await user.tab();
    expect(closeButton).toHaveFocus();

    closeButton.focus();
    await user.tab({ shift: true });
    expect(lastAction).toHaveFocus();

    firstAction.focus();
    await user.tab();
    expect(lastAction).toHaveFocus();

    firstAction.focus();
    await user.tab({ shift: true });
    expect(closeButton).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(openButton).toHaveFocus();
    expect(document.body.style.overflow).toBe('clip');

    document.body.style.overflow = '';
  });

  it('closes on backdrop click and restores focus', async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);

    const openButton = screen.getByRole('button', { name: 'Open dialog' });
    openButton.focus();
    await user.click(openButton);

    const dialog = screen.getByRole('dialog', { name: 'Test dialog' });
    const backdrop = dialog.parentElement;
    expect(backdrop).not.toBeNull();

    if (backdrop !== null) {
      await user.click(backdrop);
    }

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(openButton).toHaveFocus();
    expect(document.body.style.overflow).toBe('');
  });

  it('closes from the header close button', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Dialog onClose={onClose} title="Test dialog">
        <button type="button">Child action</button>
      </Dialog>,
    );

    await user.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
