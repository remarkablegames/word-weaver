import { Icon } from 'src/components/Icon';
import type { SprintResult } from 'src/types/game';

export interface SprintResultsPanelProps extends SprintResult {
  bestScore: number;
  onTryAgain: () => void;
  onBackToFreePlay: () => void;
}

export function SprintResultsPanel({
  bestScore,
  isNewBest,
  longestChain,
  onBackToFreePlay,
  onTryAgain,
  score,
  wordsFound,
}: SprintResultsPanelProps) {
  return (
    <section
      aria-labelledby="sprint-results-heading"
      className="border-ink bg-paper-raised dark:border-cream dark:bg-night-raised rounded-sm border-2 p-6 shadow-[5px_5px_0_0_var(--color-accent)] sm:p-8 dark:shadow-[5px_5px_0_0_var(--color-accent-bright)]"
    >
      <p className="text-accent dark:text-accent-bright text-sm font-semibold tracking-[0.18em] uppercase">
        Sprint results
      </p>
      <h3
        className="mt-2 font-serif text-4xl leading-none font-semibold tracking-tight"
        id="sprint-results-heading"
      >
        Sprint complete
      </h3>

      {isNewBest && (
        <p className="animate-rise bg-accent text-on-accent dark:bg-accent-bright dark:text-night mt-4 inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold motion-reduce:animate-none">
          New personal best
        </p>
      )}

      <dl className="border-rule dark:border-rule-dark mt-6 grid grid-cols-2 gap-4 border-y py-4">
        <div>
          <dt className="text-ink-muted dark:text-cream-muted text-sm">
            Final score
          </dt>
          <dd className="mt-1 font-serif text-4xl leading-none font-semibold tabular-nums">
            {score}
          </dd>
        </div>
        <div>
          <dt className="text-ink-muted dark:text-cream-muted text-sm">
            Best for this issue
          </dt>
          <dd className="mt-1 font-serif text-4xl leading-none font-semibold tabular-nums">
            {bestScore}
          </dd>
        </div>
        <div>
          <dt className="text-ink-muted dark:text-cream-muted text-sm">
            Words found
          </dt>
          <dd className="mt-1 text-xl font-semibold">{wordsFound}</dd>
        </div>
        <div>
          <dt className="text-ink-muted dark:text-cream-muted text-sm">
            Longest chain
          </dt>
          <dd className="mt-1 text-xl font-semibold">{longestChain}</dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          className="border-ink bg-ink text-paper hover:border-accent hover:bg-accent hover:text-on-accent dark:border-cream dark:bg-cream dark:text-night dark:hover:border-accent-bright dark:hover:bg-accent-bright dark:hover:text-night inline-flex items-center justify-center gap-2 rounded-sm border px-5 py-2.5 text-sm font-semibold tracking-[0.14em] uppercase transition-colors"
          onClick={onTryAgain}
          type="button"
        >
          Try again
          <Icon name="play" />
        </button>
        <button
          className="border-ink/25 hover:border-ink hover:bg-paper dark:border-cream/25 dark:hover:border-cream dark:hover:bg-night inline-flex items-center justify-center rounded-sm border px-5 py-2.5 text-sm font-medium transition-colors"
          onClick={onBackToFreePlay}
          type="button"
        >
          Back to free play
        </button>
      </div>
    </section>
  );
}
