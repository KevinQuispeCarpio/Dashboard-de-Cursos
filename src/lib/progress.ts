/**
 * Mezcla una lista de lecciones con el progreso de un usuario. Pura y
 * testeable: no toca la base de datos (ver progressQueries.ts para eso).
 */
export function withCompletion<T extends { id: string }>(
  lessons: T[],
  completedLessonIds: ReadonlySet<string>,
): (T & { isCompleted: boolean })[] {
  return lessons.map(lesson => ({
    ...lesson,
    isCompleted: completedLessonIds.has(lesson.id),
  }));
}
