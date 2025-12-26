import React, { useState } from 'react';
import { Terminal, Play, Save, Share2, Code2, ChevronDown, AlertCircle } from 'lucide-react';

const Playground: React.FC = () => {
  const [code, setCode] = useState(`function greet() {\n  console.log("Привет, Code AI!");\n}\n\ngreet();`);
  const [output, setOutput] = useState<string[]>(['# Ожидание запуска...']);
  const [isRunning, setIsRunning] = useState(false);

  // Функция для выполнения кода
  const runCode = () => {
    setIsRunning(true);
    setOutput(['# Выполнение кода...']);

    // Создаем безопасное окружение для выполнения кода
    const logs: string[] = [];
    const originalConsole = {
      log: console.log,
      error: console.error,
      warn: console.warn
    };

    // Перехватываем console.log
    console.log = (...args: any[]) => {
      logs.push('> ' + args.map(arg =>
        typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
      ).join(' '));
    };

    console.error = (...args: any[]) => {
      logs.push('❌ ' + args.join(' '));
    };

    console.warn = (...args: any[]) => {
      logs.push('⚠️ ' + args.join(' '));
    };

    try {
      // Выполняем код в изолированной функции
      const func = new Function(code);
      func();

      if (logs.length === 0) {
        logs.push('✅ Код выполнен успешно (без вывода)');
      }
    } catch (error: any) {
      logs.push('❌ Ошибка: ' + error.message);
    } finally {
      // Восстанавливаем оригинальный console
      console.log = originalConsole.log;
      console.error = originalConsole.error;
      console.warn = originalConsole.warn;

      setOutput(logs);
      setIsRunning(false);
    }
  };

  // Сохранить код
  const saveCode = () => {
    localStorage.setItem('playground-code', code);
    alert('Код сохранен!');
  };

  // Поделиться кодом
  const shareCode = () => {
    const blob = new Blob([code], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'code.js';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Загрузить сохраненный код при монтировании
  React.useEffect(() => {
    const savedCode = localStorage.getItem('playground-code');
    if (savedCode) {
      setCode(savedCode);
    }
  }, []);

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100">
            <Code2 className="w-6 h-6 text-indigo-500" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Песочница</h2>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">JavaScript (Node.js v20)</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={saveCode}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all font-bold text-sm flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> Сохранить
          </button>
          <button
            onClick={shareCode}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all font-bold text-sm flex items-center gap-2"
          >
            <Share2 className="w-4 h-4" /> Скачать
          </button>
          <button
            onClick={runCode}
            disabled={isRunning}
            className="px-6 py-2 rounded-xl bg-indigo-600 text-white font-black hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="w-4 h-4 fill-current" /> {isRunning ? 'Выполнение...' : 'Запустить'}
          </button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
        {/* Code Editor Area */}
        <div className="lg:col-span-8 bento-card flex flex-col overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-400" />
              <span className="w-3 h-3 rounded-full bg-amber-400" />
              <span className="w-3 h-3 rounded-full bg-emerald-400" />
              <span className="ml-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">index.js</span>
            </div>
            <button className="flex items-center gap-1 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-indigo-600 transition-colors">
              Настройки <ChevronDown className="w-3 h-3" />
            </button>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="flex-1 p-8 bg-white text-slate-800 font-mono text-sm resize-none focus:outline-none leading-relaxed"
            spellCheck={false}
          />
        </div>

        {/* Console / Output area */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="flex-1 bento-card flex flex-col overflow-hidden bg-slate-900 border-slate-800">
             <div className="p-4 border-b border-slate-800 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-slate-500" />
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Консоль</span>
             </div>
             <div className="flex-1 p-6 font-mono text-sm text-emerald-400 space-y-2 overflow-y-auto">
                {output.map((line, index) => (
                  <div key={index} className="flex gap-2">
                    {line.startsWith('#') ? (
                      <p className="text-slate-500 opacity-50">{line}</p>
                    ) : line.startsWith('❌') ? (
                      <p className="text-red-400">{line}</p>
                    ) : line.startsWith('⚠️') ? (
                      <p className="text-yellow-400">{line}</p>
                    ) : line.startsWith('✅') ? (
                      <p className="text-emerald-400">{line}</p>
                    ) : (
                      <>
                        <span className="text-emerald-500/50">{'>'}</span>
                        <span className="whitespace-pre-wrap">{line.replace(/^> /, '')}</span>
                      </>
                    )}
                  </div>
                ))}
                {isRunning && (
                  <div className="flex gap-2 animate-pulse">
                    <span className="text-emerald-500/50">{'>'}</span>
                    <span className="w-2 h-5 bg-emerald-500/50" />
                  </div>
                )}
             </div>
          </div>

          <div className="bento-card p-6 bg-indigo-50 border-indigo-100">
            <h4 className="text-sm font-black text-indigo-900 uppercase tracking-widest mb-2">Совет от ИИ</h4>
            <p className="text-xs font-medium text-indigo-700 leading-relaxed">
              Вы используете современный синтаксис ES6. Попробуйте добавить асинхронную функцию для работы с внешними API!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Playground;
