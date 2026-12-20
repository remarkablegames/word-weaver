import { useEffect } from 'react';

export interface StartKeyboardOptions {
  disabled?: boolean;
  onStart: () => void;
}

function isInteractiveTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    target.closest(
      'a[href], button, input, select, textarea, [role="button"], [role="link"], [contenteditable="true"]',
    ) !== null
  );
}

export function useStartKeyboard({
  disabled = false,
  onStart,
}: StartKeyboardOptions) {
  useEffect(() => {
    if (disabled) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.isComposing ||
        (event.key !== 'Enter' && event.key !== ' ')
      ) {
        return;
      }

      if (isInteractiveTarget(event.target)) {
        return;
      }

      event.preventDefault();
      onStart();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [disabled, onStart]);
}
