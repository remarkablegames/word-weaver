import { render, screen } from '@testing-library/react';

import { IssueHeader } from './IssueHeader';

describe('IssueHeader', () => {
  it('shows the sprint label, issue number, difficulty, and word count', () => {
    render(
      <IssueHeader
        difficultyLabel="Standard"
        puzzleNumber={5}
        wordCount={70}
      />,
    );

    expect(screen.getByText(/Sprint · 60 seconds/)).toBeVisible();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Issue No. 05' }),
    ).toBeVisible();
    expect(screen.getByText(/Standard/)).toBeVisible();
    expect(screen.getByText(/70/)).toBeVisible();
  });

  it('pads single-digit issue numbers', () => {
    render(
      <IssueHeader difficultyLabel="Deep" puzzleNumber={3} wordCount={96} />,
    );

    expect(
      screen.getByRole('heading', { level: 2, name: 'Issue No. 03' }),
    ).toBeVisible();
    expect(screen.getByText(/Deep/)).toBeVisible();
    expect(screen.getByText(/96/)).toBeVisible();
  });
});
