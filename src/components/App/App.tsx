import { useState } from 'react';
import { FreeCompletionPanel } from 'src/components/FreeCompletionPanel';
import { Header } from 'src/components/Header';
import { HowToPlayDialog } from 'src/components/HowToPlayDialog';
import { IssueHeader } from 'src/components/IssueHeader';
import { NextIssueDialog } from 'src/components/NextIssueDialog';
import { ScorePanel } from 'src/components/ScorePanel';
import { SprintHud } from 'src/components/SprintHud';
import { SprintPausedPanel } from 'src/components/SprintPausedPanel';
import { SprintResultsPanel } from 'src/components/SprintResultsPanel';
import { WordBuilder } from 'src/components/WordBuilder';
import { WordLedger } from 'src/components/WordLedger';
import { useFreePlayGame } from 'src/hooks/useFreePlayGame';
import { useGameKeyboard } from 'src/hooks/useGameKeyboard';
import { useSprintGame } from 'src/hooks/useSprintGame';
import type { GameMode } from 'src/types/game';
import { getLedgerEntries } from 'src/utils/gameplay';
import { getSprintAnnouncement } from 'src/utils/sprint';

type DialogType = 'help' | 'next' | null;

export function App() {
  const free = useFreePlayGame();
  const sprint = useSprintGame(free.puzzle);
  const [mode, setMode] = useState<GameMode>('free');
  const [dialog, setDialog] = useState<DialogType>(null);

  const isSprint = mode === 'sprint';
  const active = isSprint ? sprint : free;
  const keyboardDisabled =
    dialog !== null ||
    (isSprint ? sprint.status !== 'running' : free.isComplete);

  useGameKeyboard({
    disabled: keyboardDisabled,
    onBackspace: active.backspace,
    onClear: active.clear,
    onLetter: active.addLetter,
    onSubmit: active.submit,
  });

  const handleOpenHelp = () => {
    if (isSprint && sprint.status === 'running') {
      sprint.pause();
    }

    setDialog('help');
  };

  const handleStartSprint = () => {
    sprint.start();
    setMode('sprint');
  };

  const handleRequestNext = () => {
    if (free.discoveredCount > 0 && !free.isComplete) {
      setDialog('next');
      return;
    }

    free.nextPuzzle();
  };

  const handleConfirmNext = () => {
    free.nextPuzzle();
    setDialog(null);
  };

  const handleBackToFreePlay = () => {
    sprint.discard();
    setMode('free');
  };

  const sprintLedgerEntries = getLedgerEntries(free.puzzle, sprint.discoveries);
  const sprintWordsFound = Object.keys(sprint.discoveries).length;
  const foundCount = free.discoveredCount - free.revealedCount;

  return (
    <div className="bg-paper text-ink selection:bg-accent/20 selection:text-ink dark:bg-night dark:text-cream dark:selection:bg-accent-bright/25 dark:selection:text-cream relative min-h-screen overflow-x-clip font-sans antialiased">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle,var(--color-ink)_0.55px,transparent_0.6px)] [background-size:18px_18px] opacity-[0.07] dark:bg-[radial-gradient(circle,var(--color-cream)_0.55px,transparent_0.6px)] dark:opacity-[0.05]"
      />

      <div className="relative">
        <Header onOpenHelp={handleOpenHelp} />

        <main className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-12 lg:px-8 lg:py-12">
          <div className="min-w-0">
            <IssueHeader
              difficultyLabel={free.difficultyLabel}
              isSprint={isSprint}
              onRequestNext={handleRequestNext}
              onStartSprint={handleStartSprint}
              puzzleNumber={free.puzzleNumber}
              wordCount={free.totalWords}
            />

            {isSprint ? (
              <>
                {(sprint.status === 'running' ||
                  sprint.status === 'paused') && (
                  <SprintHud
                    bestScore={sprint.bestScore}
                    chain={sprint.chain}
                    onEnd={sprint.end}
                    onPause={sprint.pause}
                    onResume={sprint.resume}
                    remainingMs={sprint.remainingMs}
                    score={sprint.score}
                    status={sprint.status}
                  />
                )}

                {sprint.status === 'paused' ? (
                  <SprintPausedPanel />
                ) : sprint.status === 'finished' ? (
                  <SprintResultsPanel
                    bestScore={Math.max(sprint.bestScore, sprint.score)}
                    isNewBest={sprint.isNewBest}
                    longestChain={sprint.longestChain}
                    onBackToFreePlay={handleBackToFreePlay}
                    onTryAgain={sprint.start}
                    score={sprint.score}
                    wordsFound={sprintWordsFound}
                  />
                ) : (
                  <WordBuilder
                    input={sprint.input}
                    inputError={sprint.inputError}
                    letterOrder={sprint.letterOrder}
                    message={sprint.message}
                    mode="sprint"
                    onBackspace={sprint.backspace}
                    onClear={sprint.clear}
                    onLetter={sprint.addLetter}
                    onShuffle={sprint.shuffle}
                    onSubmit={sprint.submit}
                  />
                )}
              </>
            ) : free.isComplete ? (
              <FreeCompletionPanel
                foundCount={foundCount}
                maxScore={free.maxScore}
                onNextIssue={free.nextPuzzle}
                revealedCount={free.revealedCount}
                score={free.score}
              />
            ) : (
              <WordBuilder
                input={free.input}
                inputError={free.inputError}
                letterOrder={free.letterOrder}
                message={free.message}
                mode="free"
                onBackspace={free.backspace}
                onClear={free.clear}
                onLetter={free.addLetter}
                onReveal={free.reveal}
                onShuffle={free.shuffle}
                onSubmit={free.submit}
              />
            )}
          </div>

          <aside
            aria-label="Score and ledger"
            className="space-y-8 lg:sticky lg:top-8 lg:self-start"
          >
            {isSprint ? (
              <WordLedger entries={sprintLedgerEntries} title="Sprint ledger" />
            ) : (
              <>
                <ScorePanel
                  foundCount={foundCount}
                  maxScore={free.maxScore}
                  rankProgress={free.rankProgress}
                  revealedCount={free.revealedCount}
                  score={free.score}
                  totalWords={free.totalWords}
                />
                <WordLedger entries={free.ledgerEntries} title="Ledger" />
              </>
            )}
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

      {dialog === 'help' && (
        <HowToPlayDialog
          onClose={() => {
            setDialog(null);
          }}
        />
      )}

      {dialog === 'next' && (
        <NextIssueDialog
          onCancel={() => {
            setDialog(null);
          }}
          onConfirm={handleConfirmNext}
          puzzleNumber={free.puzzleNumber}
        />
      )}
    </div>
  );
}
