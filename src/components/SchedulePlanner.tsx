import React, { useState, useEffect } from 'react';
import { Task, ScheduleItem } from '../types';
import { Sparkles, Play, Check, Coffee, Brain } from 'lucide-react';

interface SchedulePlannerProps {
  tasks: Task[];
  onSuggestScheduleFromChat: () => void;
}

export default function SchedulePlanner({ tasks, onSuggestScheduleFromChat }: SchedulePlannerProps) {
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [isGenerated, setIsGenerated] = useState(false);

  const pendingTasks = tasks.filter(t => t.status === 'Pending');

  // Client-side schedule generator based on urgency, sorting, priority, sub-steps and breaks
  const generateLocalSchedule = () => {
    const sortedTasks = [...pendingTasks].sort((a, b) => {
      // High first, then Medium, then Low
      const priorityWeights = { High: 3, Medium: 2, Low: 1 };
      return priorityWeights[b.priority] - priorityWeights[a.priority];
    });

    const items: ScheduleItem[] = [];
    let currentHour = 9; // starts at 9:00 AM
    let currentMinute = 0;

    const addTime = (minutes: number) => {
      const startStr = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`;
      currentMinute += minutes;
      if (currentMinute >= 60) {
        currentHour += Math.floor(currentMinute / 60);
        currentMinute = currentMinute % 60;
      }
      const endStr = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`;
      return `${startStr} - ${endStr}`;
    };

    let totalWorkDuration = 0;

    sortedTasks.forEach((task, index) => {
      // Break large or medium/high-priority tasks into smaller steps
      const isLarge = task.priority === 'High';
      const steps = isLarge 
        ? [`Step 1: Prep & Planning for: "${task.name}"`, `Step 2: Deep Core Execution for: "${task.name}"`]
        : [`Focus Session: "${task.name}"`];

      steps.forEach((stepText, stepIdx) => {
        // If we accumulated 60-90 minutes of work, inject a short break BEFORE this next work session
        if (totalWorkDuration >= 90) {
          const breakTimeStr = addTime(15);
          items.push({
            time: breakTimeStr,
            activity: 'Short restorative break (stretch, hydrate, walk)',
            type: 'break',
            duration: 15
          });
          totalWorkDuration = 0; // reset
        }

        const duration = isLarge ? 45 : 60; // 45 min per step for High tasks, 60 min for normal
        const timeStr = addTime(duration);
        items.push({
          time: timeStr,
          activity: stepText,
          type: 'work',
          duration: duration
        });

        totalWorkDuration += duration;
      });
    });

    // Final cool-down break
    if (items.length > 0) {
      const closingTimeStr = addTime(15);
      items.push({
        time: closingTimeStr,
        activity: 'Restorative evening wrap-up & review',
        type: 'break',
        duration: 15
      });
    }

    setSchedule(items);
    setIsGenerated(true);
  };

  return (
    <div className="space-y-4" id="schedule-planner-view">
      <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl space-y-3">
        <div className="flex items-start gap-2.5">
          <Sparkles className="w-5 h-5 text-indigo-500 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-slate-800">Dynamic Daily Schedule</h4>
            <p className="text-[11px] text-slate-500 leading-normal">
              Organize your day optimally under our scientific schedule formula: High priority tasks first, large tasks divided into chunks, with 10-15 minute mental breaks every 60-90 minutes of focus.
            </p>
          </div>
        </div>

        <div className="flex gap-2 pt-1">
          <button
            onClick={generateLocalSchedule}
            className="flex-1 text-xs py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-all font-medium flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Auto-Generate Schedule
          </button>
          
          <button
            onClick={onSuggestScheduleFromChat}
            className="text-xs py-2 px-3 border border-slate-200 bg-white text-slate-700 rounded-lg hover:bg-slate-50 transition-all font-medium cursor-pointer"
            title="Ask Chat Agent for detailed guidance"
          >
            Ask Agent
          </button>
        </div>
      </div>

      {pendingTasks.length === 0 ? (
        <div className="text-center py-8 text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
          Create some pending tasks in the Task Board first!
        </div>
      ) : isGenerated && schedule.length > 0 ? (
        <div className="space-y-3.5">
          <div className="flex justify-between items-center px-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Today's Timeline</span>
            <span className="text-[10px] text-slate-500 font-mono">Total blocks: {schedule.length}</span>
          </div>

          <div className="relative pl-5 border-l border-slate-200 space-y-4">
            {schedule.map((item, idx) => (
              <div key={idx} className="relative group">
                {/* Timeline node */}
                <span className={`absolute -left-[27px] top-1 flex h-4 w-4 items-center justify-center rounded-full border bg-white ${
                  item.type === 'break' ? 'border-amber-300 text-amber-500' : 'border-indigo-400 text-indigo-500'
                }`}>
                  {item.type === 'break' ? (
                    <Coffee className="w-2.5 h-2.5" />
                  ) : (
                    <Brain className="w-2.5 h-2.5" />
                  )}
                </span>

                <div className={`p-3 rounded-xl border transition-all ${
                  item.type === 'break' 
                    ? 'bg-amber-50/30 border-amber-100 hover:bg-amber-50/60'
                    : 'bg-white border-slate-150 hover:bg-slate-50/40'
                }`}>
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[10px] font-bold font-mono text-slate-400 tracking-tight">{item.time}</span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-xs font-mono uppercase tracking-wide font-bold ${
                      item.type === 'break' ? 'bg-amber-100/70 text-amber-900' : 'bg-indigo-50 text-indigo-800'
                    }`}>
                      {item.duration}m {item.type}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 mt-1">{item.activity}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-xs text-slate-400 border border-slate-100 rounded-xl bg-slate-50/50">
          Click "Auto-Generate Schedule" above to map out a systematic workday.
        </div>
      )}
    </div>
  );
}
