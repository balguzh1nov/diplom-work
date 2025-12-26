import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Clock, Star, BookOpen, Users, Filter, Search } from 'lucide-react';
import { courseService, Course } from '../../services/courseService';
import Loader from '../Loader';

interface CategoryConfig {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  textColor: string;
}

const CategoryPage: React.FC = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');

  const categories: Record<string, CategoryConfig> = {
    web: {
      id: 'web',
      title: 'Web разработка',
      description: 'Освойте создание современных веб-приложений с HTML, CSS, JavaScript и популярными фреймворками',
      icon: <span className="text-2xl">🌐</span>,
      color: 'border-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700'
    },
    python: {
      id: 'python',
      title: 'Python & Data Science',
      description: 'Изучите Python для анализа данных, машинного обучения и автоматизации',
      icon: <span className="text-2xl">🐍</span>,
      color: 'border-emerald-500',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-700'
    },
    mobile: {
      id: 'mobile',
      title: 'Мобильная разработка',
      description: 'Создавайте мобильные приложения для iOS и Android',
      icon: <span className="text-2xl">📱</span>,
      color: 'border-purple-500',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700'
    },
    design: {
      id: 'design',
      title: 'UI/UX Дизайн',
      description: 'Научитесь создавать красивые и удобные пользовательские интерфейсы',
      icon: <span className="text-2xl">🎨</span>,
      color: 'border-pink-500',
      bgColor: 'bg-pink-50',
      textColor: 'text-pink-700'
    },
    javascript: {
      id: 'javascript',
      title: 'JavaScript',
      description: 'Освойте самый популярный язык программирования для веб-разработки',
      icon: <span className="text-2xl">🟨</span>,
      color: 'border-yellow-500',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-700'
    },
    react: {
      id: 'react',
      title: 'React',
      description: 'Создавайте динамичные пользовательские интерфейсы с React',
      icon: <span className="text-2xl">⚛️</span>,
      color: 'border-cyan-500',
      bgColor: 'bg-cyan-50',
      textColor: 'text-cyan-700'
    },
    nodejs: {
      id: 'nodejs',
      title: 'Node.js',
      description: 'Backend разработка с JavaScript на сервере',
      icon: <span className="text-2xl">🟢</span>,
      color: 'border-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700'
    },
    basics: {
      id: 'basics',
      title: 'Основы программирования',
      description: 'Начните свой путь в программировании с базовых концепций',
      icon: <span className="text-2xl">🚀</span>,
      color: 'border-indigo-500',
      bgColor: 'bg-indigo-50',
      textColor: 'text-indigo-700'
    }
  };

  const categoryConfig = categoryId ? categories[categoryId] : null;

  useEffect(() => {
    loadCourses();
  }, [categoryId]);

  useEffect(() => {
    filterCourses();
  }, [courses, searchTerm, selectedLevel]);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const allCourses = await courseService.getCourses();
      setCourses(allCourses);
    } catch (error) {
      console.error('Error loading courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterCourses = () => {
    let filtered = courses;

    // Фильтр по категории
    if (categoryId) {
      // Маппинг между categoryId из URL и названиями категорий из базы данных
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
      filtered = filtered.filter(course => categoryNames.includes(course.category));
    }

    // Фильтр по поиску
    if (searchTerm) {
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Фильтр по уровню
    if (selectedLevel !== 'all') {
      filtered = filtered.filter(course => course.level.toLowerCase() === selectedLevel);
    }

    setFilteredCourses(filtered);
  };

  const getLevelBadge = (level: string) => {
    const badges = {
      'Beginner': { bg: 'bg-green-100', text: 'text-green-700', label: 'Начинающий' },
      'Intermediate': { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Средний' },
      'Advanced': { bg: 'bg-red-100', text: 'text-red-700', label: 'Продвинутый' }
    };
    return badges[level as keyof typeof badges] || badges.Beginner;
  };

  const getLanguageIcon = (category: string) => {
    const icons: Record<string, string> = {
      'JavaScript': '🟨',
      'React': '⚛️',
      'Python': '🐍',
      'Node.js': '🟢',
      'HTML': '🔶',
      'CSS': '🎨',
      'Основы': '🚀',
      'Frontend': '🌐',
      'Backend': '⚙️',
      'TypeScript': '🔷'
    };
    return icons[category] || '📚';
  };

  if (!categoryConfig) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-slate-900">Категория не найдена</h2>
        <button
          onClick={() => navigate('/')}
          className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
        >
          Вернуться на главную
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden bento-card p-8 lg:p-12">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Назад к курсам
        </button>

        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-6">
          <div className={`w-20 h-20 rounded-2xl ${categoryConfig.bgColor} border-2 ${categoryConfig.color} flex items-center justify-center text-4xl`}>
            {categoryConfig.icon}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl lg:text-4xl font-black text-slate-900 mb-2">
              {categoryConfig.title}
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed">
              {categoryConfig.description}
            </p>
            <div className="flex items-center gap-4 mt-4">
              <div className="flex items-center gap-1 text-sm text-slate-500">
                <BookOpen className="w-4 h-4" />
                <span>{filteredCourses.length} курсов</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Поиск курсов..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Level Filter */}
          <div className="flex gap-2">
            {[
              { value: 'all', label: 'Все уровни' },
              { value: 'beginner', label: 'Начинающий' },
              { value: 'intermediate', label: 'Средний' },
              { value: 'advanced', label: 'Продвинутый' }
            ].map((level) => (
              <button
                key={level.value}
                onClick={() => setSelectedLevel(level.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedLevel === level.value
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {level.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Courses Grid */}
      {loading ? (
        <div className="min-h-[200px]">
          <Loader text="Загрузка курсов..." />
        </div>
      ) : filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => {
            const levelBadge = getLevelBadge(course.level);
            return (
              <div key={course.id} className="bento-card overflow-hidden group hover:shadow-xl transition-all duration-300">
                <div className="aspect-video bg-gradient-to-br from-slate-100 to-slate-200 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10"></div>
                  <div className="absolute top-4 left-4 text-4xl">
                    {getLanguageIcon(course.category)}
                  </div>
                  <div className="absolute top-4 right-4">
                    <span className={`px-2 py-1 text-xs font-bold rounded-full ${levelBadge.bg} ${levelBadge.text}`}>
                      {levelBadge.label}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2">
                      {course.title}
                    </h3>
                  </div>

                  <p className="text-slate-600 text-sm mb-4 line-clamp-2">
                    {course.description}
                  </p>

                  <div className="flex items-center justify-between text-sm text-slate-500 mb-4">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{course.duration}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span>4.8</span>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate(`/course/${course.id}`)}
                    className="w-full py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Начать курс
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12">
          <BookOpen className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 mb-2">Курсы не найдены</h3>
          <p className="text-slate-600 mb-6">
            {searchTerm || selectedLevel !== 'all'
              ? 'Попробуйте изменить фильтры поиска'
              : 'В этой категории пока нет курсов'
            }
          </p>
          {(searchTerm || selectedLevel !== 'all') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedLevel('all');
              }}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Сбросить фильтры
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default CategoryPage;
