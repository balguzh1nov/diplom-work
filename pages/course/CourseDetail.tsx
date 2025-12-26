import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, Play, CheckCircle, Clock, BookOpen, Users, Star, Code } from 'lucide-react';
import { courseService } from '../../services/courseService';
import { authService } from '../../services/authService';
import Loader from '../../components/Loader';
import { TaskList } from '../../components/tasks/TaskList';
import { TaskEditor } from '../../components/tasks/TaskEditor';
import { TestResults } from '../../components/tasks/TestResults';

interface Course {
  id: number;
  title: string;
  description: string;
  category: string;
  level: string;
  duration: string;
  image: string;
}

interface Lesson {
  id: number;
  title: string;
  content: string;
  order_index: number;
  type: string;
  completed?: boolean;
  progress?: number;
  has_tasks?: boolean;
}

interface Enrollment {
  id: number;
  user_id: number;
  course_id: number;
  enrolled_at: string;
}

interface Task {
  id: number;
  lesson_id: number;
  title: string;
  description: string;
  starter_code: string;
  test_cases: any[];
  completed?: boolean;
}

interface TestResultsData {
  passed: boolean;
  results: any[];
  totalTests: number;
  passedTests: number;
}

const CourseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [activeTab, setActiveTab] = useState<'content' | 'tasks'>('content');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [testResults, setTestResults] = useState<TestResultsData | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadCourseData();
  }, [id]);

  useEffect(() => {
    if (selectedLesson && selectedLesson.has_tasks) {
      loadTasks(selectedLesson.id);
      setActiveTab('tasks'); // Автоматически переключаемся на вкладку заданий
    } else {
      setTasks([]);
      setSelectedTask(null);
      setActiveTab('content'); // Возвращаемся на материалы если нет заданий
    }
    setTestResults(null);
    setHint(null);
  }, [selectedLesson]);

  const loadCourseData = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const [courseData, lessonsData] = await Promise.all([
        courseService.getCourseById(parseInt(id)),
        courseService.getCourseLessons(parseInt(id))
      ]);

      setCourse(courseData);
      setLessons(lessonsData);

      // Проверяем, записан ли пользователь на курс
      if (authService.isAuthenticated()) {
        try {
          const enrollments = await courseService.getUserEnrollments();
          const userEnrollment = enrollments.find(e => e.course_id === parseInt(id));
          setEnrollment(userEnrollment || null);
        } catch (error) {
          console.error('Error checking enrollment:', error);
        }
      }
    } catch (error) {
      console.error('Error loading course:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!authService.isAuthenticated()) {
      navigate('/login');
      return;
    }

    if (!course) return;

    setEnrolling(true);
    try {
      await courseService.enrollInCourse(course.id);
      // Перезагружаем данные
      await loadCourseData();
    } catch (error) {
      console.error('Error enrolling:', error);
      alert('Ошибка при записи на курс');
    } finally {
      setEnrolling(false);
    }
  };

  const handleLessonClick = (lesson: Lesson) => {
    if (!authService.isAuthenticated()) {
      alert('Пожалуйста, войдите в систему, чтобы просматривать уроки.');
      navigate('/login');
      return;
    }
    if (!enrollment) {
      alert('Пожалуйста, запишитесь на курс, чтобы просматривать уроки.');
      return;
    }
    setSelectedLesson(lesson);
  };

  const handleLessonComplete = async (lessonId: number, status: boolean) => {
    if (!authService.isAuthenticated()) {
      alert('Пожалуйста, войдите в систему, чтобы отмечать уроки.');
      navigate('/login');
      return;
    }
    // No explicit enrollment check needed here, as the button to mark complete
    // is only visible if enrollment is true (from `!enrollment ? (...) : (...)` block)

    try {
      await courseService.updateLessonProgress(lessonId, status, status ? 100 : 0);
      // Перезагружаем данные курса для обновления прогресса и статуса записи
      await loadCourseData();

      // Обновляем текущий выбранный урок, чтобы его статус "completed" обновился
      setLessons(prevLessons => prevLessons.map(l =>
        l.id === lessonId ? { ...l, completed: status, progress: status ? 100 : 0 } : l
      ));

      if (selectedLesson && selectedLesson.id === lessonId) {
        setSelectedLesson(prevSelected => prevSelected ? { ...prevSelected, completed: status, progress: status ? 100 : 0 } : null);
      }
    } catch (error: any) {
      console.error('Error updating progress:', error);
      // Check if the error indicates an authentication issue (e.g., token expired)
      if (error.message && (error.message.includes('401') || error.message.includes('403'))) {
        alert('Ваша сессия истекла. Пожалуйста, войдите снова.');
        authService.logout(); // Clear local token
        navigate('/login');
      } else {
        alert('Произошла ошибка при обновлении прогресса. Пожалуйста, попробуйте еще раз.');
      }
    }
  };

  const loadTasks = async (lessonId: number) => {
    try {
      const response = await fetch(`http://localhost:3001/api/lessons/${lessonId}/tasks`, {
        headers: authService.isAuthenticated() ? {
          'Authorization': `Bearer ${authService.getToken()}`
        } : {}
      });
      const data = await response.json();
      setTasks(data.tasks || []);
      if (data.tasks && data.tasks.length > 0) {
        setSelectedTask(data.tasks[0]);
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const handleSubmitTask = async (code: string) => {
    console.log('handleSubmitTask вызван с кодом:', code);
    if (!selectedTask) {
      console.error('selectedTask отсутствует!');
      return;
    }

    console.log('Отправка задачи ID:', selectedTask.id);
    setIsSubmitting(true);
    setHint(null);

    try {
      const response = await fetch(`http://localhost:3001/api/tasks/${selectedTask.id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authService.getToken()}`
        },
        body: JSON.stringify({ code })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Результаты тестов:', data);
      setTestResults(data);

      // Перезагружаем задачи, чтобы обновить статус completed
      if (selectedLesson) {
        await loadTasks(selectedLesson.id);
      }
    } catch (error) {
      console.error('Error submitting task:', error);
      alert('Ошибка при отправке решения: ' + error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGetHint = async (code: string) => {
    console.log('handleGetHint вызван с кодом:', code);
    if (!selectedTask) {
      console.error('selectedTask отсутствует!');
      return;
    }

    console.log('Запрос подсказки для задачи ID:', selectedTask.id);
    setIsSubmitting(true);

    try {
      const response = await fetch(`http://localhost:3001/api/tasks/${selectedTask.id}/hint`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authService.getToken()}`
        },
        body: JSON.stringify({ code })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('Получена подсказка:', data);
      setHint(data.hint);
      setTestResults(null);
    } catch (error) {
      console.error('Error getting hint:', error);
      alert('Ошибка при получении подсказки: ' + error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader text="Загрузка курса..." />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-slate-900">Курс не найден</h2>
        <button
          onClick={() => navigate('/')}
          className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          Вернуться на главную
        </button>
      </div>
    );
  }

  const completedLessons = lessons.filter(l => l.completed).length;
  const progressPercentage = lessons.length > 0 ? (completedLessons / lessons.length) * 100 : 0;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к курсам
        </button>

        <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
          <div className="aspect-video bg-slate-100 relative">
            <img
              src={course.image}
              alt={course.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = `https://picsum.photos/800/400?random=${course.id}`;
              }}
            />
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 bg-white/90 backdrop-blur rounded-full text-xs font-bold uppercase text-slate-900">
                {course.category}
              </span>
            </div>
          </div>

          <div className="p-8">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
              <div className="flex-1">
                <h1 className="text-3xl font-black text-slate-900 mb-4">{course.title}</h1>
                <p className="text-lg text-slate-600 mb-6 leading-relaxed">{course.description}</p>

                <div className="flex flex-wrap items-center gap-6 mb-6">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-slate-400" />
                    <span className="text-sm text-slate-600">{course.duration}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-slate-400" />
                    <span className="text-sm text-slate-600">{lessons.length} уроков</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-slate-400" />
                    <span className="text-sm text-slate-600">{course.level}</span>
                  </div>
                </div>

                {enrollment && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-slate-700">Прогресс курса</span>
                      <span className="text-sm text-slate-500">{completedLessons}/{lessons.length} уроков</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div
                        className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progressPercentage}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:min-w-[300px]">
                {!enrollment ? (
                  <button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="w-full bg-indigo-600 text-white py-4 px-6 rounded-2xl font-bold hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-100 flex items-center justify-center gap-2"
                  >
                    {enrolling ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Запись...
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5 fill-current" />
                        Записаться на курс
                      </>
                    )}
                  </button>
                ) : (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
                    <div className="flex items-center gap-2 text-emerald-700 mb-2">
                      <CheckCircle className="w-5 h-5" />
                      <span className="font-semibold">Записаны на курс</span>
                    </div>
                    <p className="text-sm text-emerald-600">
                      Вы можете приступить к изучению материалов
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lessons */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Lessons List */}
        <div className="lg:col-span-1">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Уроки курса</h2>
          <div className="space-y-2">
            {lessons.map((lesson, index) => (
              <button
                key={lesson.id}
                onClick={() => handleLessonClick(lesson)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  selectedLesson?.id === lesson.id
                    ? 'border-indigo-300 bg-indigo-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    lesson.completed
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    {lesson.completed ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      index + 1
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-slate-900 truncate">{lesson.title}</h3>
                    {lesson.progress !== undefined && lesson.progress > 0 && (
                      <div className="mt-1">
                        <div className="w-full bg-slate-200 rounded-full h-1">
                          <div
                            className="bg-indigo-600 h-1 rounded-full"
                            style={{ width: `${lesson.progress}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Lesson Content */}
        <div className="lg:col-span-2">
          {selectedLesson ? (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-200">
                <h2 className="text-2xl font-bold text-slate-900 mb-4">{selectedLesson.title}</h2>
                {/* Tabs */}
                {selectedLesson.has_tasks && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setActiveTab('content')}
                      className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                        activeTab === 'content'
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      <BookOpen className="w-4 h-4" />
                      Материалы
                    </button>
                    <button
                      onClick={() => setActiveTab('tasks')}
                      className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                        activeTab === 'tasks'
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      <Code className="w-4 h-4" />
                      Задания ({tasks.length})
                    </button>
                  </div>
                )}
              </div>
              <div className="p-6">
                {activeTab === 'content' ? (
                  <>
                    <div className="prose prose-slate max-w-none">
                      <ReactMarkdown>{selectedLesson.content}</ReactMarkdown>
                    </div>
                    <div className="mt-8 pt-6 border-t border-slate-200">
                      {selectedLesson.completed ? (
                        <button
                          onClick={() => handleLessonComplete(selectedLesson!.id, false)}
                          className="px-6 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-all flex items-center gap-2"
                        >
                          <CheckCircle className="w-5 h-5 text-slate-400" />
                          Отменить как выполненный
                        </button>
                      ) : (
                        <button
                          onClick={() => handleLessonComplete(selectedLesson!.id, true)}
                          className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-all flex items-center gap-2"
                        >
                          <CheckCircle className="w-5 h-5" />
                          Отметить как выполненный
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-1">
                      <TaskList
                        tasks={tasks}
                        selectedTaskId={selectedTask?.id || null}
                        onSelectTask={(taskId) => {
                          const task = tasks.find(t => t.id === taskId);
                          if (task) {
                            setSelectedTask(task);
                            setTestResults(null);
                            setHint(null);
                          }
                        }}
                      />
                    </div>
                    <div className="lg:col-span-2">
                      {selectedTask ? (
                        <div className="max-h-[calc(100vh-400px)] overflow-y-auto pr-2">
                          <TaskEditor
                            task={selectedTask}
                            onSubmit={handleSubmitTask}
                            onGetHint={handleGetHint}
                            isLoading={isSubmitting}
                          />
                          <TestResults results={testResults} hint={hint} />
                        </div>
                      ) : (
                        <div className="text-center py-12 text-slate-500">
                          Выберите задание из списка слева
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 rounded-2xl p-12 text-center">
              <BookOpen className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Выберите урок</h3>
              <p className="text-slate-600">
                Нажмите на урок слева, чтобы начать изучение
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


export default CourseDetail;
