import { defineDb, defineTable, column, NOW } from 'astro:db';

const Course = defineTable({
  columns: {
    id: column.text({ primaryKey: true }),
    title: column.text(),
    instructor: column.text(),
    description: column.text(),
    image: column.text(),
    category: column.text(),
    themeColor: column.text({ default: '#6366f1' }), // Para las auras dinámicas
    createdAt: column.date({ default: NOW }),
  }
});

const Lesson = defineTable({
  columns: {
    id: column.text({ primaryKey: true }),
    courseId: column.text({ references: () => Course.columns.id }),
    title: column.text(),
    duration: column.text(),
    order: column.number(),
  }
});

const UserStats = defineTable({
  columns: {
    id: column.number({ primaryKey: true }),
    email: column.text({ unique: true }),
    passwordHash: column.text(),
    userName: column.text(),
    userAvatar: column.text(),
    role: column.text({ default: 'student' }), // 'admin' o 'student'
    points: column.number({ default: 0 }),
    level: column.number({ default: 1 }),
    rank: column.text({ default: 'Iniciado' }),
  }
});

// El cumplimiento de una misión es por estudiante y se deriva de
// ActivityFeed (ver hasActivityToday en gamification.ts), no se guarda aquí:
// una sola columna `isCompleted` la marcaría como hecha para TODOS.
const DailyQuest = defineTable({
  columns: {
    id: column.text({ primaryKey: true }),
    title: column.text(),
    rewardXP: column.number(),
  }
});

const ActivityFeed = defineTable({
  columns: {
    id: column.number({ primaryKey: true }),
    user: column.text(),
    action: column.text(),
    timestamp: column.date({ default: NOW }),
  }
});

const Certificate = defineTable({
  columns: {
    id: column.number({ primaryKey: true }),
    userId: column.number({ references: () => UserStats.columns.id }),
    courseId: column.text({ references: () => Course.columns.id }),
    issuedAt: column.date({ default: NOW }),
  }
});

// Progreso por estudiante. Antes, `isCompleted`/`xpAwarded` vivian en
// `Lesson` como una sola columna global: cualquier estudiante que completara
// una leccion la marcaba como completada para TODOS los estudiantes.
const LessonProgress = defineTable({
  columns: {
    id: column.number({ primaryKey: true }),
    userId: column.number({ references: () => UserStats.columns.id }),
    lessonId: column.text({ references: () => Lesson.columns.id }),
    isCompleted: column.boolean({ default: false }),
    xpAwarded: column.boolean({ default: false }),
  }
});

export default defineDb({
  tables: { Course, Lesson, UserStats, DailyQuest, ActivityFeed, Certificate, LessonProgress },
});
