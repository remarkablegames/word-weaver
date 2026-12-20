import { Button } from 'src/components/Button';
import { Dialog } from 'src/components/Dialog';

export interface InstructionsProps {
  onClose: () => void;
}

export function Instructions({ onClose }: InstructionsProps) {
  return (
    <Dialog onClose={onClose} title="Instructions">
      <div className="space-y-5 text-lg leading-relaxed">
        <p>
          Find as many words as you can from 7 letters before the clock runs
          out. Each tile can be used once per word, and words need 3+ letters.
        </p>

        <div>
          <h3 className="text-accent dark:text-accent-bright text-base font-semibold tracking-[0.14em] uppercase">
            Scoring
          </h3>
          <ul className="text-ink-muted dark:text-cream-muted mt-2 list-disc space-y-1 pl-5 text-base leading-relaxed">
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
          <h3 className="text-accent dark:text-accent-bright text-base font-semibold tracking-[0.14em] uppercase">
            Time
          </h3>
          <p className="text-ink-muted dark:text-cream-muted mt-1.5 text-base leading-relaxed">
            Every game starts with 30 seconds. Each valid word adds 3 seconds,
            plus 1 second for every letter beyond three. A pangram adds another
            2 seconds. There's no pause, so the clock keeps running if you
            switch tabs or open this guide.
          </p>
        </div>

        <div>
          <h3 className="text-accent dark:text-accent-bright text-base font-semibold tracking-[0.14em] uppercase">
            New letters
          </h3>
          <p className="text-ink-muted dark:text-cream-muted mt-1.5 text-base leading-relaxed">
            Stuck? New letters swaps all seven tiles for another puzzle from the
            tier for your elapsed play time and costs 3 seconds. Difficulty
            ramps as you play: <em>Easy</em> for the first 30 seconds,{' '}
            <em>Normal</em> for the next 30, then <em>Hard</em>. Your score,
            chain, and word count carry over. Click <strong>New letters</strong>{' '}
            or press <strong>Space</strong> when the page has focus. Your best
            score is saved locally.
          </p>
        </div>

        <div>
          <h3 className="text-accent dark:text-accent-bright text-base font-semibold tracking-[0.14em] uppercase">
            Keyboard
          </h3>
          <p className="text-ink-muted dark:text-cream-muted mt-1.5 text-base leading-relaxed">
            Type letters, press <strong>Enter</strong> to add a word,{' '}
            <strong>Backspace</strong> to undo a letter, and{' '}
            <strong>Escape</strong> to clear your input. Press{' '}
            <strong>Shift</strong> to shuffle the tiles. Press{' '}
            <strong>Space</strong> for new letters when the page, not a control,
            has focus. Tiles and controls work from the keyboard too. On the
            start or results screen, press <strong>Space</strong> or{' '}
            <strong>Enter</strong> to start or try again.
          </p>
        </div>

        <div className="border-rule dark:border-rule-dark border-t pt-4">
          <Button variant="primary" onClick={onClose} className="sm:w-auto">
            Got it
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
