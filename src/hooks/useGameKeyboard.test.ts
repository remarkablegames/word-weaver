import { renderHook } from '@testing-library/react';

import { useGameKeyboard } from './useGameKeyboard';

function dispatchKey(init: KeyboardEventInit, target: EventTarget = window) {
  const event = new KeyboardEvent('keydown', {
    bubbles: true,
    cancelable: true,
    ...init,
  });

  target.dispatchEvent(event);
  return event;
}

describe('useGameKeyboard', () => {
  const handlers = {
    onLetter: vi.fn(),
    onBackspace: vi.fn(),
    onClear: vi.fn(),
    onNewLetters: vi.fn(),
    onShuffle: vi.fn(),
    onSubmit: vi.fn(),
  };

  beforeEach(() => {
    for (const handler of Object.values(handlers)) {
      handler.mockClear();
    }
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('handles letters, Enter, Backspace, and Escape', () => {
    renderHook(() => {
      useGameKeyboard({
        ...handlers,
      });
    });

    const letterEvent = dispatchKey({ key: 'a' });
    expect(letterEvent.defaultPrevented).toBe(true);
    expect(handlers.onLetter).toHaveBeenCalledWith('a');

    dispatchKey({ key: 'G' });
    expect(handlers.onLetter).toHaveBeenCalledWith('g');

    const enterEvent = dispatchKey({ key: 'Enter' }, document.body);
    expect(enterEvent.defaultPrevented).toBe(true);
    expect(handlers.onSubmit).toHaveBeenCalledTimes(1);

    const backspaceEvent = dispatchKey({ key: 'Backspace' });
    expect(backspaceEvent.defaultPrevented).toBe(true);
    expect(handlers.onBackspace).toHaveBeenCalledTimes(1);

    const escapeEvent = dispatchKey({ key: 'Escape' });
    expect(escapeEvent.defaultPrevented).toBe(true);
    expect(handlers.onClear).toHaveBeenCalledTimes(1);
  });

  it('uses Shift to shuffle without repeating or firing from editable targets', () => {
    renderHook(() => {
      useGameKeyboard({ ...handlers });
    });

    const shiftEvent = dispatchKey({ key: 'Shift' });
    expect(shiftEvent.defaultPrevented).toBe(false);
    expect(handlers.onShuffle).toHaveBeenCalledTimes(1);

    dispatchKey({ key: 'Shift', repeat: true });
    expect(handlers.onShuffle).toHaveBeenCalledTimes(1);

    const input = document.createElement('input');
    document.body.append(input);
    dispatchKey({ key: 'Shift' }, input);
    expect(handlers.onShuffle).toHaveBeenCalledTimes(1);
  });

  it('uses Space for new letters only when focus is not on a control', () => {
    renderHook(() => {
      useGameKeyboard({ ...handlers });
    });

    const spaceEvent = dispatchKey({ key: ' ' });
    expect(spaceEvent.defaultPrevented).toBe(true);
    expect(handlers.onNewLetters).toHaveBeenCalledTimes(1);

    const repeatEvent = dispatchKey({ key: ' ', repeat: true });
    expect(repeatEvent.defaultPrevented).toBe(true);
    expect(handlers.onNewLetters).toHaveBeenCalledTimes(1);

    const button = document.createElement('button');
    document.body.append(button);
    const buttonEvent = dispatchKey({ key: ' ' }, button);
    expect(buttonEvent.defaultPrevented).toBe(false);
    expect(handlers.onNewLetters).toHaveBeenCalledTimes(1);
  });

  it('moves focus off a control when typing so Enter submits', () => {
    renderHook(() => {
      useGameKeyboard({ ...handlers });
    });

    const button = document.createElement('button');
    document.body.append(button);
    button.focus();
    expect(button).toHaveFocus();

    const letterEvent = dispatchKey({ key: 'c' }, button);
    expect(letterEvent.defaultPrevented).toBe(true);
    expect(handlers.onLetter).toHaveBeenCalledWith('c');
    expect(button).not.toHaveFocus();

    const enterEvent = dispatchKey({ key: 'Enter' }, document.body);
    expect(enterEvent.defaultPrevented).toBe(true);
    expect(handlers.onSubmit).toHaveBeenCalledTimes(1);

    button.focus();
    dispatchKey({ key: 'Backspace' }, button);
    expect(button).not.toHaveFocus();

    button.focus();
    dispatchKey({ key: 'Escape' }, button);
    expect(button).not.toHaveFocus();

    const tile = document.createElement('button');
    tile.setAttribute('data-letter-tile', '');
    document.body.append(tile);
    tile.focus();
    dispatchKey({ key: 'd' }, tile);
    expect(tile).toHaveFocus();
    expect(handlers.onLetter).toHaveBeenCalledWith('d');
  });

  it('ignores unrelated keys and repeated actions', () => {
    renderHook(() => {
      useGameKeyboard({ ...handlers });
    });

    const arrowEvent = dispatchKey({ key: 'ArrowLeft' });
    expect(arrowEvent.defaultPrevented).toBe(false);

    dispatchKey({ key: '!' });
    dispatchKey({ key: '1' });
    expect(handlers.onLetter).not.toHaveBeenCalled();
    expect(handlers.onSubmit).not.toHaveBeenCalled();

    dispatchKey({ key: 'a', repeat: true });
    dispatchKey({ key: 'Enter', repeat: true }, document.body);
    dispatchKey({ key: 'Escape', repeat: true });
    expect(handlers.onLetter).not.toHaveBeenCalled();
    expect(handlers.onSubmit).not.toHaveBeenCalled();
    expect(handlers.onClear).not.toHaveBeenCalled();

    dispatchKey({ key: 'Backspace', repeat: true });
    expect(handlers.onBackspace).toHaveBeenCalledTimes(1);
  });

  it('ignores modified, composed, and already-prevented events', () => {
    renderHook(() => {
      useGameKeyboard({ ...handlers });
    });

    dispatchKey({ key: 'a', ctrlKey: true });
    dispatchKey({ key: 'a', metaKey: true });
    dispatchKey({ key: 'a', altKey: true });
    dispatchKey({ key: 'a', isComposing: true });

    const prevented = new KeyboardEvent('keydown', {
      key: 'a',
      cancelable: true,
    });
    prevented.preventDefault();
    window.dispatchEvent(prevented);

    expect(handlers.onLetter).not.toHaveBeenCalled();
    expect(handlers.onBackspace).not.toHaveBeenCalled();
    expect(handlers.onClear).not.toHaveBeenCalled();
    expect(handlers.onNewLetters).not.toHaveBeenCalled();
    expect(handlers.onSubmit).not.toHaveBeenCalled();
  });

  it('ignores events from editable targets', () => {
    renderHook(() => {
      useGameKeyboard({ ...handlers });
    });

    const input = document.createElement('input');
    document.body.append(input);
    dispatchKey({ key: 'a' }, input);
    expect(handlers.onLetter).not.toHaveBeenCalled();

    const editable = document.createElement('div');
    Object.defineProperty(editable, 'isContentEditable', { value: true });
    document.body.append(editable);
    dispatchKey({ key: 'a' }, editable);
    expect(handlers.onLetter).not.toHaveBeenCalled();

    dispatchKey({ key: 'a' }, window);
    expect(handlers.onLetter).toHaveBeenCalledTimes(1);
  });

  it('preserves Enter on interactive controls but submits from letter tiles', () => {
    renderHook(() => {
      useGameKeyboard({ ...handlers });
    });

    const button = document.createElement('button');
    document.body.append(button);
    const buttonEvent = dispatchKey({ key: 'Enter' }, button);
    expect(buttonEvent.defaultPrevented).toBe(false);
    expect(handlers.onSubmit).not.toHaveBeenCalled();

    const tile = document.createElement('button');
    tile.setAttribute('data-letter-tile', '');
    document.body.append(tile);
    const tileEvent = dispatchKey({ key: 'Enter' }, tile);
    expect(tileEvent.defaultPrevented).toBe(true);
    expect(handlers.onSubmit).toHaveBeenCalledTimes(1);
  });

  it('does nothing while disabled and cleans up on unmount', () => {
    const { rerender, unmount } = renderHook(
      ({ disabled }) => {
        useGameKeyboard({ ...handlers, disabled });
      },
      { initialProps: { disabled: true } },
    );

    dispatchKey({ key: 'a' });
    expect(handlers.onLetter).not.toHaveBeenCalled();

    rerender({ disabled: false });
    dispatchKey({ key: 'a' });
    expect(handlers.onLetter).toHaveBeenCalledTimes(1);

    unmount();
    dispatchKey({ key: 'a' });
    expect(handlers.onLetter).toHaveBeenCalledTimes(1);
  });
});
