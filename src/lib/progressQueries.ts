import { db, LessonProgress, eq, and } from 'astro:db';

/**
 * Ids de lecciones que un usuario ha completado. Set vacio si no hay
 * usuario (visitantes anonimos en paginas publicas).
 */
export async function getCompletedLessonIds(userId: number | undefined): Promise<Set<string>> {
  if (!userId) return new Set();

  const rows = await db
    .select({ lessonId: LessonProgress.lessonId })
    .from(LessonProgress)
    .where(and(eq(LessonProgress.userId, userId), eq(LessonProgress.isCompleted, true)));

  return new Set(rows.map(row => row.lessonId));
}
