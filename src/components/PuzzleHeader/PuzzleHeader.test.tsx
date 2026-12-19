import { render, screen } from '@testing-library/react';

import { PuzzleHeader } from './PuzzleHeader';

describe('PuzzleHeader', () => {
  it('shows the game label, puzzle number, difficulty, and word count', () => {
    render(
      <PuzzleHeader difficultyLabel="Normal" puzzleNumber={5} wordCount={70} />,
    );

    expect(screen.getByText(/Game · time bank/)).toBeVisible();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Puzzle No. 05' }),
    ).toBeVisible();
    expect(screen.getByText(/Normal/)).toBeVisible();
    expect(screen.getByText(/70/)).toBeVisible();
  });

  it('pads single-digit puzzle numbers', () => {
    render(
      <PuzzleHeader difficultyLabel="Hard" puzzleNumber={3} wordCount={96} />,
    );

    expect(
      screen.getByRole('heading', { level: 2, name: 'Puzzle No. 03' }),
    ).toBeVisible();
    expect(screen.getByText(/Hard/)).toBeVisible();
    expect(screen.getByText(/96/)).toBeVisible();
  });
});
