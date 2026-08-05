import { db, Course, Lesson, UserStats, DailyQuest, ActivityFeed, LessonProgress } from 'astro:db';
import { hashPassword } from '../src/lib/auth';

export default async function seed() {
  // Cursos iniciales
  await db.insert(Course).values([
    { id: 'astro-5', title: 'Astro 5: El Framework Definitivo', instructor: 'Alex Marín', description: 'Domina el framework más rápido del mundo.', image: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', category: 'Web Development', themeColor: '#6366f1' },
    { id: 'css-grid', title: 'Mastering CSS Grid', instructor: 'Lucía S. Blanco', description: 'Crea layouts imposibles con CSS puro.', image: 'linear-gradient(135deg, #f43f5e 0%, #fb923c 100%)', category: 'UI/UX Design', themeColor: '#f43f5e' }
  ]);

  // Lecciones (contenido; el progreso vive en LessonProgress, por estudiante)
  await db.insert(Lesson).values([
    { id: 'l1', courseId: 'astro-5', title: 'Iniciando el viaje', duration: '10', order: 1 },
    { id: 'l2', courseId: 'astro-5', title: 'Islas de Astro', duration: '20', order: 2 }
  ]);

  // Usuarios: Un Estudiante y un Administrador
  // Nota: estas contraseñas de siembra son solo para desarrollo local.
  // No ejecutar este seed contra una base de datos de producción.
  const studentPassword = process.env.STUDENT_PASSWORD || 'student123';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

  await db.insert(UserStats).values([
    {
      id: 1,
      email: process.env.STUDENT_EMAIL || 'student@astrolearn.dev',
      passwordHash: hashPassword(studentPassword),
      userName: 'Kevin Estudiante',
      userAvatar: 'Kevin',
      role: 'student',
      points: 1200,
      level: 3,
      rank: 'Explorador',
    },
    {
      id: 2,
      email: process.env.ADMIN_EMAIL || 'admin@admin.com',
      passwordHash: hashPassword(adminPassword),
      userName: 'Admin Maestro',
      userAvatar: 'Admin',
      role: 'admin',
      points: 0,
      level: 99,
      rank: 'Administrador',
    },
  ]);

  // El estudiante de ejemplo ya tiene la primera lección completada
  await db.insert(LessonProgress).values([
    { userId: 1, lessonId: 'l1', isCompleted: true, xpAwarded: true }
  ]);

  await db.insert(DailyQuest).values([
    { id: 'q1', title: 'Completa una lección', rewardXP: 100, isCompleted: false }
  ]);

  await db.insert(ActivityFeed).values([
    { id: 1, user: 'Sistema', action: 'Plataforma lista para despegar 🚀' }
  ]);
}
