export interface Task {
  id: string;
  name: string;
  deadline: string; // Stored in YYYY-MM-DD format (or kept as user entered if fuzzy)
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'Completed';
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
}

export interface ScheduleItem {
  time: string;
  activity: string;
  type: 'work' | 'break';
  duration: number; // in minutes
}

export interface AgentResponse {
  text: string;
  updatedTasks?: Task[];
}
