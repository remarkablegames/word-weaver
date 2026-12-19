import type { LedgerEntry } from 'src/types/game';

export interface WordLedgerProps {
  title: string;
  entries: LedgerEntry[];
}

export function WordLedger({ entries, title }: WordLedgerProps) {
  return (
    <section
      aria-labelledby="ledger-heading"
      className="border-ink dark:border-cream border-t-2 pt-4"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2
          className="font-serif text-xl font-semibold tracking-tight"
          id="ledger-heading"
        >
          {title}
        </h2>
        <p className="text-ink-muted dark:text-cream-muted text-sm">
          {entries.length} {entries.length === 1 ? 'word' : 'words'}
        </p>
      </div>

      {entries.length === 0 ? (
        <p className="text-ink-muted dark:text-cream-muted mt-4 text-sm leading-relaxed">
          Words you find or reveal will collect here.
        </p>
      ) : (
        <ul
          aria-label={`${title} words`}
          className="mt-3 flex flex-wrap gap-x-4 gap-y-2"
        >
          {entries.map((entry) => (
            <li
              className="animate-rise text-sm font-medium tracking-wide uppercase motion-reduce:animate-none"
              key={entry.word}
            >
              <span
                className={
                  entry.source === 'revealed'
                    ? 'text-ink-muted decoration-accent/70 dark:text-cream-muted dark:decoration-accent-bright/70 line-through decoration-2'
                    : undefined
                }
              >
                {entry.word}
              </span>
              {entry.source === 'revealed' && (
                <span className="text-ink-muted dark:text-cream-muted ml-1.5 font-sans text-xs tracking-normal normal-case">
                  hint
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
