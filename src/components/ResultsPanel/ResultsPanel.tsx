import { Button } from 'src/components/Button';
import { Icon } from 'src/components/Icon';
import type { GameResult } from 'src/types';

export interface ResultsPanelProps extends GameResult {
  bestScore: number;
  onTryAgain: () => void;
}

export function ResultsPanel({
  bestScore,
  isNewBest,
  longestChain,
  onTryAgain,
  score,
  wordsFound,
}: ResultsPanelProps) {
  return (
    <section
      aria-labelledby="game-results-heading"
      className="border-ink bg-paper-raised dark:border-cream dark:bg-night-raised rounded-sm border-2 p-6 shadow-[5px_5px_0_0_var(--color-accent)] sm:p-8 dark:shadow-[5px_5px_0_0_var(--color-accent-bright)]"
    >
      <p className="text-accent dark:text-accent-bright text-sm font-semibold tracking-[0.18em] uppercase">
        Game results
      </p>
      <h3
        className="mt-2 font-serif text-4xl leading-none font-semibold tracking-tight"
        id="game-results-heading"
      >
        Game complete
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
            Personal best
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

      <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
        <Button variant="primary" onClick={onTryAgain}>
          Try again
          <Icon name="play" />
        </Button>
        <p className="text-ink-muted dark:text-cream-muted text-sm">
          or press Space / Enter
        </p>
      </div>

      <p className="text-ink-muted dark:text-cream-muted mt-4 text-sm leading-relaxed">
        Every game starts with 30 seconds and a fresh random puzzle.
      </p>
    </section>
  );
}
