import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Page } from '../types';
import { courseService, Course } from '../services/courseService';
import { authService } from '../services/authService';
import { Play, Flame, Trophy, Clock, ArrowRight, Code2, Database, BrainCircuit, CheckCircle2, BookOpen } from 'lucide-react';
import Loader from '../components/Loader';

interface DashboardProps {
  onNavigate: (page: Page) => void;
}

interface UserStats {
  streak: number;
  xp: number;
  completedLessons: number;
  totalLessons: number;
  progress: number;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const navigate = useNavigate();
  const [userCourses, setUserCourses] = useState<Course[]>([]);
  const [popularCourses, setPopularCourses] = useState<Course[]>([]);
  const [recommendedCourses, setRecommendedCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<UserStats>({
    streak: 0,
    xp: 0,
    completedLessons: 0,
    totalLessons: 0,
    progress: 0
  });

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        // Загружаем курсы пользователя
        const enrollments = await courseService.getUserEnrollments();
        setUserCourses(enrollments.slice(0, 3));

        // Загружаем популярные и рекомендуемые курсы
        const [popularRes, recommendedRes] = await Promise.all([
          fetch('http://localhost:3001/api/courses/popular'),
          fetch('http://localhost:3001/api/courses/recommended')
        ]);

        if (popularRes.ok) {
          const data = await popularRes.json();
          setPopularCourses(data.courses);
        }

        if (recommendedRes.ok) {
          const data = await recommendedRes.json();
          setRecommendedCourses(data.courses);
        }

        // Загружаем реальную статистику
        const response = await fetch('http://localhost:3001/api/user/stats', {
          headers: authService.getAuthHeaders()
        });

        if (response.ok) {
          const data = await response.json();
          setStats({
            streak: data.stats.streak,
            xp: data.stats.xp,
            completedLessons: data.stats.completedLessons,
            totalLessons: data.stats.totalLessons,
            progress: data.stats.overallProgress
          });
        }
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const renderCourseCard = (course: Course) => (
    <div 
      key={course.id} 
      onClick={() => navigate(`/course/${course.id}`)}
      className="bento-card p-4 group cursor-pointer hover:border-indigo-300 transition-all"
    >
      <div className="aspect-video bg-slate-100 rounded-xl mb-4 overflow-hidden relative">
        <img 
          src={course.image} 
          alt={course.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
          onError={(e) => {
             const target = e.target as HTMLImageElement;
             target.src = `https://picsum.photos/400/225?random=${course.id}`;
          }}
        />
        <div className="absolute top-2 left-2">
           <span className="px-2 py-1 bg-white/90 backdrop-blur rounded-lg text-[10px] font-bold uppercase text-slate-900">
             {course.category}
           </span>
        </div>
      </div>
      <h3 className="font-bold text-slate-900 mb-1 line-clamp-1 group-hover:text-indigo-600 transition-colors">
        {course.title}
      </h3>
      <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {course.duration}
        </span>
        <span className="flex items-center gap-1">
           <Trophy className="w-3 h-3" />
           {course.level}
        </span>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader text="Загрузка дашборда..." />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Active Course - Large Bento */}
        <div className="md:col-span-8 bento-card p-8 lg:p-10 flex flex-col justify-between min-h-[380px] relative overflow-hidden group">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-50 rounded-full blur-[80px] transition-all duration-1000 group-hover:bg-indigo-100/50" />

          {userCourses.length > 0 ? (
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-6">
                 <span className="px-3 py-1 bg-indigo-600 text-white text-[10px] font-black rounded-full uppercase tracking-widest">
                   В процессе
                 </span>
                 <span className="text-sm font-bold text-slate-400">
                   Прогресс: {userCourses[0].progress || 0}%
                 </span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-black text-slate-900 mt-4 mb-4 max-w-md leading-tight">
                {userCourses[0].title}
              </h2>
              <p className="text-slate-500 max-w-lg mb-10 text-lg font-medium leading-relaxed">
                {userCourses[0].description || 'Продолжите изучение этого курса для развития навыков.'}
              </p>
            </div>
          ) : (
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-6">
                 <span className="px-3 py-1 bg-slate-200 text-slate-600 text-[10px] font-black rounded-full uppercase tracking-widest">
                   Начните обучение
                 </span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-black text-slate-900 mt-4 mb-4 max-w-md leading-tight">
                Добро пожаловать в Code AI!
              </h2>
              <p className="text-slate-500 max-w-lg mb-10 text-lg font-medium leading-relaxed">
                Выберите курс из каталога и начните свое путешествие в мир программирования.
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-6 relative z-10">
            <button
              onClick={() => {
                if (userCourses.length > 0) {
                  navigate(`/course/${userCourses[0].id}`);
                } else {
                  navigate('/');
                }
              }}
              className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-extrabold flex items-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
            >
              <Play className="w-5 h-5 fill-current" />
              {userCourses.length > 0 ? 'Продолжить урок' : 'Начать обучение'}
            </button>
            <div className="flex items-center gap-3">
               <div className="w-12 h-12 rounded-full border-2 border-white shadow-sm overflow-hidden bg-slate-100">
                  <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="user" />
               </div>
               <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Ваш наставник</p>
                  <p className="text-sm font-bold text-slate-900">ИИ Code AI</p>
               </div>
            </div>
          </div>
        </div>

        {/* Stats - Grid within Bento */}
        <div className="md:col-span-4 grid grid-cols-1 gap-6">
          <div className="bento-card p-6 flex flex-col justify-between group hover:border-orange-200">
            <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center border border-orange-100 group-hover:scale-110 transition-all">
              <Flame className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <p className="text-3xl font-black text-slate-900">{stats.streak}</p>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Дней ударно</p>
            </div>
          </div>
          <div className="bento-card p-6 flex flex-col justify-between group hover:border-indigo-200">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100 group-hover:scale-110 transition-all">
              <Trophy className="w-6 h-6 text-indigo-500" />
            </div>
            <div>
              <p className="text-3xl font-black text-slate-900">{stats.xp}</p>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Очки опыта</p>
            </div>
          </div>
          <div className="col-span-2 bento-card p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center border border-emerald-100">
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
              </div>
              <div>
                <p className="text-lg font-extrabold text-slate-900">{stats.progress}%</p>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Общий прогресс</p>
              </div>
            </div>
            <div className="h-2 w-24 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 transition-all" style={{ width: `${stats.progress}%` }} />
            </div>
          </div>
        </div>


        <div className="md:col-span-8 bento-card p-8 bg-indigo-600 group relative overflow-hidden cursor-pointer">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:scale-110 transition-transform duration-700" />
          <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
            <div className="w-24 h-24 bg-white/20 backdrop-blur rounded-3xl flex items-center justify-center shrink-0">
              <BrainCircuit className="w-12 h-12 text-white" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-2xl font-black text-white mb-2">Нужна помощь с кодом?</h3>
              <p className="text-indigo-100 font-medium">Ваш ИИ-наставник готов разобрать ошибки, объяснить архитектуру и помочь с домашним заданием прямо сейчас.</p>
            </div>
            <button
              onClick={() => navigate('/tutor')}
              className="px-8 py-4 bg-white text-indigo-600 rounded-2xl font-black hover:bg-indigo-50 transition-all hover:scale-105"
            >
              Спросить ИИ
            </button>
          </div>
        </div>
      </div>
      
      {/* Popular Courses */}
      {popularCourses.length > 0 && (
        <div>
          <h2 className="text-xl font-black text-slate-900 mb-6">Популярные направления</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularCourses.map(renderCourseCard)}
          </div>
        </div>
      )}

      {/* Recommended Courses */}
      {recommendedCourses.length > 0 && (
        <div>
           <h2 className="text-xl font-black text-slate-900 mb-6">Рекомендуем вам</h2>
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
             {recommendedCourses.map(renderCourseCard)}
           </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
