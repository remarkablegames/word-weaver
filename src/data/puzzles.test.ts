import { PUZZLES } from './puzzles';

describe('puzzle deck', () => {
  it('has 20 unique sets per difficulty and never uses S', () => {
    expect(PUZZLES).toHaveLength(60);
    expect(new Set(PUZZLES.map((puzzle) => puzzle.id)).size).toBe(60);
    expect(new Set(PUZZLES.map((puzzle) => puzzle.letters)).size).toBe(60);

    for (const difficulty of ['easy', 'normal', 'hard'] as const) {
      expect(
        PUZZLES.filter((puzzle) => puzzle.difficulty === difficulty),
      ).toHaveLength(20);
    }

    expect(PUZZLES.every((puzzle) => !puzzle.letters.includes('s'))).toBe(true);
    expect(
      PUZZLES.flatMap((puzzle) => puzzle.answers).every(
        (answer) => !answer.includes('s'),
      ),
    ).toBe(true);
  });
});
