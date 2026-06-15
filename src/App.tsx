import React, { useState, useEffect } from 'react';
import { Task, ChatMessage } from './types';
import TaskBoard from './components/TaskBoard';
import ReminderPanel from './components/ReminderPanel';
import SchedulePlanner from './components/SchedulePlanner';
import AgentChat from './components/AgentChat';
import { Sparkles, Calendar, CheckSquare, ListTodo, AlertTriangle, RefreshCw, Clock } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'personal_task_reminder_agent_tasks';
const LOCAL_STORAGE_CHAT_KEY = 'personal_task_reminder_agent_chats';
const TODAY_STANDARDIZED = '2026-06-15'; // Hardcoded exactly according to workspace metadata for 100% correct demo behaviour

const DEFAULT_TASKS: Task[] = [
  {
    id: 'task_standup',
    name: 'Team Standup Meeting & Status Prep',
    deadline: '2026-06-14', // Yesterday
    priority: 'High',
    status: 'Pending'
  },
  {
    id: 'task_complete_ai',
    name: 'Complete AI Project Implementation',
    deadline: '2026-06-15', // Today
    priority: 'High',
    status: 'Pending'
  },
  {
    id: 'task_presentation',
    name: 'Prepare Presentation Slides',
    deadline: '2026-06-16', // Tomorrow (within 3 days)
    priority: 'Medium',
    status: 'Pending'
  },
  {
    id: 'task_buy_groceries',
    name: 'Buy weekly grocery supplies',
    deadline: '2026-06-20', // In 5 days
    priority: 'Low',
    status: 'Pending'
  }
];

