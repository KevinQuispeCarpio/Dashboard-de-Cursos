export interface Course {
  id: string;
  title: string;
  instructor: string;
  progress: number;
  image: string;
  lessons: number;
  completedLessons: number;
  category: string;
}

export interface UserStats {
  completedCourses: number;
  studyHours: number;
  points: number;
  rank: string;
}

export const courses: Course[] = [
  {
    id: '1',
    title: 'Astro 5: El Framework Definitivo',
    instructor: 'Alex Marín',
    progress: 75,
    image: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
    lessons: 20,
    completedLessons: 15,
    category: 'Web Dev'
  },
  {
    id: '2',
    title: 'Mastering CSS Grid & Flexbox',
    instructor: 'Lucía S. Blanco',
    progress: 40,
    image: 'linear-gradient(135deg, #3b82f6 0%, #2dd4bf 100%)',
    lessons: 12,
    completedLessons: 5,
    category: 'Design'
  },
  {
    id: '3',
    title: 'TypeScript para Ninjas',
    instructor: 'Fernando Herrera',
    progress: 90,
    image: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
    lessons: 30,
    completedLessons: 27,
    category: 'Development'
  },
  {
    id: '4',
    title: 'React 19 & Next.js 15',
    instructor: 'Midu Dev',
    progress: 10,
    image: 'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)',
    lessons: 45,
    completedLessons: 4,
    category: 'Web Dev'
  }
];

export const userStats: UserStats = {
  completedCourses: 8,
  studyHours: 124,
  points: 4500,
  rank: 'Estudiante Elite'
};
