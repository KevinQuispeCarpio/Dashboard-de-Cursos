import { db, Course, Lesson, UserStats, Certificate, ActivityFeed, eq, sql, and } from 'astro:db';
import { defineAction } from 'astro:actions';
import { z } from 'astro:schema';
import {
  SESSION_COOKIE_NAME,
  cookieSecurityOptions,
  createSessionToken,
  hashPassword,
  readSessionToken,
  verifyPassword,
} from '../lib/auth';
import { XP_PER_LESSON, calculateLevel, ACTIVITY_PREFIX } from '../lib/gamification';

type ActionContext = {
  cookies: {
    get: (name: string) => { value: string } | undefined;
  };
};

function getSessionUser(context: ActionContext) {
  return readSessionToken(context.cookies.get(SESSION_COOKIE_NAME)?.value);
}

function requireRole(
  context: ActionContext,
  allowedRoles: Array<'admin' | 'student'>,
) {
  const session = getSessionUser(context);
  if (!session || !allowedRoles.includes(session.role)) {
    throw new Error('No autorizado para realizar esta accion');
  }
  return session;
}

export const server = {
  // --- ACCIONES DE ADMINISTRADOR ---
  createCourse: defineAction({
    accept: 'form',
    input: z.object({
      title: z.string().min(5),
      instructor: z.string().min(3),
      category: z.string(),
      description: z.string().min(10),
    }),
    handler: async (input, context) => {
      requireRole(context, ['admin']);
      const id = input.title.toLowerCase().replace(/\s+/g, '-').slice(0, 20) + Math.random().toString(36).substring(7);
      
      const colors = ['#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#8b5cf6'];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];

      // 1. Insertar el curso
      await db.insert(Course).values({
        id,
        title: input.title,
        instructor: input.instructor,
        category: input.category,
        description: input.description,
        image: `linear-gradient(135deg, ${randomColor} 0%, #020617 100%)`,
        themeColor: randomColor
      });

      // 2. Crear lecciones de prueba automáticamente
      await db.insert(Lesson).values([
        { id: `${id}-l1`, courseId: id, title: 'Introducción y Bienvenida', duration: '10', order: 1, isCompleted: false },
        { id: `${id}-l2`, courseId: id, title: 'Fundamentos Teóricos', duration: '25', order: 2, isCompleted: false },
        { id: `${id}-l3`, courseId: id, title: 'Práctica Guiada', duration: '45', order: 3, isCompleted: false }
      ]);

      return { success: true };
    }
  }),

  deleteCourse: defineAction({
    accept: 'form',
    input: z.object({ id: z.string() }),
    handler: async (input, context) => {
      requireRole(context, ['admin']);
      await db.delete(Lesson).where(eq(Lesson.courseId, input.id));
      await db.delete(Course).where(eq(Course.id, input.id));
      return { success: true };
    }
  }),

  updateCourse: defineAction({
    accept: 'form',
    input: z.object({
      id: z.string(),
      title: z.string().min(5),
      instructor: z.string().min(3),
      category: z.string(),
      description: z.string().min(10),
    }),
    handler: async (input, context) => {
      requireRole(context, ['admin']);
      await db.update(Course)
        .set({
          title: input.title,
          instructor: input.instructor,
          category: input.category,
          description: input.description,
        })
        .where(eq(Course.id, input.id));
      return { success: true };
    }
  }),

  addLesson: defineAction({
    accept: 'form',
    input: z.object({
      courseId: z.string(),
      title: z.string().min(3),
      duration: z.string(),
    }),
    handler: async (input, context) => {
      requireRole(context, ['admin']);
      const lessons = await db.select().from(Lesson).where(eq(Lesson.courseId, input.courseId));
      const order = lessons.length + 1;
      const id = `${input.courseId}-l${order}-${Math.random().toString(36).substring(7)}`;

      await db.insert(Lesson).values({
        id,
        courseId: input.courseId,
        title: input.title,
        duration: input.duration,
        order,
        isCompleted: false
      });
      return { success: true };
    }
  }),

  deleteLesson: defineAction({
    accept: 'form',
    input: z.object({
      id: z.string(),
      courseId: z.string(),
    }),
    handler: async (input, context) => {
      requireRole(context, ['admin']);
      await db.delete(Lesson).where(eq(Lesson.id, input.id));
      return { success: true, redirect: `/admin/lessons/${input.courseId}` };
    }
  }),

  // --- ACCIONES DE ESTUDIANTE ---
  toggleLesson: defineAction({
    accept: 'form',
    input: z.object({
      id: z.string(),
      isCompleted: z.string()
    }),
    handler: async (input, context) => {
      const session = requireRole(context, ['student', 'admin']);
      const newState = input.isCompleted === 'false'; // Si era false, ahora es true

      const lesson = await db.select().from(Lesson).where(eq(Lesson.id, input.id)).then(res => res[0]);
      if (!lesson) {
        throw new Error('Leccion no encontrada');
      }

      await db.update(Lesson)
        .set({ isCompleted: newState })
        .where(eq(Lesson.id, input.id));

      let levelUp = false;
      let newLevel: number | undefined;

      // El XP solo se otorga la primera vez que la leccion se completa.
      // Alternar completada/incompleta despues no vuelve a otorgarlo.
      const shouldAwardXp = newState && !lesson.xpAwarded;

      if (shouldAwardXp) {
        await db.update(Lesson)
          .set({ xpAwarded: true })
          .where(eq(Lesson.id, input.id));

        await db.update(UserStats)
          .set({ points: sql`${UserStats.points} + ${XP_PER_LESSON}` })
          .where(eq(UserStats.id, session.userId));

        await db.insert(ActivityFeed).values({
          user: session.userName,
          action: `${ACTIVITY_PREFIX.lesson} ${lesson.title}`,
        });

        const user = await db.select().from(UserStats).where(eq(UserStats.id, session.userId)).then(res => res[0]);
        const calculatedLevel = calculateLevel(user.points);

        if (calculatedLevel > user.level) {
          await db.update(UserStats)
            .set({ level: calculatedLevel })
            .where(eq(UserStats.id, session.userId));
          levelUp = true;
          newLevel = calculatedLevel;

          await db.insert(ActivityFeed).values({
            user: session.userName,
            action: `${ACTIVITY_PREFIX.levelUp} Nivel ${calculatedLevel}`,
          });
        }
      }

      // Si el curso quedo 100% completo, emitir el certificado (una sola vez).
      if (newState) {
        const courseLessons = await db.select().from(Lesson).where(eq(Lesson.courseId, lesson.courseId));
        const courseCompleted = courseLessons.length > 0 && courseLessons.every(l => l.isCompleted);

        if (courseCompleted) {
          const existingCertificate = await db.select().from(Certificate)
            .where(and(eq(Certificate.userId, session.userId), eq(Certificate.courseId, lesson.courseId)));

          if (existingCertificate.length === 0) {
            await db.insert(Certificate).values({ userId: session.userId, courseId: lesson.courseId });

            const course = await db.select().from(Course).where(eq(Course.id, lesson.courseId)).then(res => res[0]);
            await db.insert(ActivityFeed).values({
              user: session.userName,
              action: `${ACTIVITY_PREFIX.courseCompleted} ${course?.title ?? lesson.courseId}`,
            });
          }
        }
      }

      return levelUp
        ? { success: true, xpAwarded: shouldAwardXp, levelUp: true, newLevel }
        : { success: true, xpAwarded: shouldAwardXp, levelUp: false };
    }
  }),

  updateProfile: defineAction({
    accept: 'form',
    input: z.object({
      userName: z.string().min(3),
      userAvatar: z.string()
    }),
    handler: async (input, context) => {
      const session = requireRole(context, ['student', 'admin']);
      await db.update(UserStats)
        .set({ 
          userName: input.userName,
          userAvatar: input.userAvatar
        })
        .where(eq(UserStats.id, session.userId));
      return { success: true };
    }
  }),

  login: defineAction({
    accept: 'form',
    input: z.object({
      email: z.string().email(),
      password: z.string()
    }),
    handler: async (input, context) => {
      const rows = await db.select().from(UserStats).where(eq(UserStats.email, input.email));
      const userRow = rows[0];

      if (!userRow?.passwordHash || !verifyPassword(input.password, userRow.passwordHash)) {
        return { success: false, error: 'Credenciales invalidas' };
      }

      const user = {
        userId: userRow.id,
        role: userRow.role as 'admin' | 'student',
        userName: userRow.userName,
      };

      const token = createSessionToken(user);
      context.cookies.set(SESSION_COOKIE_NAME, token, cookieSecurityOptions());
      return { success: true, redirect: user.role === 'admin' ? '/admin' : '/' };
    }
  }),

  register: defineAction({
    accept: 'form',
    input: z.object({
      userName: z.string().min(3),
      email: z.string().email(),
      password: z.string().min(8),
    }),
    handler: async (input, context) => {
      const existing = await db.select().from(UserStats).where(eq(UserStats.email, input.email));
      if (existing.length > 0) {
        return { success: false, error: 'Ese correo ya esta registrado' };
      }

      const inserted = await db.insert(UserStats).values({
        email: input.email,
        passwordHash: hashPassword(input.password),
        userName: input.userName,
        userAvatar: input.userName,
        role: 'student',
        points: 0,
        level: 1,
        rank: 'Iniciado',
      }).returning();

      const newUser = inserted[0];
      const user = { userId: newUser.id, role: 'student' as const, userName: newUser.userName };
      const token = createSessionToken(user);
      context.cookies.set(SESSION_COOKIE_NAME, token, cookieSecurityOptions());
      return { success: true, redirect: '/' };
    }
  }),

  logout: defineAction({
    handler: async (_, context) => {
      context.cookies.delete(SESSION_COOKIE_NAME, { path: '/' });
      return { success: true };
    }
  })
};
