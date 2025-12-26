import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Page } from '../types';
import {
  LayoutDashboard,
  BrainCircuit,
  Map,
  Terminal,
  LogOut,
  Library
} from 'lucide-react';

interface SidebarProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activePage, onNavigate, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { id: Page.DASHBOARD, label: 'Дашборд', icon: LayoutDashboard, path: '/dashboard' },
    { id: Page.LANDING, label: 'Все курсы', icon: Library, path: '/' },
    { id: Page.TUTOR, label: 'ИИ Наставник', icon: BrainCircuit, path: '/tutor' },
    { id: Page.ROADMAP, label: 'Дорожная карта', icon: Map, path: '/roadmap' },
    { id: Page.PLAYGROUND, label: 'Песочница', icon: Terminal, path: '/playground' },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-72 h-screen bg-white border-r border-slate-100 p-6 sticky top-0 left-0 z-50">
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
          <BrainCircuit className="text-white w-6 h-6" />
        </div>
        <span className="text-xl font-extrabold tracking-tight text-slate-900">
          Code AI
        </span>
      </div>

      <nav className="flex-1 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group ${
                isActive
                ? 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Icon className={`w-5 h-5 transition-colors ${isActive ? 'text-indigo-600' : 'group-hover:text-slate-900'}`} />
              <span className="font-semibold text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="pt-6 border-t border-slate-100">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-rose-500 hover:bg-rose-50 rounded-2xl transition-all font-semibold text-sm"
        >
          <LogOut className="w-5 h-5" />
          Выйти
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
