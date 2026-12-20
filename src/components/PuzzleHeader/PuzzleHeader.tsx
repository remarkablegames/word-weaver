export interface PuzzleHeaderProps {
  puzzleNumber: number;
  difficultyLabel: string;
  wordCount: number;
}

export function PuzzleHeader({
  difficultyLabel,
  puzzleNumber,
  wordCount,
}: PuzzleHeaderProps) {
  return (
    <header className="border-ink dark:border-cream mb-6 hidden flex-wrap items-end justify-between gap-4 border-b-2 pb-4 sm:flex">
      <div>
        <p className="text-accent dark:text-accent-bright flex items-center gap-2 text-sm font-semibold tracking-[0.18em] uppercase">
          <span
            aria-hidden="true"
            className="bg-accent dark:bg-accent-bright inline-block size-2"
          />
          Game · time bank
        </p>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h2
            className="font-serif text-4xl leading-none font-semibold tracking-tight sm:text-5xl"
            id="puzzle-heading"
          >
            Puzzle No. {String(puzzleNumber).padStart(2, '0')}
          </h2>
          <p className="text-ink-muted dark:text-cream-muted text-sm font-medium tracking-[0.14em] uppercase">
            {difficultyLabel} <span aria-hidden="true">·</span> {wordCount}{' '}
            words
          </p>
        </div>
      </div>
    </header>
  );
}
