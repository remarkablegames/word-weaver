import { useId } from 'react';
import { Button } from 'src/components/Button';
import { Icon } from 'src/components/Icon';
import { GAME_DURATION_MS, NEW_LETTERS_PENALTY_MS } from 'src/constants';
import { formatClock } from 'src/utils/game';

export interface StartPanelProps {
  bestScore: number;
  onStart: () => void;
}

export function StartPanel({ bestScore, onStart }: StartPanelProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="border-ink bg-paper-raised dark:border-cream dark:bg-night-raised rounded-sm border-2 p-6 shadow-[5px_5px_0_0_var(--color-accent)] sm:p-8 dark:shadow-[5px_5px_0_0_var(--color-accent-bright)]"
    >
      <p className="text-accent dark:text-accent-bright text-sm font-semibold tracking-[0.18em] uppercase">
        Timed Puzzle
      </p>

      <h3
        className="mt-2 max-w-lg font-serif text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl"
        id={headingId}
      >
        Find as many words as you can.
      </h3>

      <p className="text-ink-muted dark:text-cream-muted mt-4 max-w-lg text-base leading-relaxed">
        Find words to add seconds to the clock. Difficulty rises over time.
        Stuck? Swap in a fresh set of letters for a{' '}
        {NEW_LETTERS_PENALTY_MS / 1000}-second penalty.
      </p>

      <dl className="border-rule dark:border-rule-dark mt-6 flex flex-wrap gap-x-10 gap-y-4 border-y py-4">
        <div>
          <dt className="text-ink-muted dark:text-cream-muted text-sm">
            Clock
          </dt>

          <dd className="mt-1 font-serif text-3xl leading-none font-semibold tabular-nums">
            {formatClock(GAME_DURATION_MS)}
          </dd>
        </div>

        <div>
          <dt className="text-ink-muted dark:text-cream-muted text-sm">
            Personal best
          </dt>

          <dd className="mt-1 font-serif text-3xl leading-none font-semibold tabular-nums">
            {bestScore}
          </dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
        <Button variant="primary" onClick={onStart} className="sm:w-auto">
          Start game
          <Icon name="play" />
        </Button>

        <p className="text-ink-muted dark:text-cream-muted text-sm">
          or press Space / Enter
        </p>
      </div>
    </section>
  );
}
