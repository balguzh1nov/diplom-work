import React from 'react';
import { CheckCircle, Circle } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  description: string;
  completed?: boolean;
}

interface TaskListProps {
  tasks: Task[];
  selectedTaskId: number | null;
  onSelectTask: (taskId: number) => void;
}

export const TaskList: React.FC<TaskListProps> = ({ tasks, selectedTaskId, onSelectTask }) => {
  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold mb-4">Практические задания</h3>
      {tasks.map((task, index) => (
        <div
          key={task.id}
          onClick={() => onSelectTask(task.id)}
          className={`p-4 border rounded-lg cursor-pointer transition-all ${
            selectedTaskId === task.id
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="mt-1">
              {task.completed ? (
                <CheckCircle className="w-5 h-5 text-green-500" />
              ) : (
                <Circle className="w-5 h-5 text-gray-400" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-500">
                  Задание {index + 1}
                </span>
              </div>
              <h4 className="font-medium text-gray-900 mt-1">{task.title}</h4>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {task.description}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
