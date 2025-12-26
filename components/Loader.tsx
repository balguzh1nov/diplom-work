import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fullScreen?: boolean;
  text?: string;
  className?: string;
}

const Loader: React.FC<LoaderProps> = ({ 
  size = 'md', 
  fullScreen = false, 
  text, 
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const content = (
    <div className={`flex flex-col items-center justify-center gap-4 ${className}`}>
      <div className="relative">
        <div className={`absolute inset-0 bg-indigo-200 rounded-full animate-ping opacity-75 ${size === 'sm' ? 'hidden' : ''}`}></div>
        <Loader2 className={`${sizeClasses[size]} text-indigo-600 animate-spin relative z-10`} />
      </div>
      {text && (
        <p className="text-slate-500 font-medium text-sm animate-pulse tracking-wide uppercase text-[10px]">
          {text}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white/90 backdrop-blur-md z-50 flex items-center justify-center transition-all duration-300">
        {content}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-8 w-full h-full min-h-[200px]">
      {content}
    </div>
  );
};

export default Loader;
