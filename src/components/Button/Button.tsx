import { playHoverSound } from 'src/services/sound';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'icon';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const BASE_CLASS =
  'inline-flex items-center justify-center rounded-sm border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent';

function variantClasses(variant: ButtonVariant): string {
  const variants: Record<ButtonVariant, string> = {
    primary: `${BASE_CLASS} gap-2 px-6 py-3 text-sm font-semibold tracking-[0.14em] uppercase border-ink bg-ink text-paper hover:border-accent hover:bg-accent hover:text-on-accent dark:border-cream dark:bg-cream dark:text-night dark:hover:border-accent-bright dark:hover:bg-accent-bright dark:hover:text-night`,
    secondary: `${BASE_CLASS} gap-1.5 px-3 py-2.5 text-sm font-medium border border-ink/20 hover:border-ink hover:bg-paper-raised dark:border-cream/20 dark:hover:border-cream dark:hover:bg-night-raised`,
    ghost: `${BASE_CLASS} gap-1.5 px-3 py-2 text-sm font-medium text-ink-muted hover:text-accent dark:text-cream-muted dark:hover:text-accent-bright`,
    icon: `${BASE_CLASS} gap-0 px-1.5 rounded-full p-1.5 text-ink-muted hover:bg-rule/60 hover:text-ink dark:text-cream-muted dark:hover:bg-rule-dark/60 dark:hover:text-cream`,
  };

  return variants[variant];
}

export function Button({
  variant = 'primary',
  className,
  disabled,
  onPointerEnter,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled}
      onPointerEnter={(event) => {
        if (!disabled && event.pointerType !== 'touch') {
          playHoverSound();
        }

        onPointerEnter?.(event);
      }}
      type={props.type ?? 'button'}
      className={`${variantClasses(variant)} ${className ?? ''}`}
    />
  );
}
