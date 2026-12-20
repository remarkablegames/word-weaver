import { useEffect } from 'react';

export interface GameKeyboardOptions {
  disabled?: boolean;
  onLetter: (letter: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onNewLetters: () => void;
  onShuffle: () => void;
  onSubmit: () => void;
}

function isEditableTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      target.closest('input, textarea, select, [contenteditable="true"]') !==
        null)
  );
}

function isInteractiveTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    target.closest(
      'a[href], button, input, select, textarea, [role="button"], [role="link"], [contenteditable="true"]',
    ) !== null
  );
}

function isLetterTile(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    target.closest('[data-letter-tile]') !== null
  );
}

function blurNonTileControl(target: EventTarget | null) {
  if (
    target instanceof HTMLElement &&
    isInteractiveTarget(target) &&
    !isLetterTile(target)
  ) {
    target.blur();
  }
}

export function useGameKeyboard({
  disabled = false,
  onBackspace,
  onClear,
  onLetter,
  onNewLetters,
  onShuffle,
  onSubmit,
}: GameKeyboardOptions) {
  useEffect(() => {
    if (disabled) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.isComposing
      ) {
        return;
      }

      const { target } = event;

      if (isEditableTarget(target)) {
        return;
      }

      if (event.key === 'Shift') {
        if (!event.repeat) {
          onShuffle();
        }

        return;
      }

      if (event.key === 'Enter') {
        if (isInteractiveTarget(target) && !isLetterTile(target)) {
          return;
        }

        event.preventDefault();

        if (!event.repeat) {
          onSubmit();
        }

        return;
      }

      if (event.key === 'Backspace') {
        event.preventDefault();
        blurNonTileControl(target);
        onBackspace();
        return;
      }

      if (event.key === ' ') {
        if (isInteractiveTarget(target)) {
          return;
        }

        event.preventDefault();

        if (!event.repeat) {
          onNewLetters();
        }

        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        blurNonTileControl(target);

        if (!event.repeat) {
          onClear();
        }

        return;
      }

      if (event.key.length === 1 && /^[a-z]$/i.test(event.key)) {
        event.preventDefault();
        blurNonTileControl(target);

        if (!event.repeat) {
          onLetter(event.key.toLowerCase());
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    disabled,
    onBackspace,
    onClear,
    onLetter,
    onNewLetters,
    onShuffle,
    onSubmit,
  ]);
}
