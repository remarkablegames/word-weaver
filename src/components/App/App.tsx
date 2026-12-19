import { useState } from 'react';
import { Header } from 'src/components/Header';
import { HowToPlayDialog } from 'src/components/HowToPlayDialog';
import { IssueHeader } from 'src/components/IssueHeader';
import { SprintHud } from 'src/components/SprintHud';
import { SprintResultsPanel } from 'src/components/SprintResultsPanel';
import { SprintStartPanel } from 'src/components/SprintStartPanel';
import { WordBuilder } from 'src/components/WordBuilder';
import { WordLedger } from 'src/components/WordLedger';
import { useGameKeyboard } from 'src/hooks/useGameKeyboard';
import { useSprintGame } from 'src/hooks/useSprintGame';
import { getLedgerEntries } from 'src/utils/gameplay';
import { getSprintAnnouncement } from 'src/utils/sprint';

export function App() {
  const sprint = useSprintGame();
  const [helpOpen, setHelpOpen] = useState(false);

  useGameKeyboard({
    disabled: helpOpen || sprint.status !== 'running',
    onBackspace: sprint.backspace,
    onClear: sprint.clear,
    onLetter: sprint.addLetter,
    onSubmit: sprint.submit,
  });

  const ledgerEntries = getLedgerEntries(sprint.puzzle, sprint.discoveries);

  return (
    <div className="bg-paper text-ink selection:bg-accent/20 selection:text-ink dark:bg-night dark:text-cream dark:selection:bg-accent-bright/25 dark:selection:text-cream relative min-h-screen overflow-x-clip font-sans antialiased">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle,var(--color-ink)_0.55px,transparent_0.6px)] [background-size:18px_18px] opacity-[0.07] dark:bg-[radial-gradient(circle,var(--color-cream)_0.55px,transparent_0.6px)] dark:opacity-[0.05]"
      />

      <div className="relative">
        <Header
          onOpenHelp={() => {
            setHelpOpen(true);
          }}
        />

        <main className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-12 lg:px-8 lg:py-12">
          <div className="min-w-0">
            <IssueHeader
              difficultyLabel={sprint.difficultyLabel}
              puzzleNumber={sprint.puzzleNumber}
              wordCount={sprint.totalWords}
            />

            {sprint.status === 'idle' ? (
              <SprintStartPanel
                bestScore={sprint.bestScore}
                onStart={sprint.start}
              />
            ) : sprint.status === 'finished' ? (
              <SprintResultsPanel
                bestScore={sprint.bestScore}
                isNewBest={sprint.isNewBest}
                longestChain={sprint.longestChain}
                onTryAgain={sprint.start}
                score={sprint.score}
                wordsFound={sprint.wordsFound}
              />
            ) : (
              <>
                <SprintHud
                  bestScore={sprint.bestScore}
                  chain={sprint.chain}
                  onEnd={sprint.end}
                  remainingMs={sprint.remainingMs}
                  score={sprint.score}
                  stage={sprint.stage}
                  stageWords={sprint.stageWords}
                />
                <WordBuilder
                  input={sprint.input}
                  inputError={sprint.inputError}
                  letterOrder={sprint.letterOrder}
                  message={sprint.message}
                  onBackspace={sprint.backspace}
                  onClear={sprint.clear}
                  onLetter={sprint.addLetter}
                  onShuffle={sprint.shuffle}
                  onSubmit={sprint.submit}
                />
              </>
            )}
          </div>

          <aside
            aria-label="Word ledger"
            className="space-y-8 lg:sticky lg:top-8 lg:self-start"
          >
            <WordLedger entries={ledgerEntries} title="Word ledger" />
          </aside>
        </main>
      </div>

      <p
        aria-atomic="true"
        aria-live="polite"
        className="sr-only"
        role="status"
      >
        {getSprintAnnouncement(sprint.status, sprint.remainingMs, sprint.score)}
      </p>

      {helpOpen && (
        <HowToPlayDialog
          onClose={() => {
            setHelpOpen(false);
          }}
        />
      )}
    </div>
  );
}
