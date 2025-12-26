import React, { useState, useEffect } from 'react';
import { Play, Lightbulb, Loader } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  description: string;
  starter_code: string;
}

interface TaskEditorProps {
  task: Task;
  onSubmit: (code: string) => void;
  onGetHint: (code: string) => void;
  isLoading?: boolean;
}

export const TaskEditor: React.FC<TaskEditorProps> = ({
  task,
  onSubmit,
  onGetHint,
  isLoading = false
}) => {
  const [code, setCode] = useState(task.starter_code || '');

  // Обновляем код при смене задачи
  useEffect(() => {
    setCode(task.starter_code || '');
  }, [task.id, task.starter_code]);

  const handleSubmit = () => {
    console.log('Запуск тестов с кодом:', code);
    onSubmit(code);
  };

  const handleGetHint = () => {
    console.log('Запрос подсказки с кодом:', code);
    onGetHint(code);
  };

  return (
    <div className="flex flex-col">
      <div className="mb-4">
        <h2 className="text-2xl font-bold mb-2">{task.title}</h2>
        <p className="text-gray-600">{task.description}</p>
      </div>

      <div className="mb-2 flex justify-between items-center">
        <label className="text-sm font-medium text-gray-700">Ваш код:</label>
        <div className="flex gap-2">
          <button
            onClick={handleGetHint}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-2 text-sm bg-yellow-500 text-white rounded hover:bg-yellow-600 disabled:opacity-50 transition-colors"
          >
            <Lightbulb className="w-4 h-4" />
            Подсказка
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 transition-colors"
          >
            {isLoading ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            Запустить тесты
          </button>
        </div>
      </div>

      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        className="w-full p-4 font-mono text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        rows={12}
        spellCheck={false}
      />
    </div>
  );
};
