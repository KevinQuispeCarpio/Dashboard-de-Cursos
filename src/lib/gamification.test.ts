import { describe, expect, it } from 'vitest';
import { XP_PER_LEVEL, calculateLevel, calculateStreak, hasActivityToday } from './gamification';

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

describe('calculateStreak', () => {
  const day = (offsetFromNow: number, now: Date) => {
    const d = new Date(now);
    d.setDate(d.getDate() - offsetFromNow);
    return d;
  };

  it('is 0 when there is no activity today', () => {
    const now = new Date('2026-08-05T12:00:00Z');
    expect(calculateStreak([day(1, now)], now)).toBe(0);
  });

  it('counts consecutive days ending today', () => {
    const now = new Date('2026-08-05T12:00:00Z');
    const activity = [day(0, now), day(1, now), day(2, now)];
    expect(calculateStreak(activity, now)).toBe(3);
  });

  it('stops counting at the first gap', () => {
    const now = new Date('2026-08-05T12:00:00Z');
    const activity = [day(0, now), day(1, now), day(3, now)];
    expect(calculateStreak(activity, now)).toBe(2);
  });
});

describe('hasActivityToday', () => {
  const day = (offsetFromNow: number, now: Date) => {
    const d = new Date(now);
    d.setDate(d.getDate() - offsetFromNow);
    return d;
  };

  it('is false with no activity', () => {
    expect(hasActivityToday([])).toBe(false);
  });

  it('is false when the only activity was yesterday', () => {
    const now = new Date('2026-08-05T12:00:00Z');
    expect(hasActivityToday([day(1, now)], now)).toBe(false);
  });

  it('is true when at least one timestamp is today', () => {
    const now = new Date('2026-08-05T12:00:00Z');
    expect(hasActivityToday([day(3, now), day(0, now)], now)).toBe(true);
  });
});
