import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  Clock,
  Delete,
  LogOut,
  Play,
  RefreshCw,
  Shuffle,
  X,
} from 'lucide-react';

export type IconName =
  | 'arrowRight'
  | 'backspace'
  | 'clock'
  | 'close'
  | 'play'
  | 'refresh'
  | 'shuffle'
  | 'stop';

export interface IconProps {
  name: IconName;
  className?: string;
}

const ICONS: Record<IconName, LucideIcon> = {
  arrowRight: ArrowRight,
  backspace: Delete,
  clock: Clock,
  close: X,
  play: Play,
  refresh: RefreshCw,
  shuffle: Shuffle,
  stop: LogOut,
};

export function Icon({ name, className = 'size-4' }: IconProps) {
  const IconComponent = ICONS[name];

  return (
    <IconComponent
      aria-hidden="true"
      className={className}
      focusable="false"
      strokeWidth={1.8}
    />
  );
}
