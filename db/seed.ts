import { db, Course, Lesson, UserStats, DailyQuest, ActivityFeed } from 'astro:db';

export default async function seed() {
  // Cursos iniciales
  await db.insert(Course).values([
    { id: 'astro-5', title: 'Astro 5: El Framework Definitivo', instructor: 'Alex Marín', description: 'Domina el framework más rápido del mundo.', image: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', category: 'Web Development', themeColor: '#6366f1' },
    { id: 'css-grid', title: 'Mastering CSS Grid', instructor: 'Lucía S. Blanco', description: 'Crea layouts imposibles con CSS puro.', image: 'linear-gradient(135deg, #f43f5e 0%, #fb923c 100%)', category: 'UI/UX Design', themeColor: '#f43f5e' }
  ]);

  // Lecciones
  await db.insert(Lesson).values([
    { id: 'l1', courseId: 'astro-5', title: 'Iniciando el viaje', duration: '10', order: 1, isCompleted: true },
    { id: 'l2', courseId: 'astro-5', title: 'Islas de Astro', duration: '20', order: 2, isCompleted: false }
  ]);

  // Usuarios: Un Estudiante y un Administrador
  await db.insert(UserStats).values([
    { id: 1, userName: 'Kevin Estudiante', userAvatar: 'Kevin', role: 'student', points: 1200, level: 3, rank: 'Explorador' },
    { id: 2, userName: 'Admin Maestro', userAvatar: 'Admin', role: 'admin', points: 0, level: 99, rank: 'Administrador' }
  ]);

  await db.insert(DailyQuest).values([
    { id: 'q1', title: 'Completa una lección', rewardXP: 100, isCompleted: false }
  ]);

  await db.insert(ActivityFeed).values([
    { id: 1, user: 'Sistema', action: 'Plataforma lista para despegar 🚀' }
  ]);
}
