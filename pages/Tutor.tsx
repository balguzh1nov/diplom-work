import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Trash2, Sparkles, Terminal, Info } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Message } from '../types';
import { authService } from '../services/authService';

const Tutor: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/ai/chat/history', {
          headers: authService.getAuthHeaders(),
        });
        if (response.ok) {
          const data = await response.json();
          // Map DB history to local state structure if needed
          // Assuming DB returns [{ role: 'user', content: '...' }, ...]
          const history = data.history.map((msg: any) => ({
             role: msg.role === 'user' ? 'user' : 'assistant', // Map 'model' to 'assistant' if needed, or keep consistent
             content: msg.content
          }));
          
          if (history.length > 0) {
            setMessages(history);
          } else {
             // Default greeting if no history
             setMessages([{ role: 'assistant', content: 'Привет! Я **Code AI**, твой персональный наставник по программированию. \n\nСегодня мы можем разобрать новую тему, провести код-ревью или исправить баг. О чем хочешь поговорить?' }]);
          }
        }
      } catch (error) {
        console.error('Failed to load chat history:', error);
      }
    };
    loadHistory();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    const currentHistory = [...messages, userMessage];
    setMessages(currentHistory);
    setInput('');
    setIsLoading(true);

    try {
      // Transform history for Gemini API
      const history = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }]
      }));

      const response = await fetch('http://localhost:3001/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authService.getAuthHeaders()
        },
        body: JSON.stringify({
          message: input,
          history: history
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.text }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: '⚠️ Извините, произошла ошибка. Попробуйте еще раз позже.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = async () => {
    if (!confirm('Вы уверены, что хотите удалить всю историю переписки?')) return;
    
    try {
      await fetch('http://localhost:3001/api/ai/chat/clear', {
        method: 'DELETE',
        headers: authService.getAuthHeaders()
      });
      setMessages([{ role: 'assistant', content: 'Чат очищен. Какой у тебя вопрос?' }]);
    } catch (error) {
      console.error('Failed to clear chat:', error);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] gap-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100">
            <Sparkles className="w-6 h-6 text-indigo-500" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900">ИИ Наставник</h2>
            <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Онлайн • Gemini AI</p>
          </div>
        </div>
        <button
          onClick={handleClear}
          className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-rose-500 hover:border-rose-100 transition-all text-sm font-bold flex items-center gap-2"
        >
          <Trash2 className="w-4 h-4" /> Очистить чат
        </button>
      </div>

      <div className="flex-1 bento-card flex flex-col overflow-hidden">
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-8 scroll-smooth"
        >
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                msg.role === 'assistant'
                ? 'bg-indigo-600 border-indigo-700 text-white'
                : 'bg-slate-100 border-slate-200 text-slate-500'
              }`}>
                {msg.role === 'assistant' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
              </div>

              <div className={`max-w-[85%] p-5 rounded-3xl font-medium leading-relaxed shadow-sm overflow-hidden ${
                msg.role === 'assistant'
                ? 'bg-slate-50 text-slate-800 border border-slate-100'
                : 'bg-indigo-600 text-white'
              }`}>
                {msg.role === 'assistant' ? (
                   <div className="prose prose-slate prose-sm max-w-none">
                     <ReactMarkdown>{msg.content}</ReactMarkdown>
                   </div>
                ) : (
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-4 animate-pulse">
              <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 shrink-0" />
              <div className="w-24 h-12 bg-slate-100 rounded-3xl" />
            </div>
          )}
        </div>

        <div className="p-6 bg-white border-t border-slate-100">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative group">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Спроси что-нибудь, например: 'Как работают замыкания в JS?'"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none h-16 transition-all placeholder:text-slate-400 font-medium"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                 <button className="p-2 rounded-lg text-slate-300 hover:text-indigo-500 transition-all">
                    <Terminal className="w-4 h-4" />
                 </button>
              </div>
            </div>
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="p-5 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 shadow-lg shadow-indigo-100"
            >
              <Send className="w-6 h-6" />
            </button>
          </div>
          <div className="flex items-center justify-center gap-2 mt-4 text-[10px] text-slate-400 font-black uppercase tracking-widest">
            <Info className="w-3 h-3" /> ИИ может ошибаться. Проверяйте важную информацию.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Tutor;
