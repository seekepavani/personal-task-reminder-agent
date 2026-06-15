import React, { useState } from 'react';
import { Task } from '../types';
import { Plus, Trash2, CheckCircle2, Circle, AlertTriangle, Calendar, Search, Filter } from 'lucide-react';

interface TaskBoardProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, 'id'>) => void;
  onToggleComplete: (id: string) => void;
  onDeleteTask: (id: string) => void;
  todayStr: string;
}

export default function TaskBoard({
  tasks,
  onAddTask,
  onToggleComplete,
  onDeleteTask,
  todayStr,
}: TaskBoardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');

  // Direct manual add state
  const [newName, setNewName] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newDeadline) return;
    onAddTask({
      name: newName,
      deadline: newDeadline,
      priority: newPriority,
      status: 'Pending',
    });
    setNewName('');
    setNewDeadline('');
  };

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'High': return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Medium': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Low': return 'bg-sky-50 text-sky-700 border-sky-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const isOverdue = (deadlineStr: string, status: string) => {
    if (status === 'Completed') return false;
    return deadlineStr < todayStr;
  };

  const isDueToday = (deadlineStr: string) => {
    return deadlineStr === todayStr;
  };

  // Sorting: Pending first, then by priority (High -> Medium -> Low), then by deadline
  const priorityWeight = { High: 3, Medium: 2, Low: 1 };
  
  const filteredAndSortedTasks = [...tasks]
    .filter(t => {
      const matchSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchPriority = filterPriority === 'All' || t.priority === filterPriority;
      const matchStatus = filterStatus === 'All' || t.status === filterStatus;
      return matchSearch && matchPriority && matchStatus;
    })
    .sort((a, b) => {
      // Completed last
      if (a.status !== b.status) {
        return a.status === 'Pending' ? -1 : 1;
      }
      // Deadlines
      if (a.deadline !== b.deadline) {
        return a.deadline.localeCompare(b.deadline);
      }
      // Priorities
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    });

  return (
    <div className="space-y-6" id="task-board-container">
      {/* Quick Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl text-center">
          <div className="text-2xl font-bold font-mono text-slate-800">
            {tasks.filter(t => t.status === 'Pending').length}
          </div>
          <div className="text-xs text-slate-500 font-medium">Pending</div>
        </div>
        <div className="bg-rose-50 border border-rose-100 p-3 rounded-xl text-center">
          <div className="text-2xl font-bold font-mono text-rose-700">
            {tasks.filter(t => isOverdue(t.deadline, t.status)).length}
          </div>
          <div className="text-xs text-rose-500 font-medium font-sans">Overdue</div>
        </div>
        <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl text-center">
          <div className="text-2xl font-bold font-mono text-emerald-700">
            {tasks.filter(t => t.status === 'Completed').length}
          </div>
          <div className="text-xs text-slate-500 font-medium">Completed</div>
        </div>
      </div>

      {/* Manual Task Injection Form */}
      <form onSubmit={handleSubmit} className="bg-white p-4 border border-slate-150 rounded-2xl shadow-xs space-y-3">
        <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
          <Plus className="w-4 h-4 text-slate-500" />
          Quick-Add Task (Client)
        </h3>
        <div className="space-y-2">
          <input
            type="text"
            required
            placeholder="What needs to be done?"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-full text-sm px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-slate-400 placeholder:text-slate-400 text-slate-800"
          />
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">Deadline</label>
              <input
                type="date"
                required
                value={newDeadline}
                onChange={(e) => setNewDeadline(e.target.value)}
                className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded-lg focus:outline-hidden text-slate-700"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">Priority</label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as any)}
                className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded-lg bg-white text-slate-700"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
        </div>
        <button
          type="submit"
          className="w-full text-xs py-2 bg-slate-900 border border-slate-900 text-white rounded-lg hover:bg-slate-800 transition-all font-medium"
        >
          Add Task
        </button>
      </form>

      {/* Filter and Search controls */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-slate-400 text-slate-800"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="text-[11px] px-2.5 py-1.5 border border-slate-250 bg-white rounded-lg text-slate-600 focus:outline-hidden flex-1"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Only</option>
            <option value="Medium">Medium Only</option>
            <option value="Low">Low Only</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-[11px] px-2.5 py-1.5 border border-slate-250 bg-white rounded-lg text-slate-600 focus:outline-hidden flex-1"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending Only</option>
            <option value="Completed">Completed Only</option>
          </select>
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-2 overflow-y-auto max-h-[350px] pr-1">
        {filteredAndSortedTasks.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
            No matching tasks found.
          </div>
        ) : (
          filteredAndSortedTasks.map(task => {
            const overdue = isOverdue(task.deadline, task.status);
            const dueToday = isDueToday(task.deadline);
            return (
              <div
                key={task.id}
                className={`group flex items-center justify-between p-3 border rounded-xl transition-all ${
                  task.status === 'Completed'
                    ? 'bg-slate-50 border-slate-150 opacity-65'
                    : overdue
                    ? 'bg-rose-50/50 border-rose-200 hover:bg-rose-50'
                    : dueToday
                    ? 'bg-amber-50/40 border-amber-200 hover:bg-amber-50/70'
                    : 'bg-white border-slate-150 hover:bg-slate-50/50'
                }`}
              >
                <div className="flex items-start gap-2.5 flex-1 min-w-0">
                  <button
                    onClick={() => onToggleComplete(task.id)}
                    className="mt-0.5 text-slate-400 hover:text-slate-600 focus:outline-hidden"
                  >
                    {task.status === 'Completed' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-semibold leading-relaxed ${
                      task.status === 'Completed' ? 'line-through text-slate-400' : 'text-slate-800'
                    }`}>
                      {task.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 border rounded-sm font-mono uppercase tracking-wide ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                      <span className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {task.deadline}
                      </span>
                      {overdue && (
                        <span className="flex items-center gap-0.5 text-[9px] text-rose-600 font-bold uppercase tracking-wider animate-pulse">
                          <AlertTriangle className="w-3 h-3" />
                          Overdue
                        </span>
                      )}
                      {dueToday && task.status === 'Pending' && (
                        <span className="text-[9px] text-amber-600 font-bold uppercase tracking-wider">
                          Due Today
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onDeleteTask(task.id)}
                  className="pl-2 pr-1 opacity-0 group-hover:opacity-100 text-rose-500 hover:text-rose-700 transition-all focus:outline-hidden"
                  title="Delete Task"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
