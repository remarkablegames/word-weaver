import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Button } from './Button';

describe('Button', () => {
  it('renders primary variant with text and icon', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button variant="primary" onClick={onClick}>
        Save
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeVisible();
    expect(button).toHaveClass('bg-ink');
    expect(button).toHaveClass('text-paper');
    expect(button).toHaveClass('cursor-pointer');

    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('applies secondary variant styles', () => {
    render(<Button variant="secondary">Clear</Button>);
    const button = screen.getByRole('button', { name: 'Clear' });
    expect(button).toHaveClass('border-ink/20');
    expect(button).not.toHaveClass('bg-ink');
  });

  it('applies ghost variant styles', () => {
    render(<Button variant="ghost">End game</Button>);
    const button = screen.getByRole('button', { name: 'End game' });
    expect(button).toHaveClass('text-ink-muted');
    expect(button).toHaveClass('hover:text-accent');
  });

  it('applies icon variant styles', () => {
    render(<Button variant="icon" aria-label="Close" />);
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toHaveClass('rounded-full');
    expect(button).toHaveClass('p-1.5');
  });

  it('sets disabled state and cursor-not-allowed', () => {
    render(<Button disabled>Disabled</Button>);
    const button = screen.getByRole('button', { name: 'Disabled' });
    expect(button).toBeDisabled();
    expect(button).toHaveClass('disabled:cursor-not-allowed');
  });

  it('defaults to type button', () => {
    render(<Button>Primary</Button>);
    expect(screen.getByRole('button', { name: 'Primary' })).toHaveAttribute(
      'type',
      'button',
    );
  });
});
