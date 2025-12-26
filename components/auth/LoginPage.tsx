import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BrainCircuit } from 'lucide-react';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import { authService } from '../../services/authService';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuthSuccess = (userData: any) => {
    // Используем window.location для полной перезагрузки и обновления состояния
    window.location.href = '/dashboard';
  };

  const handleLogin = async (credentials: { email: string; password: string }) => {
    setLoading(true);
    setError('');

    try {
      await authService.login(credentials.email, credentials.password);
      const user = await authService.getProfile();
      handleAuthSuccess(user);
    } catch (error: any) {
      console.error('Login error:', error);
      setError(error.message || 'Ошибка при входе');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (userData: any) => {
    setLoading(true);
    setError('');

    try {
      await authService.register(userData);
      const user = await authService.getProfile();
      handleAuthSuccess(user);
    } catch (error: any) {
      console.error('Register error:', error);
      setError(error.message || 'Ошибка при регистрации');
    } finally {
      setLoading(false);
    }
  };

  const switchToLogin = () => {
    setIsLogin(true);
    setError('');
  };

  const switchToRegister = () => {
    setIsLogin(false);
    setError('');
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col relative">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-200 rounded-full blur-3xl opacity-20"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-200 rounded-full blur-3xl opacity-20"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-purple-100 rounded-full blur-3xl opacity-10"></div>
      </div>

      {/* Header - simplified */}
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors p-2 rounded-lg hover:bg-white/50"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="hidden sm:inline text-sm font-medium">Вернуться на главную</span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <BrainCircuit className="text-white w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="font-bold text-slate-900 text-base sm:text-lg">Code AI</span>
          </div>
        </div>
      </div>

      {/* Main Content - perfectly centered */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-4 sm:py-8 relative z-10">
        <div className="w-full max-w-md">
          {/* Welcome Section */}
          <div className="text-center mb-6 sm:mb-8">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-indigo-600 rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-xl shadow-indigo-200">
              <BrainCircuit className="text-white w-8 h-8 sm:w-10 sm:h-10" />
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 mb-3 sm:mb-4 leading-tight px-4">
              {isLogin ? 'Добро пожаловать обратно!' : 'Присоединяйтесь к нам'}
            </h1>
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-sm mx-auto px-4">
              {isLogin
                ? 'Войдите в свой аккаунт и продолжите обучение'
                : 'Создайте аккаунт и откройте мир программирования'
              }
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 sm:mb-8 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-xl sm:rounded-2xl shadow-sm">
              <p className="text-red-700 text-xs sm:text-sm font-medium text-center">{error}</p>
            </div>
          )}

          {/* Auth Forms - in a nice card */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-xl border border-white/20 p-6 sm:p-8">
            {isLogin ? (
              <LoginForm
                onLogin={handleLogin}
                onSwitchToRegister={switchToRegister}
                loading={loading}
              />
            ) : (
              <RegisterForm
                onRegister={handleRegister}
                onSwitchToLogin={switchToLogin}
                loading={loading}
              />
            )}
          </div>

          {/* Footer */}
          <div className="mt-6 sm:mt-8 text-center px-4">
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Продолжая, вы соглашаетесь с нашими{' '}
              <a href="#" className="text-indigo-600 hover:text-indigo-700 font-medium underline decoration-indigo-300 hover:decoration-indigo-600 transition-colors">
                Условиями использования
              </a>{' '}
              и{' '}
              <a href="#" className="text-indigo-600 hover:text-indigo-700 font-medium underline decoration-indigo-300 hover:decoration-indigo-600 transition-colors">
                Политикой конфиденциальности
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
