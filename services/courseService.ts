// Сервис для работы с курсами
import { authService } from './authService';

const API_BASE_URL = 'http://localhost:3001/api';

export interface Course {
  id: number;
  title: string;
  description: string;
  category: string;
  level: string;
  duration: string;
  image: string;
  created_at: string;
  progress?: number;
  completed?: boolean;
}

export interface Lesson {
  id: number;
  title: string;
  content: string;
  order_index: number;
  type: string;
  completed?: boolean;
  progress?: number;
}

export interface Enrollment {
  id: number;
  user_id: number;
  course_id: number;
  enrolled_at: string;
  title: string;
  description: string;
  category: string;
  level: string;
  duration: string;
  image: string;
}

export interface CoursesResponse {
  courses: Course[];
}

export interface LessonsResponse {
  lessons: Lesson[];
}

export interface EnrollmentsResponse {
  enrollments: Enrollment[];
}

class CourseService {
  // Получить все курсы
  async getCourses(): Promise<Course[]> {
    const response = await fetch(`${API_BASE_URL}/courses`);

    if (!response.ok) {
      throw new Error('Ошибка при получении курсов');
    }

    const data: CoursesResponse = await response.json();
    return data.courses;
  }

  // Получить курс по ID
  async getCourseById(id: number): Promise<Course> {
    const response = await fetch(`${API_BASE_URL}/courses/${id}`);

    if (!response.ok) {
      throw new Error('Ошибка при получении курса');
    }

    const data = await response.json();
    return data.course;
  }

  // Получить уроки курса
  async getCourseLessons(courseId: number): Promise<Lesson[]> {
    const response = await fetch(`${API_BASE_URL}/courses/${courseId}/lessons`, {
      headers: authService.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Ошибка при получении уроков');
    }

    const data: LessonsResponse = await response.json();
    return data.lessons;
  }

  // Получить урок по ID
  async getLessonById(id: number): Promise<Lesson> {
    const response = await fetch(`${API_BASE_URL}/lessons/${id}`, {
      headers: authService.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Ошибка при получении урока');
    }

    const data = await response.json();
    return data.lesson;
  }

  // Записаться на курс
  async enrollInCourse(courseId: number): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/courses/${courseId}/enroll`, {
      method: 'POST',
      headers: authService.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Ошибка при записи на курс');
    }

    const data = await response.json();
    return data;
  }

  // Получить записи пользователя на курсы
  async getUserEnrollments(): Promise<Enrollment[]> {
    const response = await fetch(`${API_BASE_URL}/user/enrollments`, {
      headers: authService.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Ошибка при получении записей');
    }

    const data: EnrollmentsResponse = await response.json();
    return data.enrollments;
  }

  // Получить курсы пользователя с прогрессом (требует авторизации)
  async getUserCourses(): Promise<Course[]> {
    const response = await fetch(`${API_BASE_URL}/user/progress`, {
      headers: authService.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error('Ошибка при получении курсов пользователя');
    }

    const data: CoursesResponse = await response.json();
    return data.courses;
  }

  // Обновить прогресс по уроку
  async updateLessonProgress(lessonId: number, completed: boolean, progress: number): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/lessons/${lessonId}/progress`, {
      method: 'POST',
      headers: authService.getAuthHeaders(),
      body: JSON.stringify({ completed, progress }),
    });

    if (!response.ok) {
      throw new Error('Ошибка при обновлении прогресса');
    }

    const data = await response.json();
    return data;
  }
}

export const courseService = new CourseService();
