import { render, screen } from '@testing-library/react';
import type { LedgerEntry } from 'src/types/game';

import { WordLedger } from './WordLedger';

describe('WordLedger', () => {
  it('shows an empty state', () => {
    render(<WordLedger entries={[]} title="Ledger" />);

    expect(screen.getByRole('heading', { name: 'Ledger' })).toBeVisible();
    expect(screen.getByText('0 words')).toBeVisible();
    expect(
      screen.getByText('Words you find or reveal will collect here.'),
    ).toBeVisible();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('shows a single revealed word as a hint', () => {
    render(
      <WordLedger
        entries={[{ word: 'wedlock', source: 'revealed' }]}
        title="Ledger"
      />,
    );

    expect(screen.getByText('1 word')).toBeVisible();
    const list = screen.getByRole('list', { name: 'Ledger words' });
    expect(list).toBeVisible();
    expect(screen.getByText('wedlock')).toBeVisible();
    expect(screen.getByText('hint')).toBeVisible();
  });

  it('shows found and revealed entries together', () => {
    const entries: LedgerEntry[] = [
      { word: 'cod', source: 'found' },
      { word: 'wedlock', source: 'revealed' },
    ];
    render(<WordLedger entries={entries} title="Sprint ledger" />);

    expect(screen.getByText('2 words')).toBeVisible();
    expect(
      screen.getByRole('list', { name: 'Sprint ledger words' }),
    ).toBeVisible();
    expect(screen.getByText('cod')).toBeVisible();
    expect(screen.getByText('wedlock')).toBeVisible();
  });
});
