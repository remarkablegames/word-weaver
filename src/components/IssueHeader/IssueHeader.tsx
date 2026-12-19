import { Icon } from 'src/components/Icon';

export interface IssueHeaderProps {
  puzzleNumber: number;
  difficultyLabel: string;
  wordCount: number;
  isSprint: boolean;
  onStartSprint: () => void;
  onRequestNext: () => void;
}

export function IssueHeader({
  difficultyLabel,
  isSprint,
  onRequestNext,
  onStartSprint,
  puzzleNumber,
  wordCount,
}: IssueHeaderProps) {
  return (
    <header className="border-ink dark:border-cream mb-6 flex flex-wrap items-end justify-between gap-4 border-b-2 pb-4">
      <div>
        <p className="text-accent dark:text-accent-bright flex items-center gap-2 text-sm font-semibold tracking-[0.18em] uppercase">
          <span
            aria-hidden="true"
            className="bg-accent dark:bg-accent-bright inline-block size-2"
          />
          {isSprint ? 'Sprint' : 'Free play · No timer'}
        </p>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h2
            className="font-serif text-4xl leading-none font-semibold tracking-tight sm:text-5xl"
            id="issue-heading"
          >
            Issue No. {String(puzzleNumber).padStart(2, '0')}
          </h2>
          <p className="text-ink-muted dark:text-cream-muted text-sm font-medium tracking-[0.14em] uppercase">
            {difficultyLabel} <span aria-hidden="true">·</span> {wordCount}{' '}
            words
          </p>
        </div>
      </div>

      {!isSprint && (
        <div className="flex flex-wrap items-center gap-3">
          <button
            className="border-ink/25 hover:border-accent hover:text-accent dark:border-cream/25 dark:hover:border-accent-bright dark:hover:text-accent-bright inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors"
            onClick={onStartSprint}
            type="button"
          >
            <Icon name="clock" />
            Sprint
          </button>
          <button
            className="decoration-ink/30 hover:text-accent hover:decoration-accent dark:decoration-cream/30 dark:hover:text-accent-bright dark:hover:decoration-accent-bright inline-flex items-center gap-1.5 px-1 py-2 text-sm font-medium underline decoration-1 underline-offset-4 transition-colors"
            onClick={onRequestNext}
            type="button"
          >
            Next issue
            <Icon name="arrowRight" />
          </button>
        </div>
      )}
    </header>
  );
}
