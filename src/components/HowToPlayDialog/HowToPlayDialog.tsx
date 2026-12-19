import { Dialog } from 'src/components/Dialog';

export interface HowToPlayDialogProps {
  onClose: () => void;
}

export function HowToPlayDialog({ onClose }: HowToPlayDialogProps) {
  return (
    <Dialog onClose={onClose} title="How to play">
      <div className="space-y-5 text-base leading-relaxed">
        <p>
          Weave as many words as you can from seven letters. Each tile can be
          used once per word, and words need at least three letters.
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
            <li>Revealed words join the ledger but earn 0 points.</li>
          </ul>
        </div>

        <div>
          <h3 className="text-accent dark:text-accent-bright text-sm font-semibold tracking-[0.14em] uppercase">
            Free play
          </h3>
          <p className="text-ink-muted dark:text-cream-muted mt-1.5 text-sm leading-relaxed">
            There's no timer. Find or reveal every word to complete the issue,
            then move on to the next one.
          </p>
        </div>

        <div>
          <h3 className="text-accent dark:text-accent-bright text-sm font-semibold tracking-[0.14em] uppercase">
            Sprint
          </h3>
          <p className="text-ink-muted dark:text-cream-muted mt-1.5 text-sm leading-relaxed">
            Race the two-minute clock on the current issue. Consecutive words
            build a momentum bonus of up to +5 points, while a wrong guess or
            duplicate resets the chain. Hiding the tab pauses the clock.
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
            className="border-ink bg-ink text-paper hover:border-accent hover:bg-accent hover:text-on-accent dark:border-cream dark:bg-cream dark:text-night dark:hover:border-accent-bright dark:hover:bg-accent-bright dark:hover:text-night inline-flex w-full items-center justify-center rounded-sm border px-5 py-2.5 text-sm font-semibold tracking-[0.14em] uppercase transition-colors sm:w-auto"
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
