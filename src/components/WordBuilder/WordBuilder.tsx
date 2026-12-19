import { Icon } from 'src/components/Icon';
import type { Message, MessageTone } from 'src/types/game';

interface WordBuilderBaseProps {
  letterOrder: string;
  input: string;
  message: Message | null;
  inputError: boolean;
  onLetter: (letter: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onShuffle: () => void;
  onSubmit: () => void;
}

export interface FreeWordBuilderProps extends WordBuilderBaseProps {
  mode: 'free';
  onReveal: () => void;
}

export interface SprintWordBuilderProps extends WordBuilderBaseProps {
  mode: 'sprint';
  onReveal?: undefined;
}

export type WordBuilderProps = FreeWordBuilderProps | SprintWordBuilderProps;

const STATUS_TONES: Record<MessageTone, string> = {
  error: 'text-accent dark:text-accent-bright',
  info: 'text-ink-muted dark:text-cream-muted',
  success: 'text-positive dark:text-positive-dark',
};

const SECONDARY_BUTTON =
  'inline-flex items-center justify-center gap-1.5 rounded-sm border border-ink/20 px-3 py-2.5 text-sm font-medium transition-colors hover:border-ink hover:bg-paper-raised disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-ink/20 disabled:hover:bg-transparent dark:border-cream/20 dark:hover:border-cream dark:hover:bg-night-raised dark:disabled:hover:border-cream/20 dark:disabled:hover:bg-transparent';

export function WordBuilder(props: WordBuilderProps) {
  const {
    input,
    inputError,
    letterOrder,
    message,
    onBackspace,
    onClear,
    onLetter,
    onShuffle,
    onSubmit,
  } = props;
  const hasInput = input.length > 0;
  const upperInput = input.toUpperCase();
  const statusTone = message === null ? '' : STATUS_TONES[message.tone];

  return (
    <section aria-label="Build a word">
      <div
        aria-label="Your word"
        className={`relative border-b-2 pb-3 transition-colors ${
          inputError
            ? 'animate-shake border-accent dark:border-accent-bright motion-reduce:animate-none'
            : 'border-ink dark:border-cream'
        }`}
        role="group"
      >
        <div className="flex min-h-16 items-end sm:min-h-24">
          {hasInput ? (
            <>
              <p className="font-serif text-5xl leading-[0.9] font-semibold tracking-[0.06em] break-all uppercase sm:text-7xl">
                {upperInput}
              </p>
              <span
                aria-hidden="true"
                className="bg-accent dark:bg-accent-bright mb-1 ml-1.5 inline-block h-9 w-1 shrink-0 sm:h-12"
              />
            </>
          ) : (
            <p className="text-ink-muted dark:text-cream-muted pb-1 font-serif text-2xl leading-tight italic sm:text-3xl">
              Type or tap letters&hellip;
            </p>
          )}
        </div>
      </div>

      <p
        aria-atomic="true"
        aria-live="polite"
        className={`mt-3 min-h-6 text-sm font-medium ${statusTone}`}
        role="status"
      >
        {message !== null && (
          <span
            className="animate-rise inline-block motion-reduce:animate-none"
            key={message.id}
          >
            {message.text}
          </span>
        )}
      </p>

      <div
        aria-label="Letter tiles"
        className="mt-5 flex flex-wrap justify-center gap-2 sm:gap-3"
        role="group"
      >
        {Array.from(letterOrder).map((letter) => {
          const used = input.includes(letter);
          const upperLetter = letter.toUpperCase();

          return (
            <button
              aria-disabled={used}
              aria-label={
                used
                  ? `${upperLetter}, already used`
                  : `Add letter ${upperLetter}`
              }
              className={`inline-flex size-14 items-center justify-center rounded-sm border-2 font-serif text-3xl leading-none font-semibold transition-all duration-150 motion-reduce:transition-none sm:size-16 sm:text-4xl lg:size-18 lg:text-5xl ${
                used
                  ? 'border-rule text-ink-muted/45 decoration-accent/70 dark:border-rule-dark dark:text-cream-muted/45 dark:decoration-accent-bright/70 cursor-default border-dashed bg-transparent line-through decoration-2'
                  : 'border-ink bg-ink text-paper dark:border-cream dark:bg-cream dark:text-night shadow-[3px_3px_0_0_var(--color-accent)] hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_var(--color-accent)] active:translate-y-0 active:shadow-none dark:shadow-[3px_3px_0_0_var(--color-accent-bright)] dark:hover:shadow-[5px_5px_0_0_var(--color-accent-bright)]'
              }`}
              data-letter-tile
              key={letter}
              onClick={() => {
                onLetter(letter);
              }}
              type="button"
            >
              {upperLetter}
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <button
            className="border-ink bg-ink text-paper hover:border-accent hover:bg-accent hover:text-on-accent disabled:border-rule disabled:text-ink-muted/70 disabled:hover:border-rule disabled:hover:text-ink-muted/70 dark:border-cream dark:bg-cream dark:text-night dark:hover:border-accent-bright dark:hover:bg-accent-bright dark:hover:text-night dark:disabled:border-rule-dark dark:disabled:text-cream-muted/60 dark:disabled:hover:border-rule-dark dark:disabled:hover:text-cream-muted/60 inline-flex w-full items-center justify-center gap-2 rounded-sm border px-6 py-3 text-sm font-semibold tracking-[0.14em] uppercase transition-colors disabled:cursor-not-allowed disabled:bg-transparent disabled:hover:bg-transparent sm:w-auto dark:disabled:bg-transparent dark:disabled:hover:bg-transparent"
            disabled={!hasInput}
            onClick={onSubmit}
            type="button"
          >
            Add word
            <Icon name="arrowRight" />
          </button>

          <div className="grid grid-cols-3 gap-2 sm:flex sm:gap-2">
            <button
              className={SECONDARY_BUTTON}
              disabled={!hasInput}
              onClick={onClear}
              type="button"
            >
              Clear
            </button>
            <button
              aria-label="Undo last letter"
              className={SECONDARY_BUTTON}
              disabled={!hasInput}
              onClick={onBackspace}
              type="button"
            >
              <Icon name="backspace" />
              Undo
            </button>
            <button
              className={SECONDARY_BUTTON}
              onClick={onShuffle}
              type="button"
            >
              <Icon name="shuffle" />
              Shuffle
            </button>
          </div>
        </div>

        {props.mode === 'free' && (
          <div className="border-rule dark:border-rule-dark flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-ink-muted dark:text-cream-muted text-sm leading-relaxed">
              Stuck? Reveal a word for your ledger. It earns no points.
            </p>
            <button
              className="border-accent/50 text-accent hover:bg-accent hover:text-on-accent dark:border-accent-bright/50 dark:text-accent-bright dark:hover:bg-accent-bright dark:hover:text-night inline-flex shrink-0 items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors"
              onClick={props.onReveal}
              type="button"
            >
              <Icon name="bulb" />
              Reveal a word
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
