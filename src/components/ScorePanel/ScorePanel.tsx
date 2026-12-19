import type { RankProgress } from 'src/types/game';

export interface ScorePanelProps {
  score: number;
  maxScore: number;
  rankProgress: RankProgress;
  foundCount: number;
  revealedCount: number;
  totalWords: number;
}

export function ScorePanel({
  foundCount,
  maxScore,
  rankProgress,
  revealedCount,
  score,
  totalWords,
}: ScorePanelProps) {
  const { nextRank, pointsToNext, rank } = rankProgress;
  const percent = Math.min(100, Math.round((score / maxScore) * 100));
  const pointsLabel = pointsToNext === 1 ? 'point' : 'points';

  return (
    <section
      aria-labelledby="score-heading"
      className="border-ink dark:border-cream border-t-2 pt-4"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2
          className="font-serif text-xl font-semibold tracking-tight"
          id="score-heading"
        >
          Score
        </h2>
        <p className="text-ink-muted dark:text-cream-muted text-sm">No timer</p>
      </div>

      <p className="mt-2 font-serif text-4xl leading-none font-semibold tracking-tight">
        {score}
        <span className="text-ink-muted dark:text-cream-muted ml-1.5 font-sans text-base font-normal">
          / {maxScore}
        </span>
      </p>

      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-sm font-semibold">{rank.name}</p>
          <p className="text-ink-muted dark:text-cream-muted text-sm">
            {percent}%
          </p>
        </div>
        <div
          aria-label="Score progress"
          aria-valuemax={maxScore}
          aria-valuemin={0}
          aria-valuenow={score}
          className="bg-rule dark:bg-rule-dark mt-2 h-2 overflow-hidden rounded-full"
          role="progressbar"
        >
          <div
            className="bg-accent dark:bg-accent-bright h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${String(percent)}%` }}
          />
        </div>
        <p className="text-ink-muted dark:text-cream-muted mt-2 text-sm">
          {nextRank === null
            ? 'Top rank reached.'
            : `${String(pointsToNext)} ${pointsLabel} to ${nextRank.name}.`}
        </p>
      </div>

      <dl className="border-rule dark:border-rule-dark mt-4 grid grid-cols-2 gap-2 border-t pt-3 text-sm">
        <div>
          <dt className="text-ink-muted dark:text-cream-muted">Found</dt>
          <dd className="font-medium">
            {foundCount} / {totalWords}
          </dd>
        </div>
        <div>
          <dt className="text-ink-muted dark:text-cream-muted">Revealed</dt>
          <dd className="font-medium">{revealedCount}</dd>
        </div>
      </dl>

      <p className="text-ink-muted dark:text-cream-muted mt-3 text-sm leading-relaxed">
        Revealed words fill your ledger but score nothing.
      </p>
    </section>
  );
}
