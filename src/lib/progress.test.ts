import { describe, expect, it } from 'vitest';
import { getCategoryProgress, isCourseCompleted, shouldAwardXp, withCompletion } from './progress';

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

describe('isCourseCompleted', () => {
  it('is false for a course with no lessons', () => {
    expect(isCourseCompleted([])).toBe(false);
  });

  it('is false when at least one lesson is incomplete', () => {
    expect(isCourseCompleted([{ isCompleted: true }, { isCompleted: false }])).toBe(false);
  });

  it('is true only when every lesson is completed', () => {
    expect(isCourseCompleted([{ isCompleted: true }, { isCompleted: true }])).toBe(true);
  });
});

describe('shouldAwardXp', () => {
  it('awards XP the first time a lesson is completed', () => {
    expect(shouldAwardXp(false, false)).toBe(true);
  });

  it('does not award XP again after toggling an already-rewarded lesson off and on', () => {
    expect(shouldAwardXp(false, true)).toBe(false);
  });

  it('does not award XP when marking a lesson as incomplete', () => {
    expect(shouldAwardXp(true, true)).toBe(false);
  });
});

describe('getCategoryProgress', () => {
  const courses = [
    { id: 'c1', category: 'Web Development' },
    { id: 'c2', category: 'Web Development' },
    { id: 'c3', category: 'UI/UX Design' },
  ];
  const lessons = [
    { courseId: 'c1', isCompleted: true },
    { courseId: 'c1', isCompleted: false },
    { courseId: 'c2', isCompleted: true },
    { courseId: 'c3', isCompleted: false },
  ];

  it('is 0 for a category with no courses', () => {
    expect(getCategoryProgress(courses, lessons, 'Data Science')).toBe(0);
  });

  it('computes completed/total lessons across all courses in the category', () => {
    expect(getCategoryProgress(courses, lessons, 'Web Development')).toBe(67);
  });

  it('does not mix lessons from other categories', () => {
    expect(getCategoryProgress(courses, lessons, 'UI/UX Design')).toBe(0);
  });
});
