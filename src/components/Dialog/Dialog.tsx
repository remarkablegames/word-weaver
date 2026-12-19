import { useEffect, useId, useRef } from 'react';
import { Icon } from 'src/components/Icon';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface DialogProps {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}

export function Dialog({ children, onClose, title }: DialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const panel = panelRef.current;

    // v8 ignore next 3
    if (panel === null) {
      return undefined;
    }

    const previouslyFocused = document.activeElement as HTMLElement;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';
    panel.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused.focus();
    };
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key !== 'Tab') {
      return;
    }

    const focusables = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    );
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey) {
      if (document.activeElement === first) {
        event.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className="bg-ink/45 fixed inset-0 z-50 flex items-end justify-center p-4 backdrop-blur-[1px] sm:items-center dark:bg-black/65"
      onClick={onClose}
    >
      <div
        aria-labelledby={titleId}
        aria-modal="true"
        className="animate-rise border-ink bg-paper-raised text-ink dark:border-cream dark:bg-night-raised dark:text-cream max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-sm border-2 shadow-[6px_6px_0_0_var(--color-accent)] motion-reduce:animate-none dark:shadow-[6px_6px_0_0_var(--color-accent-bright)]"
        onClick={(event) => {
          event.stopPropagation();
        }}
        onKeyDown={handleKeyDown}
        ref={panelRef}
        role="dialog"
        tabIndex={-1}
      >
        <div className="border-rule dark:border-rule-dark flex items-start justify-between gap-4 border-b px-5 py-4 sm:px-6">
          <h2
            className="font-serif text-2xl font-semibold tracking-tight"
            id={titleId}
          >
            {title}
          </h2>
          <button
            aria-label="Close dialog"
            className="text-ink-muted hover:bg-rule/60 hover:text-ink dark:text-cream-muted dark:hover:bg-rule-dark/60 dark:hover:text-cream mt-0.5 -mr-1 cursor-pointer rounded-full p-1.5 transition-colors"
            onClick={onClose}
            type="button"
          >
            <Icon name="close" className="size-5" />
          </button>
        </div>
        <div className="px-5 py-5 sm:px-6">{children}</div>
      </div>
    </div>
  );
}
