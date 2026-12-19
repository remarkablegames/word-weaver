import { Icon } from 'src/components/Icon';
import { formatClock, SPRINT_DURATION_MS } from 'src/utils/sprint';

export interface SprintStartPanelProps {
  bestScore: number;
  onStart: () => void;
}

export function SprintStartPanel({
  bestScore,
  onStart,
}: SprintStartPanelProps) {
  return (
    <section
      aria-labelledby="sprint-start-heading"
      className="border-ink bg-paper-raised dark:border-cream dark:bg-night-raised rounded-sm border-2 p-6 shadow-[5px_5px_0_0_var(--color-accent)] sm:p-8 dark:shadow-[5px_5px_0_0_var(--color-accent-bright)]"
    >
      <p className="text-accent dark:text-accent-bright text-sm font-semibold tracking-[0.18em] uppercase">
        One minute
      </p>
      <h3
        className="mt-2 max-w-lg font-serif text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl"
        id="sprint-start-heading"
      >
        Sixty seconds. One random issue.
      </h3>
      <p className="text-ink-muted dark:text-cream-muted mt-4 max-w-lg text-base leading-relaxed">
        Find five words to clear an issue and move to a harder one. The clock
        keeps running — no pause, no second chances.
      </p>

      <dl className="border-rule dark:border-rule-dark mt-6 flex flex-wrap gap-x-10 gap-y-4 border-y py-4">
        <div>
          <dt className="text-ink-muted dark:text-cream-muted text-sm">
            Clock
          </dt>
          <dd className="mt-1 font-serif text-3xl leading-none font-semibold tabular-nums">
            {formatClock(SPRINT_DURATION_MS)}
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

      <button
        className="border-ink bg-ink text-paper hover:border-accent hover:bg-accent hover:text-on-accent dark:border-cream dark:bg-cream dark:text-night dark:hover:border-accent-bright dark:hover:bg-accent-bright dark:hover:text-night mt-6 inline-flex items-center justify-center gap-2 rounded-sm border px-6 py-3 text-sm font-semibold tracking-[0.14em] uppercase transition-colors"
        onClick={onStart}
        type="button"
      >
        Start game
        <Icon name="play" />
      </button>
    </section>
  );
}
