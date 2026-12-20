import {
  back,
  cancel,
  close,
  configure,
  deselect,
  error,
  hover,
  open,
  reaction,
  remove,
  success,
  type,
} from 'websfx';

import {
  playBackspaceSound,
  playClearSound,
  playDuplicateSound,
  playErrorSound,
  playFinishSound,
  playHoverSound,
  playLetterSound,
  playNewLettersSound,
  playShuffleSound,
  playStartSound,
  playWordSound,
} from './sound';

vi.mock('websfx', () => ({
  back: vi.fn(),
  cancel: vi.fn(),
  close: vi.fn(),
  configure: vi.fn(),
  deselect: vi.fn(),
  error: vi.fn(),
  hover: vi.fn(),
  open: vi.fn(),
  reaction: vi.fn(),
  remove: vi.fn(),
  success: vi.fn(),
  type: vi.fn(),
}));

describe('sound', () => {
  it('sets a moderate master volume on load', async () => {
    vi.resetModules();
    await import('./sound');
    expect(configure).toHaveBeenCalledWith({ volume: 0.6 });
  });

  it('plays tuned sounds for input and round controls', () => {
    playHoverSound();
    expect(hover).toHaveBeenCalledWith({ volume: 0.35 });

    playStartSound();
    expect(open).toHaveBeenCalledWith({ pitch: 1.1, volume: 0.8 });

    playLetterSound(2);
    expect(type).toHaveBeenCalledWith({ pitch: 1.06, volume: 0.65 });

    playErrorSound();
    expect(error).toHaveBeenCalledWith({ volume: 0.4 });

    playBackspaceSound();
    expect(remove).toHaveBeenCalledWith({ volume: 0.55 });

    playClearSound();
    expect(deselect).toHaveBeenCalledWith({ volume: 0.55 });

    playShuffleSound();
    expect(reaction).toHaveBeenCalledWith({ pitch: 0.9, volume: 0.45 });

    playNewLettersSound();
    expect(back).toHaveBeenCalledWith({ volume: 0.7 });

    playDuplicateSound();
    expect(cancel).toHaveBeenCalledWith({ volume: 0.55 });
  });

  it('raises the success pitch for longer words and pangrams', () => {
    playWordSound(3, false);
    expect(success).toHaveBeenLastCalledWith({ pitch: 1, volume: 0.7 });

    playWordSound(5, false);
    expect(success).toHaveBeenLastCalledWith({ pitch: 1.08, volume: 0.7 });

    playWordSound(7, true);
    expect(success).toHaveBeenLastCalledWith({ pitch: 1.28, volume: 0.7 });
  });

  it('uses a settling sweep for a normal finish and a bright cue for a new best', () => {
    playFinishSound(false);
    expect(close).toHaveBeenCalledWith({ volume: 0.65 });

    playFinishSound(true);
    expect(success).toHaveBeenLastCalledWith({ pitch: 1.3, volume: 0.8 });
  });
});
