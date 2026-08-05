import { describe, expect, it } from 'vitest';
import { XP_PER_LEVEL, calculateLevel } from './gamification';

describe('calculateLevel', () => {
  it('starts at level 1 with 0 points', () => {
    expect(calculateLevel(0)).toBe(1);
  });

  it('stays at level 1 until the first threshold is reached', () => {
    expect(calculateLevel(XP_PER_LEVEL - 1)).toBe(1);
  });

  it('advances a level at each XP_PER_LEVEL threshold', () => {
    expect(calculateLevel(XP_PER_LEVEL)).toBe(2);
    expect(calculateLevel(XP_PER_LEVEL * 2)).toBe(3);
  });
});
