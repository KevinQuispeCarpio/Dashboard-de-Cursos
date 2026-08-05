import { describe, expect, it } from 'vitest';
import { withCompletion } from './progress';

describe('withCompletion', () => {
  const lessons = [
    { id: 'l1', title: 'Intro' },
    { id: 'l2', title: 'Islands' },
    { id: 'l3', title: 'Actions' },
  ];

  it('marks lessons present in the completed set', () => {
    const result = withCompletion(lessons, new Set(['l1', 'l3']));
    expect(result.map(l => l.isCompleted)).toEqual([true, false, true]);
  });

  it('marks everything incomplete for an empty set (e.g. anonymous visitor)', () => {
    const result = withCompletion(lessons, new Set());
    expect(result.every(l => l.isCompleted === false)).toBe(true);
  });

  it('preserves the original lesson fields', () => {
    const result = withCompletion(lessons, new Set(['l2']));
    expect(result[1]).toMatchObject({ id: 'l2', title: 'Islands', isCompleted: true });
  });

  it("does not leak one user's progress into another lesson set", () => {
    const userACompleted = new Set(['l1']);
    const userBCompleted = new Set<string>();

    const forA = withCompletion(lessons, userACompleted);
    const forB = withCompletion(lessons, userBCompleted);

    expect(forA[0].isCompleted).toBe(true);
    expect(forB[0].isCompleted).toBe(false);
  });
});
