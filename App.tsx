import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { Page } from './types';
import { authService, User } from './services/authService';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Tutor from './pages/Tutor';
import Roadmap from './pages/Roadmap';
import Stats from './pages/Stats';
import Playground from './pages/Playground';
import Profile from './pages/Profile';
import CourseDetail from './pages/course/CourseDetail';
import AllCourses from './pages/AllCourses';
import CategoryPage from './components/categories/CategoryPage';
import LoginPage from './components/auth/LoginPage';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import AuthModal from './components/auth/AuthModal';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.LANDING);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Проверяем токен при загрузке приложения
  useEffect(() => {
    const checkAuth = async () => {
      const currentUser = await authService.validateToken();
      if (currentUser) {
        setUser(currentUser);
        setIsAuthenticated(true);
        setCurrentPage(Page.DASHBOARD);
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const handleLogin = () => {
    // Эта функция больше не используется, но оставлена для совместимости
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
    setCurrentPage(Page.LANDING);
    window.location.href = '/'; // Перенаправляем на главную
  };

  // Проверка доступа к защищенным страницам
  const canAccessPage = (page: Page): boolean => {
    const protectedPages = [Page.DASHBOARD, Page.TUTOR, Page.ROADMAP, Page.STATS, Page.PLAYGROUND];
    return !protectedPages.includes(page) || isAuthenticated;
  };

  // Обработка навигации с проверкой доступа
  const handleNavigate = (page: Page) => {
    if (!canAccessPage(page)) {
      // Это больше не используется, поскольку ProtectedRoute сам перенаправляет
      return;
    }
    setCurrentPage(page);
  };

  const renderPage = () => {
    // Если страница защищена и пользователь не авторизован
    if (!canAccessPage(currentPage)) {
      return <Landing onNavigate={handleNavigate} onLogin={handleLogin} />;
    }

    switch (currentPage) {
      case Page.LANDING:
        return <Landing onNavigate={handleNavigate} onLogin={handleLogin} />;
      case Page.DASHBOARD:
        return <Dashboard onNavigate={handleNavigate} />;
      case Page.TUTOR:
        return <Tutor />;
      case Page.ROADMAP:
        return <Roadmap />;
      case Page.STATS:
        return <Stats />;
      case Page.PLAYGROUND:
        return <Playground />;
      default:
        return <Landing onNavigate={handleNavigate} onLogin={handleLogin} />;
    }
  };

  // Компонент для защищенных маршрутов
  const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const navigate = useNavigate();

    useEffect(() => {
      if (!isAuthenticated) {
        navigate('/login');
      }
    }, [isAuthenticated, navigate]);

    return isAuthenticated ? <>{children}</> : null;
  };

  // Layout компонент
  const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <>
      {isAuthenticated && (
        <Sidebar activePage={currentPage} onNavigate={handleNavigate} onLogout={handleLogout} />
      )}

      <div className="flex-1 flex flex-col relative h-screen overflow-y-auto">
        <Header
          activePage={currentPage}
          isAuthenticated={isAuthenticated}
          user={user}
          onLogin={handleLogin}
          onLogout={handleLogout}
        />
        <main className="flex-1 p-6 md:p-8 lg:p-10 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </>
  );

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-50 items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-slate-600 font-medium">Загрузка...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="flex min-h-screen bg-slate-50 text-slate-900 font-['Montserrat']">
        <Routes>
          <Route
            path="/"
            element={
              <AppLayout>
                <Landing onNavigate={handleNavigate} onLogin={handleLogin} />
              </AppLayout>
            }
          />
          <Route
            path="/login"
            element={<LoginPage />}
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Dashboard onNavigate={handleNavigate} />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/tutor"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Tutor />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/roadmap"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Roadmap />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/stats"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Stats />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/playground"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Playground />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Profile />
                </AppLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/course/:id"
            element={
              <AppLayout>
                <CourseDetail />
              </AppLayout>
            }
          />
          <Route
            path="/category/:categoryId"
            element={
              <AppLayout>
                <CategoryPage />
              </AppLayout>
            }
          />
import AllCourses from './pages/AllCourses';

// ... inside App component or Router ...

          <Route
            path="/courses"
            element={
              <AppLayout>
                <AllCourses />
              </AppLayout>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <AppLayout>
                  <Profile />
                </AppLayout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </Router>
  );
};

export default App;