const DEFAULT_CHATS: ChatMessage[] = [
  {
    id: 'welcome_msg_1',
    sender: 'agent',
    text: `Hello! I am your Personal Task Reminder Agent. 📅

I can assist you with your tasks, suggest structural schedules, and flag overdue issues!

Try commands like:
• "Add task 'Complete AI Project' due June 20, High Priority."
• "Remind me about critical tasks."
• "Suggest a daily schedule."`,
    timestamp: '03:21 AM'
  }
];

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [activeTab, setActiveTab] = useState<'tasks' | 'reminders' | 'schedule'>('tasks');
  const [isAgentLoading, setIsAgentLoading] = useState(false);

  // Initialize and load from local storage
  useEffect(() => {
    const savedTasks = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedTasks) {
      try {
        setTasks(JSON.parse(savedTasks));
      } catch (e) {
        setTasks(DEFAULT_TASKS);
      }
    } else {
      setTasks(DEFAULT_TASKS);
    }

    const savedChats = localStorage.getItem(LOCAL_STORAGE_CHAT_KEY);
    if (savedChats) {
      try {
        setChatMessages(JSON.parse(savedChats));
      } catch (e) {
        setChatMessages(DEFAULT_CHATS);
      }
    } else {
      setChatMessages(DEFAULT_CHATS);
    }
  }, []);

  // Save tasks and chats to localStorage whenever they change
  const saveTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newTasks));
  };

  const saveChats = (newMessages: ChatMessage[]) => {
    setChatMessages(newMessages);
    localStorage.setItem(LOCAL_STORAGE_CHAT_KEY, JSON.stringify(newMessages));
  };

  const handleAddTask = (taskInput: Omit<Task, 'id'>) => {
    const newTask: Task = {
      ...taskInput,
      id: `task_client_${Date.now()}`
    };
    saveTasks([newTask, ...tasks]);
  };

  const handleToggleComplete = (id: string) => {
    const updated = tasks.map(t => 
      t.id === id ? { ...t, status: t.status === 'Completed' ? 'Pending' : 'Completed' as const } : t
    );
    saveTasks(updated);
  };

  const handleDeleteTask = (id: string) => {
    const filtered = tasks.filter(t => t.id !== id);
    saveTasks(filtered);
  };

  // Sync / talk to the Express backend + Gemini agent
  const handleSendToAgent = async (text: string) => {
    const timestampStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `msg_user_${Date.now()}`,
      sender: 'user',
      text,
      timestamp: timestampStr
    };

    const newMessages = [...chatMessages, userMsg];
    saveChats(newMessages);
    setIsAgentLoading(true);

    try {
      // Map history for API payload
      const historyPayload = chatMessages
        .filter(m => m.id !== 'welcome_msg_1') // skip instruction block if space-saving needed
        .map(m => ({
          role: m.sender === 'user' ? 'user' as const : 'model' as const,
          text: m.text
        }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: text,
          history: historyPayload,
          currentTasks: tasks,
          clientToday: TODAY_STANDARDIZED
        })
      });

      if (!res.ok) {
        throw new Error('API server returned an error');
      }

      const data = await res.json();
      
      const agentMsg: ChatMessage = {
        id: `msg_agent_${Date.now()}`,
        sender: 'agent',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      saveChats([...newMessages, agentMsg]);
      
      if (data.updatedTasks) {
        saveTasks(data.updatedTasks);
      }
    } catch (error) {
      console.error('Error posting to agent endpoint:', error);
      const errorMsg: ChatMessage = {
        id: `msg_err_${Date.now()}`,
        sender: 'agent',
        text: 'I ran into an issue communicating with the server. Please ensure the backend is active, or continue managing tasks directly using the dashboard panels on the right!',
        timestamp: timestampStr
      };
      saveChats([...newMessages, errorMsg]);
    } finally {
      setIsAgentLoading(false);
    }
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset your task board and chat to initial defaults?')) {
      saveTasks(DEFAULT_TASKS);
      saveChats(DEFAULT_CHATS);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased font-sans flex flex-col" id="app-root">
      {/* Decoupled Nav/Header design bar */}
      <header className="bg-white border-b border-slate-150 px-6 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-slate-900 text-white rounded-xl shadow-xs">
              <CheckSquare className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-slate-900">Personal Task Reminder Agent</h1>
              <p className="text-xs text-slate-500 font-mono">Precision Full-Stack Cognitive Planner</p>
            </div>
          </div>
        </div>

        {/* Status context bar representing active parameters */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100/80 border border-slate-200/60 rounded-xl text-xs text-slate-600 font-mono">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span>Today: {TODAY_STANDARDIZED}</span>
          </div>
          <button
            onClick={handleReset}
            className="text-xs px-3 py-1.5 text-slate-500 border border-slate-200 rounded-xl hover:bg-slate-50/50 hover:text-slate-800 transition-all font-medium flex items-center gap-1.5 cursor-pointer"
            title="Reset storage to default demonstration data"
          >
            <RefreshCw className="w-3 h-3" />
            Reset Data
          </button>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
        {/* Left Interactive Agent Chat Center */}
        <section className="lg:col-span-5 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 font-mono">Cognitive Interface</h2>
            <span className="text-[10px] text-slate-500 font-mono">Channel: Gemini 3.5 Flash</span>
          </div>
          <AgentChat
            messages={chatMessages}
            onSendMessage={handleSendToAgent}
            isLoading={isAgentLoading}
          />
        </section>

        {/* Right Dashboard Task & Planning Board Center */}
        <section className="lg:col-span-7 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 font-mono">Control Dashboard</h2>
            <div className="flex border border-slate-200 rounded-lg p-0.5 bg-slate-100">
              <button
                onClick={() => setActiveTab('tasks')}
                className={`text-[11px] px-3 py-1 rounded-md font-semibold tracking-wide transition-all ${
                  activeTab === 'tasks' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tasks Board
              </button>
              <button
                onClick={() => setActiveTab('reminders')}
                className="relative text-[11px] px-3 py-1 rounded-md font-semibold tracking-wide transition-all flex items-center gap-1"
              >
                <div className={`text-[11px] font-semibold ${activeTab === 'reminders' ? 'text-slate-900 font-bold' : 'text-slate-600'}`} onClick={() => setActiveTab('reminders')}>
                  Alert Reminders
                </div>
                {tasks.filter(t => t.status === 'Pending' && t.deadline < TODAY_STANDARDIZED).length > 0 && (
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 absolute top-0.5 right-0.5"></span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('schedule')}
                className={`text-[11px] px-3 py-1 rounded-md font-semibold tracking-wide transition-all ${
                  activeTab === 'schedule' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Day Planner
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-150 p-5 rounded-2xl min-h-[500px] shadow-xs">
            {activeTab === 'tasks' && (
              <TaskBoard
                tasks={tasks}
                onAddTask={handleAddTask}
                onToggleComplete={handleToggleComplete}
                onDeleteTask={handleDeleteTask}
                todayStr={TODAY_STANDARDIZED}
              />
            )}

            {activeTab === 'reminders' && (
              <ReminderPanel
                tasks={tasks}
                todayStr={TODAY_STANDARDIZED}
              />
            )}

            {activeTab === 'schedule' && (
              <SchedulePlanner
                tasks={tasks}
                onSuggestScheduleFromChat={() => {
                  handleSendToAgent('Suggest a daily schedule based on urgency.');
                  const chatLayout = document.getElementById('agent-chat-container');
                  chatLayout?.scrollIntoView({ behavior: 'smooth' });
                }}
              />
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
