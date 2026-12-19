export interface HeaderProps {
  onOpenHelp: () => void;
}

export function Header({ onOpenHelp }: HeaderProps) {
  return (
    <header className="border-rule dark:border-rule-dark border-b">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="border-ink bg-ink text-paper dark:border-cream dark:bg-cream dark:text-night grid size-10 shrink-0 place-items-center border-2 font-serif text-2xl leading-none font-semibold italic shadow-[3px_3px_0_0_var(--color-accent)] dark:shadow-[3px_3px_0_0_var(--color-accent-bright)]"
          >
            W
          </span>
          <div className="min-w-0">
            <h1 className="truncate font-serif text-2xl leading-none font-semibold tracking-tight sm:text-3xl">
              Word Weaver
            </h1>
            <p className="text-ink-muted dark:text-cream-muted mt-1 hidden text-sm sm:block">
              Arrange the letters. Every word counts.
            </p>
          </div>
        </div>
        <button
          className="border-ink/25 hover:border-ink hover:bg-paper-raised dark:border-cream/25 dark:hover:border-cream dark:hover:bg-night-raised shrink-0 cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-colors"
          onClick={onOpenHelp}
          type="button"
        >
          Instructions
        </button>
      </div>
    </header>
  );
}
