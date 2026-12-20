import { Button } from 'src/components/Button';
import { Icon } from 'src/components/Icon';
import { NEW_LETTERS_PENALTY_MS } from 'src/constants';
import { playHoverSound } from 'src/services/sound';
import type { Message, MessageTone } from 'src/types';

export interface WordBuilderProps {
  letterOrder: string;
  input: string;
  message: Message | null;
  inputError: boolean;
  onLetter: (letter: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onShuffle: () => void;
  onNewLetters: () => void;
  onSubmit: () => void;
}

const STATUS_TONES: Record<MessageTone, string> = {
  error: 'text-accent dark:text-accent-bright',
  info: 'text-ink-muted dark:text-cream-muted',
  success: 'text-positive dark:text-positive-dark',
};

export function WordBuilder({
  input,
  inputError,
  letterOrder,
  message,
  onBackspace,
  onClear,
  onLetter,
  onNewLetters,
  onShuffle,
  onSubmit,
}: WordBuilderProps) {
  const hasInput = input.length > 0;
  const upperInput = input.toUpperCase();
  const statusTone = message === null ? '' : STATUS_TONES[message.tone];
  const penaltySeconds = NEW_LETTERS_PENALTY_MS / 1000;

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
                  : 'border-ink bg-ink text-paper dark:border-cream dark:bg-cream dark:text-night cursor-pointer shadow-[3px_3px_0_0_var(--color-accent)] hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_var(--color-accent)] active:translate-y-0 active:shadow-none dark:shadow-[3px_3px_0_0_var(--color-accent-bright)] dark:hover:shadow-[5px_5px_0_0_var(--color-accent-bright)]'
              }`}
              data-letter-tile
              key={letter}
              onClick={() => {
                onLetter(letter);
              }}
              onPointerEnter={(event) => {
                if (!used && event.pointerType !== 'touch') {
                  playHoverSound();
                }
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
          <Button
            variant="primary"
            disabled={!hasInput}
            onClick={onSubmit}
            className="w-full sm:w-auto"
          >
            Add word
            <Icon name="arrowRight" />
          </Button>

          <div className="grid grid-cols-3 gap-2 sm:flex sm:gap-2">
            <Button variant="secondary" disabled={!hasInput} onClick={onClear}>
              Clear
            </Button>
            <Button
              variant="secondary"
              aria-label="Undo last letter"
              disabled={!hasInput}
              onClick={onBackspace}
            >
              <Icon name="backspace" />
              Undo
            </Button>
            <Button variant="secondary" onClick={onShuffle}>
              <Icon name="shuffle" />
              Shuffle
            </Button>
          </div>
        </div>

        <div className="border-rule dark:border-rule-dark flex flex-wrap items-center gap-x-3 gap-y-2 border-t pt-4">
          <Button variant="secondary" onClick={onNewLetters}>
            <Icon name="refresh" />
            New letters{' '}
            <span className="text-ink-muted dark:text-cream-muted font-normal">
              −{penaltySeconds}s
            </span>
          </Button>
          <p className="text-ink-muted dark:text-cream-muted text-sm">
            or press Space
          </p>
        </div>
      </div>
    </section>
  );
}
