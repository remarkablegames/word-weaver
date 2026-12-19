import { Icon } from 'src/components/Icon';
import {
  formatClock,
  getNextMomentumBonus,
  isFinalStretch,
} from 'src/utils/sprint';

export interface SprintHudProps {
  status: 'running' | 'paused';
  remainingMs: number;
  score: number;
  chain: number;
  bestScore: number;
  onPause: () => void;
  onResume: () => void;
  onEnd: () => void;
}

export function SprintHud({
  bestScore,
  chain,
  onEnd,
  onPause,
  onResume,
  remainingMs,
  score,
  status,
}: SprintHudProps) {
  const paused = status === 'paused';
  const finalStretch = isFinalStretch(remainingMs);
  const nextBonus = getNextMomentumBonus(chain);

  return (
    <section
      aria-label="Sprint status"
      className="border-rule bg-paper-raised dark:border-rule-dark dark:bg-night-raised mb-6 rounded-sm border px-4 py-4 sm:px-5"
    >
      <dl className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
        <div>
          <dt className="text-ink-muted dark:text-cream-muted flex items-center gap-1.5 text-sm">
            <Icon name="clock" className="size-3.5" />
            Time
          </dt>
          <dd
            aria-label="Time remaining"
            className={`mt-1 font-serif text-3xl leading-none font-semibold tracking-tight tabular-nums sm:text-4xl ${
              finalStretch
                ? 'text-accent dark:text-accent-bright'
                : 'text-ink dark:text-cream'
            }`}
            role="timer"
          >
            {formatClock(remainingMs)}
          </dd>
        </div>
        <div>
          <dt className="text-ink-muted dark:text-cream-muted text-sm">
            Score
          </dt>
          <dd className="mt-1 font-serif text-3xl leading-none font-semibold tracking-tight tabular-nums sm:text-4xl">
            {score}
          </dd>
        </div>
        <div>
          <dt className="text-ink-muted dark:text-cream-muted text-sm">
            Chain
          </dt>
          <dd className="mt-1 text-base font-semibold">
            {chain}{' '}
            <span className="text-ink-muted dark:text-cream-muted font-normal">
              · next +{nextBonus}
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-ink-muted dark:text-cream-muted text-sm">Best</dt>
          <dd className="mt-1 font-serif text-3xl leading-none font-semibold tracking-tight tabular-nums sm:text-4xl">
            {bestScore}
          </dd>
        </div>
      </dl>

      <div className="border-rule dark:border-rule-dark mt-4 flex flex-wrap items-center gap-2 border-t pt-4">
        <button
          className="border-ink hover:bg-paper dark:border-cream dark:hover:bg-night inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors"
          onClick={paused ? onResume : onPause}
          type="button"
        >
          <Icon name={paused ? 'play' : 'pause'} />
          {paused ? 'Resume sprint' : 'Pause sprint'}
        </button>
        <button
          className="text-ink-muted hover:text-accent dark:text-cream-muted dark:hover:text-accent-bright inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium transition-colors"
          onClick={onEnd}
          type="button"
        >
          <Icon name="stop" />
          End sprint
        </button>
      </div>
    </section>
  );
}
