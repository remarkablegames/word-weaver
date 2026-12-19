import { render, screen } from '@testing-library/react';

import { WordLedger } from './WordLedger';

describe('WordLedger', () => {
  it('shows an empty state', () => {
    render(<WordLedger entries={[]} title="Word ledger" />);

    expect(screen.getByRole('heading', { name: 'Word ledger' })).toBeVisible();
    expect(screen.getByText('0 words')).toBeVisible();
    expect(screen.getByText('Words you find will collect here.')).toBeVisible();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('shows singular copy and found words', () => {
    render(<WordLedger entries={[{ word: 'cod' }]} title="Ledger" />);

    expect(screen.getByText('1 word')).toBeVisible();
    const list = screen.getByRole('list', { name: 'Ledger words' });
    expect(list).toBeVisible();
    expect(screen.getByText('cod')).toBeVisible();
  });

  it('shows multiple found entries', () => {
    render(
      <WordLedger
        entries={[{ word: 'cod' }, { word: 'code' }]}
        title="Word ledger"
      />,
    );

    expect(screen.getByText('2 words')).toBeVisible();
    expect(
      screen.getByRole('list', { name: 'Word ledger words' }),
    ).toBeVisible();
    expect(screen.getByText('cod')).toBeVisible();
    expect(screen.getByText('code')).toBeVisible();
  });
});
