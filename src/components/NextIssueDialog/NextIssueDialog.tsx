import { Dialog } from 'src/components/Dialog';

export interface NextIssueDialogProps {
  puzzleNumber: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export function NextIssueDialog({
  onCancel,
  onConfirm,
  puzzleNumber,
}: NextIssueDialogProps) {
  const label = String(puzzleNumber).padStart(2, '0');

  return (
    <Dialog onClose={onCancel} title="Move to the next issue?">
      <p className="text-ink-muted dark:text-cream-muted text-base leading-relaxed">
        You have partial progress on Issue No. {label}. Moving on leaves those
        words and this issue&rsquo;s score behind.
      </p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          className="border-ink/25 hover:border-ink hover:bg-paper dark:border-cream/25 dark:hover:border-cream dark:hover:bg-night inline-flex items-center justify-center rounded-sm border px-5 py-2.5 text-sm font-medium transition-colors"
          onClick={onCancel}
          type="button"
        >
          Keep playing
        </button>
        <button
          className="border-ink bg-ink text-paper hover:border-accent hover:bg-accent hover:text-on-accent dark:border-cream dark:bg-cream dark:text-night dark:hover:border-accent-bright dark:hover:bg-accent-bright dark:hover:text-night inline-flex items-center justify-center rounded-sm border px-5 py-2.5 text-sm font-semibold tracking-[0.14em] uppercase transition-colors"
          onClick={onConfirm}
          type="button"
        >
          Next issue
        </button>
      </div>
    </Dialog>
  );
}
