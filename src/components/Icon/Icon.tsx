import type { ReactNode } from 'react';

export type IconName =
  | 'arrowRight'
  | 'backspace'
  | 'bulb'
  | 'clock'
  | 'close'
  | 'pause'
  | 'play'
  | 'shuffle'
  | 'stop';

export interface IconProps {
  name: IconName;
  className?: string;
}

const ICONS: Record<IconName, ReactNode> = {
  arrowRight: <path d="M4 12h15M13 6l6 6-6 6" />,
  backspace: (
    <>
      <path d="M21 6H9l-6 6 6 6h12a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1Z" />
      <path d="m17 9-6 6M11 9l6 6" />
    </>
  ),
  bulb: (
    <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.6 1 1.4 1 2.5h6c0-1.1.3-1.9 1-2.5A6 6 0 0 0 12 3Z" />
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  pause: <path d="M8 5v14M16 5v14" />,
  play: <path d="m8 5 11 7-11 7V5Z" />,
  shuffle: (
    <>
      <path d="M3 7h3.5c4.5 0 7.5 10 12 10H21" />
      <path d="M3 17h3.5c1.6 0 3-1.4 4.3-3.2" />
      <path d="M14.2 10.2C15.4 8.4 16.8 7 18.5 7H21" />
      <path d="m18 4 3 3-3 3M18 14l3 3-3 3" />
    </>
  ),
  stop: <rect x="6" y="6" width="12" height="12" rx="1.5" />,
};

export function Icon({ name, className = 'size-4' }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      focusable="false"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      {ICONS[name]}
    </svg>
  );
}
