import React, { useState, useEffect } from 'react';
import { Search, Map, Clock, Sparkles } from 'lucide-react';
import Loader from '../components/Loader';
import { authService } from '../services/authService';

interface RoadmapStep {
  title: string;
  description: string;
  duration: string;
  topics?: string[];
}

const Roadmap: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [roadmap, setRoadmap] = useState<RoadmapStep[]>([]);

  useEffect(() => {
    const loadLastRoadmap = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/ai/roadmap', {
          headers: authService.getAuthHeaders(),
        });
        if (response.ok) {
          const data = await response.json();
          if (data.roadmap) {
            setRoadmap(data.roadmap);
            setTopic(data.topic || '');
          }
        }
      } catch (error) {
        console.error('Failed to load last roadmap:', error);
      }
    };
    loadLastRoadmap();
  }, []);

  const handleGenerate = async () => {
    if (!topic.trim() || isLoading) return;
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:3001/api/ai/roadmap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authService.getAuthHeaders()
        },
        body: JSON.stringify({ topic }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate roadmap');
      }

      const data = await response.json();
      if (data.roadmap.length === 0) {
        alert('Пожалуйста, выберите тему, связанную с программированием (IT, разработка, CS).');
      }
      setRoadmap(data.roadmap);
    } catch (error) {
      console.error('Roadmap generation error:', error);
      // Fallback or error state could be handled here
      alert('Не удалось сгенерировать план. Проверьте API ключ или попробуйте позже.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Персональный путь обучения</h2>
          <p className="text-slate-500 font-medium mt-1">ИИ создаст оптимальную дорожную карту под любую твою цель.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              placeholder="Например: Fullstack Developer"
              className="bg-white border border-slate-200 rounded-2xl pl-12 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 w-full md:w-80 transition-all font-medium"
            />
          </div>
          <button
            onClick={handleGenerate}
            disabled={isLoading || !topic.trim()}
            className="bg-indigo-600 px-6 py-3.5 rounded-2xl font-black text-white flex items-center gap-2 hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 shadow-lg shadow-indigo-100"
          >
            {isLoading ? 'Создаю...' : <><Sparkles className="w-5 h-5" /> Создать</>}
          </button>
        </div>
      </div>

      {isLoading ? (
        <Loader text="Генерирую план обучения..." />
      ) : roadmap.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {roadmap.map((step, idx) => (
            <div key={idx} className="bento-card p-6 flex items-start gap-6 group">
              <div className="relative flex flex-col items-center shrink-0">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg ${
                  idx === 0
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                  : 'bg-slate-100 text-slate-400 border border-slate-200'
                }`}>
                  {idx + 1}
                </div>
                {idx !== roadmap.length - 1 && (
                  <div className="w-0.5 h-full bg-slate-200 mt-2 min-h-[20px]" />
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{step.title}</h3>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <Clock className="w-4 h-4" />
                      {step.duration}
                    </div>
                  </div>
                </div>
                <p className="text-slate-500 font-medium leading-relaxed max-w-2xl mb-3">{step.description}</p>
                {step.topics && (
                  <div className="flex flex-wrap gap-2">
                    {step.topics.map((t, i) => (
                      <span key={i} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg border border-slate-200">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bento-card p-20 flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mb-6">
            <Map className="w-10 h-10 text-indigo-400" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 mb-2">Путь еще не построен</h3>
          <p className="text-slate-500 max-w-xs mx-auto font-medium">Введите технологию или профессию выше, чтобы ИИ подготовил для вас план обучения.</p>
        </div>
      )}
    </div>
  );
};

export default Roadmap;