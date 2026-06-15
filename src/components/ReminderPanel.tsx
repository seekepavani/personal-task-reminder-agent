import React from 'react';
import { Task } from '../types';
import { AlertCircle, CalendarRange, Clock, Sparkles } from 'lucide-react';

interface ReminderPanelProps {
  tasks: Task[];
  todayStr: string;
}

export default function ReminderPanel({ tasks, todayStr }: ReminderPanelProps) {
  const getTasksByCategory = () => {
    const today = new Date(todayStr);
    
    const overdue: Task[] = [];
    const dueToday: Task[] = [];
    const next3Days: Task[] = [];

    tasks.forEach(task => {
      if (task.status === 'Completed') return;
      
      const taskDate = new Date(task.deadline);
      const diffTime = taskDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (task.deadline < todayStr) {
        overdue.push(task);
      } else if (task.deadline === todayStr) {
        dueToday.push(task);
      } else if (diffDays >= 1 && diffDays <= 3) {
        next3Days.push(task);
      }
    });

    return { overdue, dueToday, next3Days };
  };

  const { overdue, dueToday, next3Days } = getTasksByCategory();

  const getPriorityBadge = (p: string) => {
    switch (p) {
      case 'High': return 'text-rose-700 bg-rose-100 border-rose-200';
      case 'Medium': return 'text-amber-700 bg-amber-100 border-amber-200';
      default: return 'text-sky-700 bg-sky-100 border-sky-200';
    }
  };

  return (
    <div className="space-y-6" id="reminder-panel">
      {/* Dynamic Summary Notification Banner */}
      <div className="p-4 bg-slate-900 text-white rounded-2xl flex items-center gap-3 shadow-md">
        <div className="p-2.5 bg-slate-800 rounded-lg">
          <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
        </div>
        <div>
          <h4 className="text-xs font-semibold tracking-wide uppercase text-slate-400 font-mono">Agent Alert Center</h4>
          <p className="text-[12px] text-slate-200 leading-normal">
            {overdue.length > 0
              ? `You have ${overdue.length} overdue task(s) requiring immediate action!`
              : dueToday.length > 0
              ? `Stay focused! You have ${dueToday.length} task(s) due today.`
              : `Awesome! You have no overdue tasks. Keep up the high standard.`}
          </p>
        </div>
      </div>

      {/* 1. Overdue Section */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-rose-600 font-semibold font-sans text-xs uppercase tracking-wider">
          <AlertCircle className="w-4 h-4 text-rose-600 animate-bounce" />
          <span>Overdue Tasks ({overdue.length})</span>
        </div>
        
        {overdue.length === 0 ? (
          <div className="text-center py-4 bg-slate-50 border border-slate-100 rounded-xl text-slate-500 text-[11px]">
            No overdue tasks. Brilliant work!
          </div>
        ) : (
          <div className="space-y-2">
            {overdue.map(t => (
              <div key={t.id} className="p-3 bg-red-50 border border-red-205 rounded-xl flex justify-between items-start">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-red-950 font-sans">{t.name}</h4>
                  <p className="text-[10px] text-red-700 font-mono">Was due on {t.deadline}</p>
                </div>
                <span className={`text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 border rounded-sm font-mono ${getPriorityBadge(t.priority)}`}>
                  {t.priority}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Due Today Section */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-amber-600 font-semibold font-sans text-xs uppercase tracking-wider">
          <Clock className="w-4 h-4 text-amber-600" />
          <span>Due Today ({dueToday.length})</span>
        </div>
        
        {dueToday.length === 0 ? (
          <div className="text-center py-4 bg-slate-50 border border-slate-100 rounded-xl text-slate-500 text-[11px]">
            Zero tasks due today. Peace of mind!
          </div>
        ) : (
          <div className="space-y-2">
            {dueToday.map(t => (
              <div key={t.id} className="p-3 bg-amber-50/50 border border-amber-200 rounded-xl flex justify-between items-start">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-800 font-sans">{t.name}</h4>
                  <p className="text-[10px] text-amber-800 font-mono">Due today ({t.deadline})</p>
                </div>
                <span className={`text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 border rounded-sm font-mono ${getPriorityBadge(t.priority)}`}>
                  {t.priority}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Next 3 Days Section */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sky-600 font-semibold font-sans text-xs uppercase tracking-wider">
          <CalendarRange className="w-4 h-4 text-sky-600" />
          <span>Due in Next 3 Days ({next3Days.length})</span>
        </div>
        
        {next3Days.length === 0 ? (
          <div className="text-center py-4 bg-slate-50 border border-slate-100 rounded-xl text-slate-500 text-[11px]">
            Nothing due in the next 3 days. Calm horizon.
          </div>
        ) : (
          <div className="space-y-2">
            {next3Days.map(t => {
              const daysLeft = Math.ceil((new Date(t.deadline).getTime() - new Date(todayStr).getTime()) / (1000 * 60 * 60 * 24));
              return (
                <div key={t.id} className="p-3 bg-sky-50/30 border border-sky-150 rounded-xl flex justify-between items-start">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-850 font-sans">{t.name}</h4>
                    <p className="text-[10px] text-slate-500 font-mono">
                      Due on {t.deadline} ({daysLeft === 1 ? 'tomorrow' : `in ${daysLeft} days`})
                    </p>
                  </div>
                  <span className={`text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 border rounded-sm font-mono ${getPriorityBadge(t.priority)}`}>
                    {t.priority}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
