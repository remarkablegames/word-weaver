import { renderHook } from '@testing-library/react';

import { useStartKeyboard } from './useStartKeyboard';

function dispatchKey(init: KeyboardEventInit, target: EventTarget = window) {
  const event = new KeyboardEvent('keydown', {
    bubbles: true,
    cancelable: true,
    ...init,
  });

  target.dispatchEvent(event);
  return event;
}

describe('useStartKeyboard', () => {
  const onStart = vi.fn();

  beforeEach(() => {
    onStart.mockClear();
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('starts with Enter or Space from the page', () => {
    renderHook(() => {
      useStartKeyboard({ onStart });
    });

    const enterEvent = dispatchKey({ key: 'Enter' }, document.body);
    expect(enterEvent.defaultPrevented).toBe(true);

    const spaceEvent = dispatchKey({ key: ' ' });
    expect(spaceEvent.defaultPrevented).toBe(true);

    expect(onStart).toHaveBeenCalledTimes(2);
  });

  it('ignores other keys, repeats, modifiers, compositions, and prevented events', () => {
    renderHook(() => {
      useStartKeyboard({ onStart });
    });

    const otherEvent = dispatchKey({ key: 'ArrowLeft' });
    expect(otherEvent.defaultPrevented).toBe(false);

    dispatchKey({ key: 'Enter', repeat: true });
    dispatchKey({ key: 'Enter', ctrlKey: true });
    dispatchKey({ key: ' ', metaKey: true });
    dispatchKey({ key: ' ', altKey: true });
    dispatchKey({ key: 'Enter', isComposing: true });

    const prevented = new KeyboardEvent('keydown', {
      key: ' ',
      cancelable: true,
    });
    prevented.preventDefault();
    window.dispatchEvent(prevented);

    expect(onStart).not.toHaveBeenCalled();
  });

  it('leaves interactive controls to their native keyboard behavior', () => {
    renderHook(() => {
      useStartKeyboard({ onStart });
    });

    for (const tag of ['button', 'a', 'input']) {
      const control = document.createElement(tag);

      if (tag === 'a') {
        control.setAttribute('href', '#');
      }

      document.body.append(control);
      const event = dispatchKey({ key: 'Enter' }, control);
      expect(event.defaultPrevented).toBe(false);
    }

    const content = document.createElement('div');
    content.setAttribute('role', 'button');
    document.body.append(content);
    dispatchKey({ key: ' ' }, content);

    const region = document.createElement('div');
    document.body.append(region);
    const regionEvent = dispatchKey({ key: ' ' }, region);
    expect(regionEvent.defaultPrevented).toBe(true);

    expect(onStart).toHaveBeenCalledTimes(1);
  });

  it('does nothing while disabled and cleans up on unmount', () => {
    const { rerender, unmount } = renderHook(
      ({ disabled }) => {
        useStartKeyboard({ disabled, onStart });
      },
      { initialProps: { disabled: true } },
    );

    dispatchKey({ key: 'Enter' });
    expect(onStart).not.toHaveBeenCalled();

    rerender({ disabled: false });
    dispatchKey({ key: 'Enter' });
    expect(onStart).toHaveBeenCalledTimes(1);

    unmount();
    dispatchKey({ key: ' ' });
    expect(onStart).toHaveBeenCalledTimes(1);
  });
});
