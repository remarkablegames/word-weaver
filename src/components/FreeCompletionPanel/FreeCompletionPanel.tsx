import { Icon } from 'src/components/Icon';

export interface FreeCompletionPanelProps {
  score: number;
  maxScore: number;
  foundCount: number;
  revealedCount: number;
  onNextIssue: () => void;
}

export function FreeCompletionPanel({
  foundCount,
  maxScore,
  onNextIssue,
  revealedCount,
  score,
}: FreeCompletionPanelProps) {
  return (
    <section
      aria-labelledby="completion-heading"
      className="border-ink bg-paper-raised dark:border-cream dark:bg-night-raised rounded-sm border-2 p-6 shadow-[5px_5px_0_0_var(--color-accent)] sm:p-8 dark:shadow-[5px_5px_0_0_var(--color-accent-bright)]"
    >
      <p className="text-accent dark:text-accent-bright text-sm font-semibold tracking-[0.18em] uppercase">
        Issue complete
      </p>
      <h3
        className="mt-2 font-serif text-4xl leading-none font-semibold tracking-tight"
        id="completion-heading"
      >
        Every word woven.
      </h3>

      {revealedCount === 0 && (
        <p className="text-positive dark:text-positive-dark mt-4 font-serif text-xl italic">
          Perfect issue &mdash; not a single hint used.
        </p>
      )}

      <dl className="border-rule dark:border-rule-dark mt-6 grid grid-cols-3 gap-4 border-y py-4">
        <div>
          <dt className="text-ink-muted dark:text-cream-muted text-sm">
            Score
          </dt>
          <dd className="mt-1 font-serif text-3xl leading-none font-semibold tabular-nums">
            {score}
            <span className="text-ink-muted dark:text-cream-muted ml-1 font-sans text-sm font-normal">
              / {maxScore}
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-ink-muted dark:text-cream-muted text-sm">
            Found
          </dt>
          <dd className="mt-1 font-serif text-3xl leading-none font-semibold tabular-nums">
            {foundCount}
          </dd>
        </div>
        <div>
          <dt className="text-ink-muted dark:text-cream-muted text-sm">
            Revealed
          </dt>
          <dd className="mt-1 font-serif text-3xl leading-none font-semibold tabular-nums">
            {revealedCount}
          </dd>
        </div>
      </dl>

      <div className="mt-6">
        <button
          className="border-ink bg-ink text-paper hover:border-accent hover:bg-accent hover:text-on-accent dark:border-cream dark:bg-cream dark:text-night dark:hover:border-accent-bright dark:hover:bg-accent-bright dark:hover:text-night inline-flex items-center gap-2 rounded-sm border px-5 py-2.5 text-sm font-semibold tracking-[0.14em] uppercase transition-colors"
          onClick={onNextIssue}
          type="button"
        >
          Next issue
          <Icon name="arrowRight" />
        </button>
      </div>
    </section>
  );
}
