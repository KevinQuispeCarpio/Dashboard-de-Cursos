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

/**
 * Un curso está completo cuando tiene al menos una lección y el usuario
 * completó todas. Espera lecciones ya pasadas por withCompletion.
 */
export function isCourseCompleted(lessons: { isCompleted: boolean }[]): boolean {
  return lessons.length > 0 && lessons.every(l => l.isCompleted);
}

/**
 * El XP de una lección solo se otorga la primera vez que un usuario la
 * completa: si ya estaba completada, o si ya se le otorgó XP antes,
 * alternarla de nuevo no debe volver a pagar (ver fix de farming de XP).
 */
export function shouldAwardXp(wasCompleted: boolean, wasXpAwarded: boolean): boolean {
  return !wasCompleted && !wasXpAwarded;
}

/**
 * Progreso real (0-100) de una categoría: lecciones completadas / totales
 * entre todos los cursos de esa categoría. 0 si la categoría no tiene cursos.
 */
export function getCategoryProgress(
  courses: { id: string; category: string }[],
  lessons: { courseId: string; isCompleted: boolean }[],
  category: string,
): number {
  const categoryCourseIds = new Set(
    courses.filter(c => c.category === category).map(c => c.id),
  );
  const categoryLessons = lessons.filter(l => categoryCourseIds.has(l.courseId));
  if (categoryLessons.length === 0) return 0;

  const completed = categoryLessons.filter(l => l.isCompleted).length;
  return Math.round((completed / categoryLessons.length) * 100);
}
