import { useState } from 'react';
import { Header } from 'src/components/Header';
import { Hud } from 'src/components/Hud';
import { Instructions } from 'src/components/Instructions';
import { PuzzleHeader } from 'src/components/PuzzleHeader';
import { ResultsPanel } from 'src/components/ResultsPanel';
import { StartPanel } from 'src/components/StartPanel';
import { WordBuilder } from 'src/components/WordBuilder';
import { WordLedger } from 'src/components/WordLedger';
import { useGame } from 'src/hooks/useGame';
import { useGameKeyboard } from 'src/hooks/useGameKeyboard';
import { useStartKeyboard } from 'src/hooks/useStartKeyboard';
import { getGameAnnouncement } from 'src/utils/game';
import { getLedgerEntries } from 'src/utils/gameplay';

export function App() {
  const game = useGame();
  const [helpOpen, setHelpOpen] = useState(false);

  useGameKeyboard({
    disabled: helpOpen || game.status !== 'running',
    onBackspace: game.backspace,
    onClear: game.clear,
    onLetter: game.addLetter,
    onNewLetters: game.newLetters,
    onShuffle: game.shuffle,
    onSubmit: game.submit,
  });

  useStartKeyboard({
    disabled: helpOpen || game.status === 'running',
    onStart: game.start,
  });

  const ledgerEntries = getLedgerEntries(game.puzzle, game.discoveries);

  return (
    <div className="bg-paper text-ink selection:bg-accent/20 selection:text-ink dark:bg-night dark:text-cream dark:selection:bg-accent-bright/25 dark:selection:text-cream relative min-h-screen overflow-x-clip font-sans antialiased">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle,var(--color-ink)_0.55px,transparent_0.6px)] [background-size:18px_18px] opacity-[0.07] dark:bg-[radial-gradient(circle,var(--color-cream)_0.55px,transparent_0.6px)] dark:opacity-[0.05]"
      />

      <div className="relative">
        <Header
          isRunning={game.status === 'running'}
          onEnd={game.end}
          onOpenHelp={() => {
            setHelpOpen(true);
          }}
        />

        <main className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-12 lg:px-8 lg:py-12">
          <div className="min-w-0">
            <PuzzleHeader
              difficultyLabel={game.difficultyLabel}
              puzzleNumber={game.puzzleNumber}
              wordCount={game.totalWords}
            />

            {game.status === 'idle' ? (
              <StartPanel bestScore={game.bestScore} onStart={game.start} />
            ) : game.status === 'finished' ? (
              <ResultsPanel
                bestScore={game.bestScore}
                isNewBest={game.isNewBest}
                longestChain={game.longestChain}
                onTryAgain={game.start}
                score={game.score}
                wordsFound={game.wordsFound}
              />
            ) : (
              <>
                <Hud
                  bestScore={game.bestScore}
                  chain={game.chain}
                  onEnd={game.end}
                  remainingMs={game.remainingMs}
                  score={game.score}
                />
                <WordBuilder
                  input={game.input}
                  inputError={game.inputError}
                  letterOrder={game.letterOrder}
                  message={game.message}
                  onBackspace={game.backspace}
                  onClear={game.clear}
                  onLetter={game.addLetter}
                  onNewLetters={game.newLetters}
                  onShuffle={game.shuffle}
                  onSubmit={game.submit}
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
        {getGameAnnouncement(game.status, game.remainingMs, game.score)}
      </p>

      {helpOpen && (
        <Instructions
          onClose={() => {
            setHelpOpen(false);
          }}
        />
      )}
    </div>
  );
}
