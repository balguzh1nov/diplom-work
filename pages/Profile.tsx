import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService, User } from '../services/authService';
import { courseService } from '../services/courseService';
import { User as UserIcon, Mail, Calendar, BookOpen, Trophy, Target, Edit2, Save, X } from 'lucide-react';
import Loader from '../components/Loader';

interface UserStats {
  enrolledCourses: number;
  completedLessons: number;
  totalLessons: number;
  overallProgress: number;
  xp: number;
  streak: number;
}

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<UserStats>({
    enrolledCourses: 0,
    completedLessons: 0,
    totalLessons: 0,
    overallProgress: 0,
    xp: 0,
    streak: 0
  });
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState({ firstName: '', lastName: '', email: '' });

  useEffect(() => {
    const loadProfileData = async () => {
      try {
        const userData = await authService.getProfile();
        setUser(userData);
        setEditedUser({
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email
        });

        // Загружаем реальную статистику
        const response = await fetch('http://localhost:3001/api/user/stats', {
          headers: authService.getAuthHeaders()
        });

        if (response.ok) {
          const data = await response.json();
          setStats({
            enrolledCourses: data.stats.enrolledCourses,
            completedLessons: data.stats.completedLessons,
            totalLessons: data.stats.totalLessons,
            overallProgress: data.stats.overallProgress,
            xp: data.stats.xp,
            streak: data.stats.streak
          });
        }
      } catch (error) {
        console.error('Error loading profile:', error);
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };

    loadProfileData();
  }, [navigate]);

  const handleSave = async () => {
    try {
      // Валидация
      if (!editedUser.firstName.trim() || !editedUser.lastName.trim() || !editedUser.email.trim()) {
        alert('Все поля обязательны для заполнения');
        return;
      }

      // Обновляем профиль через API
      const updatedUser = await authService.updateProfile({
        firstName: editedUser.firstName.trim(),
        lastName: editedUser.lastName.trim(),
        email: editedUser.email.trim(),
      });

      // Обновляем состояние
      setUser(updatedUser);
      setIsEditing(false);
      
      // Показываем успешное сообщение
      alert('Профиль успешно обновлен!');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      alert(error.message || 'Ошибка при обновлении профиля');
    }
  };

  const handleCancel = () => {
    if (user) {
      setEditedUser({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email
      });
    }
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader text="Загрузка профиля..." />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Заголовок */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Профиль</h1>
          <p className="text-slate-500 mt-2">Управляйте вашей учетной записью и настройками</p>
        </div>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center gap-2"
          >
            <Edit2 className="w-4 h-4" />
            Редактировать
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Основная информация */}
        <div className="lg:col-span-2 space-y-6">
          {/* Карточка профиля */}
          <div className="bento-card p-8">
            <div className="flex items-start gap-6">
              <div className="w-24 h-24 rounded-2xl bg-indigo-100 flex items-center justify-center border-2 border-indigo-200 shrink-0">
                <img
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.firstName}`}
                  alt="Avatar"
                  className="w-full h-full object-cover rounded-2xl"
                />
              </div>
              <div className="flex-1">
                {isEditing ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Имя</label>
                        <input
                          type="text"
                          value={editedUser.firstName}
                          onChange={(e) => setEditedUser({ ...editedUser, firstName: e.target.value })}
                          className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Фамилия</label>
                        <input
                          type="text"
                          value={editedUser.lastName}
                          onChange={(e) => setEditedUser({ ...editedUser, lastName: e.target.value })}
                          className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
                      <input
                        type="email"
                        value={editedUser.email}
                        onChange={(e) => setEditedUser({ ...editedUser, email: e.target.value })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={handleSave}
                        className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center gap-2"
                      >
                        <Save className="w-4 h-4" />
                        Сохранить
                      </button>
                      <button
                        onClick={handleCancel}
                        className="px-6 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-all flex items-center gap-2"
                      >
                        <X className="w-4 h-4" />
                        Отмена
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="text-2xl font-black text-slate-900 mb-2">
                      {user.firstName} {user.lastName}
                    </h2>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Mail className="w-4 h-4" />
                        <span className="font-medium">{user.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <Calendar className="w-4 h-4" />
                        <span className="font-medium">Зарегистрирован: {new Date().toLocaleDateString('ru-RU')}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Статистика обучения */}
          <div className="bento-card p-8">
            <h3 className="text-xl font-black text-slate-900 mb-6">Статистика обучения</h3>
            <div className="grid grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-indigo-100">
                  <BookOpen className="w-8 h-8 text-indigo-600" />
                </div>
                <p className="text-3xl font-black text-slate-900 mb-1">{stats.enrolledCourses}</p>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Активных курсов</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-emerald-100">
                  <Trophy className="w-8 h-8 text-emerald-600" />
                </div>
                <p className="text-3xl font-black text-slate-900 mb-1">{stats.xp}</p>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Очков опыта</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-orange-100">
                  <Target className="w-8 h-8 text-orange-600" />
                </div>
                <p className="text-3xl font-black text-slate-900 mb-1">{stats.streak}</p>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Дней подряд</p>
              </div>
            </div>
          </div>
        </div>

        {/* Боковая панель */}
        <div className="space-y-6">
          {/* Быстрые действия */}
          <div className="bento-card p-6">
            <h3 className="text-lg font-black text-slate-900 mb-4">Быстрые действия</h3>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 transition-all text-left"
              >
                Перейти к обучению
              </button>
              <button
                onClick={() => navigate('/')}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 transition-all text-left"
              >
                Каталог курсов
              </button>
              <button
                onClick={() => navigate('/tutor')}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 transition-all text-left"
              >
                ИИ Наставник
              </button>
            </div>
          </div>

          {/* Достижения */}
          <div className="bento-card p-6">
            <h3 className="text-lg font-black text-slate-900 mb-4">Последние достижения</h3>
            <div className="space-y-3">
              {stats.enrolledCourses > 0 && (
                <div className="flex items-center gap-3 p-3 bg-indigo-50 border border-indigo-100 rounded-xl">
                  <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shrink-0">
                    <Trophy className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">Первый курс</p>
                    <p className="text-xs text-slate-500">Записались на курс</p>
                  </div>
                </div>
              )}
              {stats.enrolledCourses >= 3 && (
                <div className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-100 rounded-xl">
                  <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">Любитель учиться</p>
                    <p className="text-xs text-slate-500">3+ активных курса</p>
                  </div>
                </div>
              )}
              {stats.completedLessons >= 10 && (
                <div className="flex items-center gap-3 p-3 bg-orange-50 border border-orange-100 rounded-xl">
                  <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center shrink-0">
                    <Target className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">Целеустремленный</p>
                    <p className="text-xs text-slate-500">10+ завершенных уроков</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
