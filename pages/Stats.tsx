import React from 'react';
import { BarChart3, TrendingUp, Calendar, Zap, PieChart } from 'lucide-react';

const Stats: React.FC = () => {
  const weeklyActivity = [
    { day: 'Пн', value: 65 },
    { day: 'Вт', value: 85 },
    { day: 'Ср', value: 45 },
    { day: 'Чт', value: 95 },
    { day: 'Пт', value: 70 },
    { day: 'Сб', value: 30 },
    { day: 'Вс', value: 20 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Ваша статистика</h2>
        <p className="text-slate-500 font-medium mt-1">Отслеживайте свои достижения и рост навыков.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Weekly Activity Heatmap/Chart */}
        <div className="md:col-span-8 bento-card p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-500" />
              Активность за неделю
            </h3>
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Май 2024</span>
          </div>
          <div className="flex items-end justify-between h-48 gap-2">
            {weeklyActivity.map((item, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-4">
                <div className="w-full relative group">
                  <div
                    className="w-full bg-indigo-100 rounded-t-xl transition-all duration-700 hover:bg-indigo-600 cursor-pointer"
                    style={{ height: `${item.value}%` }}
                  />
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] font-bold py-1 px-2 rounded">
                    {item.value} мин
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-400">{item.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Focus Stats */}
        <div className="md:col-span-4 space-y-4">
          <div className="bento-card p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-900">4.2ч</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">В среднем в день</p>
            </div>
          </div>
          <div className="bento-card p-6 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-black text-slate-900">22</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Активных дня</p>
            </div>
          </div>
        </div>

        {/* Skill Matrix */}
        <div className="md:col-span-12 bento-card p-8">
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-8">
            <PieChart className="w-5 h-5 text-indigo-500" />
            Матрица навыков
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { name: 'Frontend', level: 'Продвинутый', score: 85, color: 'bg-indigo-500' },
              { name: 'Backend', level: 'Средний', score: 45, color: 'bg-blue-500' },
              { name: 'Алгоритмы', level: 'Начинающий', score: 20, color: 'bg-slate-300' },
              { name: 'Базы данных', level: 'Средний', score: 55, color: 'bg-emerald-500' },
            ].map((skill, i) => (
              <div key={i} className="space-y-3">
                <div className="flex justify-between items-end">
                  <div>
                    <h4 className="font-bold text-slate-900">{skill.name}</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">{skill.level}</p>
                  </div>
                  <span className="text-sm font-black text-slate-900">{skill.score}%</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full">
                  <div className={`h-full ${skill.color} rounded-full`} style={{ width: `${skill.score}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stats;
