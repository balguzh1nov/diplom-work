import React from 'react';
import { LogIn, UserPlus, BrainCircuit } from 'lucide-react';
import { Page } from '../types';
import { User } from '../services/authService';
import { useNavigate, useLocation } from 'react-router-dom';

interface HeaderProps {
  activePage: Page;
  isAuthenticated: boolean;
  user: User | null;
  onLogin: () => void;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ activePage, isAuthenticated, user, onLogin, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/': return 'Каталог курсов';
      case '/dashboard': return 'Ваш прогресс';
      case '/tutor': return 'ИИ Наставник';
      case '/roadmap': return 'Путь обучения';
      case '/playground': return 'Песочница';
      case '/stats': return 'Статистика';
      default:
        if (location.pathname.startsWith('/course/')) return 'Курс';
        if (location.pathname.startsWith('/category/')) return 'Категория';
        return 'Code AI';
    }
  };

  const handleLogoClick = () => {
    navigate('/');
  };

  const handleLoginClick = () => {
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 glass-nav px-8 py-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        {/* Логотип */}
        <div
          onClick={handleLogoClick}
          className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
        >
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
            <BrainCircuit className="text-white w-6 h-6" />
          </div>
          <div className="hidden sm:block">
            <span className="text-xl font-black tracking-tight text-slate-900">
              Code AI
            </span>
          </div>
        </div>

        <div>
          <h1 className="text-lg font-bold text-slate-900">{getPageTitle()}</h1>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {isAuthenticated ? (
          <>
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center gap-3 pl-4 border-l border-slate-200 cursor-pointer hover:bg-slate-50 transition-all rounded-xl pr-2 py-1 bg-transparent"
            >
              <div className="hidden md:block text-right">
                <p className="text-sm font-bold text-slate-900">{user?.firstName} {user?.lastName}</p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center overflow-hidden border border-indigo-200 hover:border-indigo-400 transition-all">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.firstName}`} alt="Avatar" className="w-full h-full object-cover" />
              </div>
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={handleLoginClick}
              className="px-5 py-2 text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-all flex items-center gap-2"
            >
              <LogIn className="w-4 h-4" /> Войти
            </button>
            <button
              onClick={handleLoginClick}
              className="px-5 py-2 text-sm font-bold bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100 flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" /> Регистрация
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
