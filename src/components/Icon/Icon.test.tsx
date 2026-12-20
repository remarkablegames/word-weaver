import { render } from '@testing-library/react';

import { Icon } from './Icon';

describe('Icon', () => {
  it('renders a decorative lucide svg with default and custom sizes', () => {
    const { container, rerender } = render(<Icon name="close" />);
    const svg = container.querySelector('svg');

    expect(svg).toBeVisible();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('stroke-width', '1.8');
    expect(svg).toHaveClass('lucide-x', 'size-4');

    rerender(<Icon className="size-6" name="clock" />);
    expect(container.querySelector('svg')).toHaveClass(
      'lucide-clock',
      'size-6',
    );
  });
});
