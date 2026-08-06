export const XP_PER_LESSON = 100;
export const XP_PER_LEVEL = 1000;

export function calculateLevel(points: number): number {
  return Math.floor(points / XP_PER_LEVEL) + 1;
}

// Prefijos usados al escribir en ActivityFeed, para poder distinguir el tipo
// de evento sin depender de coincidencias frágiles de texto libre.
export const ACTIVITY_PREFIX = {
  lesson: 'Leccion completada:',
  levelUp: 'Nivel alcanzado:',
  courseCompleted: 'Curso completado:',
} as const;

/**
 * Cuenta los días consecutivos (terminando hoy) en los que hay al menos
 * una marca de tiempo de actividad. Si hoy no tiene actividad, la racha es 0.
 */
export function calculateStreak(activityTimestamps: Date[], now = new Date()): number {
  const activeDays = new Set(activityTimestamps.map(d => d.toDateString()));

  let streak = 0;
  const cursor = new Date(now);

  while (activeDays.has(cursor.toDateString())) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

/**
 * Si alguna de las marcas de tiempo cae en el día de hoy (hora local).
 */
export function hasActivityToday(activityTimestamps: Date[], now = new Date()): boolean {
  const today = now.toDateString();
  return activityTimestamps.some(d => d.toDateString() === today);
}
