export type PriorityLevel = 'urgent' | 'high' | 'medium' | 'low';

export type TaskCategory = 
  | 'wellness' 
  | 'home' 
  | 'work' 
  | 'chores' 
  | 'personal' 
  | 'fitness' 
  | 'family' 
  | 'rest';

export type AlertChannel = 'email' | 'phone' | 'browser';

export interface TaskAlert {
  id: string;
  channel: AlertChannel;
  reminderMinutesBefore: number; // e.g. 0 (at time), 10, 30, 60
  recipientEmail?: string;
  recipientPhone?: string;
  status: 'scheduled' | 'sent' | 'dismissed';
  triggeredAt?: string;
}

export interface TaskAssignee {
  name: string;
  email: string;
  phone?: string;
  avatarColor: string;
  isSelf?: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: TaskCategory;
  estimatedMinutes: number;
  actualMinutesSpent: number;
  priority: PriorityLevel;
  completed: boolean;
  completedAt?: string;
  scheduledTime?: string; // 'HH:MM' format like '09:00'
  date: string; // 'YYYY-MM-DD'
  orderIndex: number;
  routineId?: string;
  assignee?: TaskAssignee;
  sharedWith?: string[]; // email addresses
  alerts: TaskAlert[];
  isTimerRunning?: boolean;
  timerStartedAt?: number; // timestamp
}

export type RoutineInterval = 'daily' | 'weekdays' | 'weekends' | 'weekly' | 'custom';

export interface Routine {
  id: string;
  title: string;
  description?: string;
  category: TaskCategory;
  defaultEstimatedMinutes: number;
  priority: PriorityLevel;
  recurringInterval: RoutineInterval;
  scheduledTime: string; // '08:00'
  customDays?: number[]; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  active: boolean;
  autoAdd: boolean;
  lastGeneratedDate?: string;
  alerts: TaskAlert[];
}

export interface ShareInvitation {
  id: string;
  taskId?: string;
  taskTitle?: string;
  scheduleDate: string;
  recipientEmail: string;
  recipientPhone?: string;
  recipientName?: string;
  message?: string;
  role: 'viewer' | 'assignee' | 'collaborator';
  inviteCode: string;
  status: 'pending' | 'accepted' | 'declined';
  sentAt: string;
}

export interface SentAlertNotification {
  id: string;
  taskId: string;
  taskTitle: string;
  channel: AlertChannel;
  recipient: string;
  scheduledTime: string;
  sentAt: string;
  message: string;
  status: 'delivered' | 'pending' | 'simulated';
}

export interface DailyGoalSettings {
  targetWorkHours: number; // e.g. 5
  targetHomeHours: number; // e.g. 2.5
  targetWellnessHours: number; // e.g. 2
  morningStartTime: string; // '07:30'
  eveningEndTime: string; // '22:00'
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  userEmail: string;
  userPhone: string;
  userName: string;
}
