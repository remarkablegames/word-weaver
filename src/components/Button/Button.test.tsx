import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { playHoverSound } from 'src/services/sound';

import { Button } from './Button';

vi.mock('src/services/sound', () => ({
  playHoverSound: vi.fn(),
}));

describe('Button', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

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

  it('plays a hover sound for pointer hover and keeps custom handlers', () => {
    const onPointerEnter = vi.fn();
    render(<Button onPointerEnter={onPointerEnter}>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });

    fireEvent.pointerEnter(button, { pointerType: 'mouse' });
    expect(playHoverSound).toHaveBeenCalledTimes(1);
    expect(onPointerEnter).toHaveBeenCalledTimes(1);

    fireEvent.pointerEnter(button, { pointerType: 'touch' });
    expect(playHoverSound).toHaveBeenCalledTimes(1);
    expect(onPointerEnter).toHaveBeenCalledTimes(2);
  });

  it('does not play a hover sound for disabled buttons', () => {
    render(<Button disabled>Disabled</Button>);
    fireEvent.pointerEnter(screen.getByRole('button', { name: 'Disabled' }), {
      pointerType: 'mouse',
    });

    expect(playHoverSound).not.toHaveBeenCalled();
  });
});
