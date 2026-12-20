import { Button } from 'src/components/Button';
import { Icon } from 'src/components/Icon';
import {
  formatClock,
  getNextMomentumBonus,
  isFinalStretch,
} from 'src/utils/game';

export interface HudProps {
  remainingMs: number;
  score: number;
  chain: number;
  bestScore: number;
  onEnd: () => void;
}

export function Hud({ bestScore, chain, onEnd, remainingMs, score }: HudProps) {
  const finalStretch = isFinalStretch(remainingMs);
  const nextBonus = getNextMomentumBonus(chain);

  return (
    <section
      aria-label="Game status"
      className="border-rule bg-paper-raised dark:border-rule-dark dark:bg-night-raised mb-6 rounded-sm border px-3 py-3 sm:px-5 sm:py-4"
    >
      <dl className="grid grid-cols-[1fr_1fr_1fr] gap-x-3 sm:grid-cols-2 sm:grid-rows-2 sm:gap-x-4 sm:gap-y-4">
        <div>
          <dt className="text-ink-muted dark:text-cream-muted flex items-center gap-1.5 text-sm">
            <Icon name="clock" className="size-3.5" />
            Time
          </dt>

          <dd
            aria-label="Time remaining"
            className={`mt-1 font-serif text-2xl leading-none font-semibold tracking-tight tabular-nums sm:text-4xl ${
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
          <dd className="mt-1 font-serif text-2xl leading-none font-semibold tracking-tight tabular-nums sm:text-4xl">
            {score}
          </dd>
        </div>

        <div>
          <dt className="text-ink-muted dark:text-cream-muted text-sm">
            Chain
          </dt>

          <dd className="mt-1 text-base leading-tight font-semibold sm:leading-normal">
            {chain}{' '}
            <span className="text-ink-muted dark:text-cream-muted text-sm font-normal sm:text-base">
              · next +{nextBonus}
            </span>
          </dd>
        </div>

        <div className="hidden sm:block">
          <dt className="text-ink-muted dark:text-cream-muted text-sm">Best</dt>

          <dd className="mt-1 font-serif text-3xl leading-none font-semibold tracking-tight tabular-nums sm:text-4xl">
            {bestScore}
          </dd>
        </div>
      </dl>

      <div className="border-rule dark:border-rule-dark mt-4 hidden items-center justify-between gap-2 border-t pt-4 sm:flex">
        <p className="text-ink-muted dark:text-cream-muted text-sm">
          Valid words add time.
        </p>

        <Button variant="ghost" onClick={onEnd}>
          <Icon name="stop" />
          End game
        </Button>
      </div>
    </section>
  );
}
