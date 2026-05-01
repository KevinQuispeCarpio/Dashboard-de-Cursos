import { db, Course, Lesson, UserStats, eq, sql } from 'astro:db';
import { defineAction } from 'astro:actions';
import { z } from 'astro:schema';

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
    handler: async (input) => {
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
    handler: async (input) => {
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
    handler: async (input) => {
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
    handler: async (input) => {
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

  // --- ACCIONES DE ESTUDIANTE ---
  toggleLesson: defineAction({
    accept: 'form',
    input: z.object({
      id: z.string(),
      isCompleted: z.string()
    }),
    handler: async (input) => {
      const newState = input.isCompleted === 'false'; // Si era false, ahora es true
      
      await db.update(Lesson)
        .set({ isCompleted: newState })
        .where(eq(Lesson.id, input.id));

      if (newState) {
        // Dar XP real al usuario
        await db.update(UserStats)
          .set({ points: sql`${UserStats.points} + 100` })
          .where(eq(UserStats.id, 1));
          
        // Verificar Level Up (Simplificado: cada 1000 XP es un nivel)
        const user = await db.select().from(UserStats).where(eq(UserStats.id, 1)).then(res => res[0]);
        const calculatedLevel = Math.floor(user.points / 1000) + 1;
        
        if (calculatedLevel > user.level) {
          await db.update(UserStats)
            .set({ level: calculatedLevel })
            .where(eq(UserStats.id, 1));
          return { success: true, levelUp: true, newLevel: calculatedLevel };
        }
      }

      return { success: true, levelUp: false };
    }
  }),

  updateProfile: defineAction({
    accept: 'form',
    input: z.object({
      userName: z.string().min(3),
      userAvatar: z.string()
    }),
    handler: async (input) => {
      await db.update(UserStats)
        .set({ 
          userName: input.userName,
          userAvatar: input.userAvatar
        })
        .where(eq(UserStats.id, 1));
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
      // Lógica de simulación: admin@admin.com -> Rol Admin
      if (input.email === 'admin@admin.com' && input.password === 'admin123') {
        context.cookies.set('user_role', 'admin', { path: '/' });
        return { success: true, redirect: '/admin' };
      }
      
      // Cualquier otro -> Estudiante
      context.cookies.set('user_role', 'student', { path: '/' });
      return { success: true, redirect: '/' };
    }
  }),

  logout: defineAction({
    handler: async (_, context) => {
      context.cookies.delete('user_role', { path: '/' });
      return { success: true };
    }
  })
};
