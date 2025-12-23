
export type Urgency = 'high' | 'medium' | 'low';
export type ReminderMethod = 'alert' | 'notification';
export type EnergyLevel = 'recharge' | 'neutral' | 'drain';

export interface Reminder {
  enabled: boolean;
  time: string; // HH:mm format
  method: ReminderMethod;
}

export interface SubPoint {
  text: string;
  completed: boolean;
}

export interface Task {
  id: string;
  category: string;
  title: string;
  description: string;
  completed: boolean;
  isWeekly?: boolean;
  subPoints?: SubPoint[];
  urgency?: Urgency;
  reminder?: Reminder;
  energy?: EnergyLevel; // New field for v2.0
}

export type SectionType = 'daily' | 'weekly' | 'health' | 'happiness' | 'pain';
export type ThemeColor = 'rose' | 'sky' | 'emerald' | 'violet' | 'amber';

export interface AppState {
  dailyTasks: Task[];
  weeklyTasks: Task[];
  healthTasks: Task[];
  happinessTasks: Task[];
  painTasks: Task[];
  notes: string;
  happinessNotes: string;
  painNotes: string;
  lastVisit: string;
  theme: ThemeColor;
}
