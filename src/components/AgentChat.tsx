import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { Send, Sparkles, MessageSquare, ListTodo, Calendar, AlertTriangle } from 'lucide-react';

interface AgentChatProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
}

export default function AgentChat({ messages, onSendMessage, isLoading }: AgentChatProps) {
  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleSuggest = (text: string) => {
    if (isLoading) return;
    onSendMessage(text);
  };

  const suggestions = [
    { label: 'Suggest Schedule', text: 'Suggest a daily schedule based on urgency.' },
    { label: 'Add Task (June 20)', text: 'Add task "Complete AI Project" due June 20, High Priority.' },
    { label: 'Show Reminders', text: 'Remind me about overdue, today, and upcoming tasks.' },
    { label: 'Show Pending', text: 'Show all pending tasks sorted by deadline.' },
  ];

  return (
    <div className="flex flex-col h-[550px] bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-xs" id="agent-chat-container">
      {/* Chat header */}
      <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
          <div>
            <h3 className="text-xs font-bold tracking-tight">Task Reminder Agent</h3>
            <p className="text-[10px] text-slate-400 font-mono">Cognitive parsing active</p>
          </div>
        </div>
        <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
      </div>

      {/* Message history */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
            <div className="p-3 bg-slate-100 rounded-2xl text-slate-400">
              <MessageSquare className="w-6 h-6 text-slate-500" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-slate-800">Start Planning Your Tasks</h4>
              <p className="text-[11px] text-slate-500 leading-normal max-w-[240px]">
                Ask me to add tasks, show upcoming alerts, suggest formatted timelines, or check your priority schedules!
              </p>
            </div>
          </div>
        ) : (
          messages.map((m) => {
            const isUser = m.sender === 'user';
            return (
              <div
                key={m.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed border transition-all ${
                    isUser
                      ? 'bg-slate-900 border-slate-950 text-white rounded-br-xs'
                      : 'bg-white border-slate-150 text-slate-800 rounded-bl-xs shadow-xs'
                  }`}
                >
                  <div className="whitespace-pre-wrap font-sans">
                    {/* Format output nicely */}
                    {m.text}
                  </div>
                  <div
                    className={`text-[9px] mt-1.5 font-mono text-right ${
                      isUser ? 'text-slate-400' : 'text-slate-400'
                    }`}
                  >
                    {m.timestamp}
                  </div>
                </div>
              </div>
            );
          })
        )}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-150 text-slate-800 rounded-2xl rounded-bl-xs p-3.5 shadow-xs flex items-center gap-2">
              <div className="flex space-x-1">
                <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="text-[11px] text-slate-500 font-mono">Agent thinking...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggestion Prompts */}
      {messages.length < 6 && (
        <div className="px-3 py-2 bg-slate-50 border-t border-slate-100 flex gap-1.5 overflow-x-auto scrollbar-none whitespace-nowrap">
          {suggestions.map((s, idx) => (
            <button
              key={idx}
              onClick={() => handleSuggest(s.text)}
              disabled={isLoading}
              className="text-[10px] bg-white border border-slate-200 px-2.5 py-1 rounded-full text-slate-600 hover:border-slate-400 disabled:opacity-50 transition-all font-medium inline-block shrink-0 cursor-pointer"
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      {/* Text Form */}
      <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-slate-150 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isLoading}
          placeholder="Ask Task Agent..."
          className="flex-1 px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-slate-400 placeholder:text-slate-400 min-w-0 text-slate-800 bg-white"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="p-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all disabled:opacity-40 shrink-0 flex items-center justify-center cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
