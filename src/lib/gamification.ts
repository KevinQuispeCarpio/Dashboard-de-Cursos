export const XP_PER_LESSON = 100;
export const XP_PER_LEVEL = 1000;

export function calculateLevel(points: number): number {
  return Math.floor(points / XP_PER_LEVEL) + 1;
}
