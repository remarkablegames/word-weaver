import { Dialog } from 'src/components/Dialog';

export interface HowToPlayDialogProps {
  onClose: () => void;
}

export function HowToPlayDialog({ onClose }: HowToPlayDialogProps) {
  return (
    <Dialog onClose={onClose} title="Instructions">
      <div className="space-y-5 text-base leading-relaxed">
        <p>
          Weave as many words as you can from seven letters in one minute. Each
          tile can be used once per word, and words need at least three letters.
        </p>

        <div>
          <h3 className="text-accent dark:text-accent-bright text-sm font-semibold tracking-[0.14em] uppercase">
            Scoring
          </h3>
          <ul className="text-ink-muted dark:text-cream-muted mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">
            <li>
              A three-letter word is worth 1 point; each extra letter adds 1.
            </li>
            <li>Use all seven letters in one word for a +3 pangram bonus.</li>
            <li>
              Consecutive valid words build momentum: +1 for the second word,
              rising to +5. A wrong guess or duplicate resets the chain.
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-accent dark:text-accent-bright text-sm font-semibold tracking-[0.14em] uppercase">
            Game
          </h3>
          <p className="text-ink-muted dark:text-cream-muted mt-1.5 text-sm leading-relaxed">
            Every game picks a random puzzle and starts a fresh 60-second clock.
            Find 5 words in a puzzle to clear it and move on to a harder puzzle
            — the clock, score, and chain carry over. There is no pause, so the
            clock keeps running if you switch tabs or open this guide. Your best
            score is saved locally.
          </p>
        </div>

        <div>
          <h3 className="text-accent dark:text-accent-bright text-sm font-semibold tracking-[0.14em] uppercase">
            Keyboard
          </h3>
          <p className="text-ink-muted dark:text-cream-muted mt-1.5 text-sm leading-relaxed">
            Type letters, press Enter to add a word, Backspace to undo a letter,
            and Escape to clear your input. Tiles and controls work from the
            keyboard too.
          </p>
        </div>

        <div className="border-rule dark:border-rule-dark border-t pt-4">
          <button
            className="border-ink bg-ink text-paper hover:border-accent hover:bg-accent hover:text-on-accent dark:border-cream dark:bg-cream dark:text-night dark:hover:border-accent-bright dark:hover:bg-accent-bright dark:hover:text-night inline-flex w-full cursor-pointer items-center justify-center rounded-sm border px-5 py-2.5 text-sm font-semibold tracking-[0.14em] uppercase transition-colors sm:w-auto"
            onClick={onClose}
            type="button"
          >
            Got it
          </button>
        </div>
      </div>
    </Dialog>
  );
}
