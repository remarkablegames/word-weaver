import { render, screen } from '@testing-library/react';
import type { RankProgress } from 'src/types/game';

import { ScorePanel } from './ScorePanel';

const BYLINE_PROGRESS: RankProgress = {
  rank: { name: 'First Draft', threshold: 0 },
  nextRank: { name: 'Byline', threshold: 0.1 },
  pointsToNext: 1,
};

const SECTION_PROGRESS: RankProgress = {
  rank: { name: 'Columnist', threshold: 0.25 },
  nextRank: { name: 'Section Editor', threshold: 0.45 },
  pointsToNext: 3,
};

const TOP_PROGRESS: RankProgress = {
  rank: { name: 'Editor-in-Chief', threshold: 0.85 },
  nextRank: null,
  pointsToNext: 0,
};

describe('ScorePanel', () => {
  it('shows score, rank progress, and singular points to next rank', () => {
    const { container } = render(
      <ScorePanel
        foundCount={1}
        maxScore={17}
        rankProgress={BYLINE_PROGRESS}
        revealedCount={0}
        score={1}
        totalWords={5}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Score' })).toBeVisible();
    expect(screen.getByText('First Draft')).toBeVisible();
    expect(screen.getByText('1 point to Byline.')).toBeVisible();
    expect(screen.getByText('1 / 5')).toBeVisible();
    expect(screen.getByText('Revealed')).toBeVisible();

    const progressbar = screen.getByRole('progressbar', {
      name: 'Score progress',
    });
    expect(progressbar).toHaveAttribute('aria-valuenow', '1');
    expect(progressbar).toHaveAttribute('aria-valuemax', '17');
    expect(progressbar.firstElementChild).toHaveStyle({ width: '6%' });
    expect(container.querySelector('[role="progressbar"]')).not.toBeNull();
  });

  it('uses plural points for larger gaps', () => {
    render(
      <ScorePanel
        foundCount={3}
        maxScore={17}
        rankProgress={SECTION_PROGRESS}
        revealedCount={2}
        score={5}
        totalWords={5}
      />,
    );

    expect(screen.getByText('Columnist')).toBeVisible();
    expect(screen.getByText('3 points to Section Editor.')).toBeVisible();
  });

  it('shows the top rank state', () => {
    render(
      <ScorePanel
        foundCount={10}
        maxScore={17}
        rankProgress={TOP_PROGRESS}
        revealedCount={1}
        score={17}
        totalWords={11}
      />,
    );

    expect(screen.getByText('Editor-in-Chief')).toBeVisible();
    expect(screen.getByText('Top rank reached.')).toBeVisible();
    expect(
      screen.getByRole('progressbar', { name: 'Score progress' })
        .firstElementChild,
    ).toHaveStyle({ width: '100%' });
  });
});
