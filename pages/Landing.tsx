import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Page } from '../types';
import { courseService, Course } from '../services/courseService';
import { Code2, Globe, Database, Smartphone, Palette, Zap, ArrowRight, Play, Lock, FileCode2, Braces, Box, Binary, Server, Boxes } from 'lucide-react';

interface LandingProps {
  onNavigate: (page: Page) => void;
  onLogin: () => void;
}

const Landing: React.FC<LandingProps> = ({ onNavigate, onLogin }) => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Проверяем авторизацию при загрузке
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      setIsAuthenticated(!!token);
    };
    checkAuth();
  }, []);

  // Функция для получения изображения курса на основе категории и уровня
  const getCourseImage = (course: Course) => {
    // Специальные картинки для конкретных курсов
    if (course.category === 'Основы') {
      return 'https://itproger.com/img/courses/1663833928.jpg';
    }

    if (course.category === 'JavaScript' && course.level === 'Beginner') {
      return 'https://planetabook.ru/upload/iblock/cfb/22y9mipl99bzubzvupldojskecuklf5b.jpg';
    }

    if (course.level === 'Advanced' || course.level === 'Intermediate') {
      return 'https://i.ytimg.com/vi/UBD_hZMdGnA/hq720.jpg?sqp=-oaymwEhCK4FEIIDSFryq4qpAxMIARUAAAAAGAElAADIQj0AgKJD&rs=AOn4CLB4pqK8atWcyvVnxhBTbdxuMCpJpw';
    }

    // Картинки по категориям для остальных курсов
    const imageMap: Record<string, string> = {
      'JavaScript': 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=400&h=225&fit=crop',
      'React': 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=225&fit=crop',
      'Python': 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400&h=225&fit=crop',
      'Web': 'https://images.unsplash.com/photo-1547658719-da2b51169166?w=400&h=225&fit=crop',
      'Frontend': 'https://images.unsplash.com/photo-1547658719-da2b51169166?w=400&h=225&fit=crop',
      'Node.js': 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400&h=225&fit=crop',
      'TypeScript': 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=400&h=225&fit=crop',
      'Database': 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=400&h=225&fit=crop',
      'Mobile Dev': 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=225&fit=crop',
      'UI/UX Design': 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=225&fit=crop',
      'default': 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=225&fit=crop'
    };

    return imageMap[course.category] || imageMap['default'];
  };

  // Функция для подсчета количества курсов по категориям
  const getCategoryCount = (categoryId: string, allCourses: Course[]) => {
    const categoryMapping: Record<string, string[]> = {
      'web': ['Frontend'],
      'javascript': ['JavaScript'],
      'react': ['React'],
      'python': ['Python'],
      'nodejs': ['Node.js'],
      'basics': ['Основы'],
      'mobile': ['Mobile Dev'],
      'design': ['UI/UX Design']
    };

    const categoryNames = categoryMapping[categoryId] || [];
    const count = allCourses.filter(course => categoryNames.includes(course.category)).length;

    // Правильное склонение слова "курс"
    if (count === 1) return `${count} курс`;
    if (count >= 2 && count <= 4) return `${count} курса`;
    return `${count} курсов`;
  };

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const coursesData = await courseService.getCourses();
        setAllCourses(coursesData); // Сохраняем все курсы для подсчета
        setCourses(coursesData.slice(0, 3)); // Показываем первые 3 курса
      } catch (error) {
        console.error('Error loading courses:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCourses();
  }, []);

  const categories = [
    {
      id: 'web',
      title: 'Web разработка',
      icon: <Globe className="w-8 h-8" />,
      color: 'border-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700',
      iconColor: 'text-blue-600'
    },
    {
      id: 'javascript',
      title: 'JavaScript',
      icon: <FileCode2 className="w-8 h-8" />,
      color: 'border-yellow-500',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-700',
      iconColor: 'text-yellow-600'
    },
    {
      id: 'react',
      title: 'React',
      icon: <Braces className="w-8 h-8" />,
      color: 'border-cyan-500',
      bgColor: 'bg-cyan-50',
      textColor: 'text-cyan-700',
      iconColor: 'text-cyan-600'
    },
    {
      id: 'python',
      title: 'Python & Data Science',
      icon: <Binary className="w-8 h-8" />,
      color: 'border-emerald-500',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-700',
      iconColor: 'text-emerald-600'
    },
    {
      id: 'nodejs',
      title: 'Node.js',
      icon: <Server className="w-8 h-8" />,
      color: 'border-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
      iconColor: 'text-green-600'
    },
    {
      id: 'basics',
      title: 'Основы программирования',
      icon: <Code2 className="w-8 h-8" />,
      color: 'border-indigo-500',
      bgColor: 'bg-indigo-50',
      textColor: 'text-indigo-700',
      iconColor: 'text-indigo-600'
    },
    {
      id: 'mobile',
      title: 'Mobile Dev',
      icon: <Smartphone className="w-8 h-8" />,
      color: 'border-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700',
      iconColor: 'text-purple-600'
    },
    {
      id: 'design',
      title: 'UI/UX Design',
      icon: <Palette className="w-8 h-8" />,
      color: 'border-pink-500',
      bgColor: 'bg-pink-50',
      textColor: 'text-pink-700',
      iconColor: 'text-pink-600'
    },
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden bento-card p-10 lg:p-16 flex flex-col lg:flex-row items-center justify-between gap-10">
        <div className="max-w-2xl relative z-10 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-widest mb-6">
            <Zap className="w-3 h-3" /> Обучение нового поколения
          </div>
          <h1 className="text-4xl lg:text-6xl font-black text-slate-900 leading-[1.1] mb-6">
            Стань разработчиком с помощью <span className="text-indigo-600">ИИ</span>
          </h1>
          <p className="text-lg text-slate-500 font-medium mb-8 leading-relaxed">
            Персонализированные курсы, умный наставник 24/7 и автоматическое построение планов обучения. Начни бесплатно уже сегодня.
          </p>
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
            <button
              onClick={() => isAuthenticated ? navigate('/dashboard') : navigate('/login')}
              className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-extrabold hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-indigo-200"
            >
              {isAuthenticated ? 'Перейти к обучению' : 'Начать обучение'}
            </button>
            <button
              onClick={() => isAuthenticated ? navigate('/playground') : navigate('/login')}
              className="px-8 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-all"
            >
              {isAuthenticated ? 'Открыть песочницу' : 'Посмотреть демо'}
            </button>
          </div>
        </div>
        <div className="w-full max-w-sm shrink-0">
          <div className="grid grid-cols-2 gap-4">
             <div className="aspect-square bg-indigo-100 rounded-3xl flex items-center justify-center animate-bounce transition-all duration-1000">
               <Code2 className="w-16 h-16 text-indigo-600" />
             </div>
             <div className="aspect-square bg-slate-100 rounded-3xl mt-8"></div>
             <div className="aspect-square bg-slate-200 rounded-3xl -mt-8"></div>
             <div className="aspect-square bg-indigo-50 rounded-3xl flex items-center justify-center">
                <Zap className="w-12 h-12 text-indigo-400" />
             </div>
          </div>
        </div>
      </section>

      {/* Categories Bento */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-extrabold text-slate-900">Популярные направления</h2>
          <button
            onClick={() => navigate('/courses')}
            className="text-indigo-600 font-bold flex items-center gap-1 hover:gap-2 transition-all"
          >
            Все категории <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <div
              key={cat.id}
              onClick={() => navigate(`/category/${cat.id}`)}
              className="bento-card p-6 cursor-pointer group hover:shadow-xl transition-all duration-300"
            >
              <div className={`w-16 h-16 ${cat.bgColor} border-2 ${cat.color} rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 mx-auto`}>
                <div className={cat.iconColor}>{cat.icon}</div>
              </div>
              <h3 className="font-bold text-slate-900 mb-2 text-center">{cat.title}</h3>
              <p className={`text-sm font-bold text-center ${cat.textColor}`}>{getCategoryCount(cat.id, allCourses)}</p>
              <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity text-center">
                <span className="text-xs text-slate-500 font-medium">Нажмите для просмотра</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Courses */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-extrabold text-slate-900">Рекомендуемые курсы</h2>
          <button
            onClick={() => navigate('/courses')}
            className="text-indigo-600 font-bold flex items-center gap-1 hover:gap-2 transition-all"
          >
            Все курсы <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bento-card overflow-hidden animate-pulse">
                <div className="aspect-video bg-slate-200"></div>
                <div className="p-6 space-y-4">
                  <div className="h-6 bg-slate-200 rounded-lg"></div>
                  <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                  <div className="h-10 bg-slate-200 rounded-xl"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {courses.map((course) => (
              <div key={course.id} className="bento-card overflow-hidden group">
                <div className="aspect-video bg-slate-100 relative overflow-hidden">
                   <img
                     src={course.image || getCourseImage(course)}
                     className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                     alt={course.title}
                     onError={(e) => {
                       const target = e.target as HTMLImageElement;
                       target.src = getCourseImage({ ...course, category: 'default' });
                     }}
                   />
                   <div className="absolute top-4 left-4">
                     <span className="px-3 py-1 bg-white/90 backdrop-blur rounded-full text-[10px] font-black uppercase text-slate-900 shadow-sm">
                       {course.category}
                     </span>
                   </div>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-2 leading-tight">{course.title}</h3>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                      <span>{course.level}</span>
                      <span>•</span>
                      <span>{course.duration}</span>
                    </div>
                    <span className="text-sm font-black text-emerald-500">Бесплатно</span>
                  </div>
                  <button
                    onClick={() => navigate(`/course/${course.id}`)}
                    className="w-full py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-current" /> Начать
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Landing;
