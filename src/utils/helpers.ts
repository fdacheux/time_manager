import { Task, Routine, TaskCategory, PriorityLevel, DailyGoalSettings, ShareInvitation } from '../types';

/**
 * ANSSI & OWASP Web Security Utility Functions
 */

/**
 * Sanitizes text to strictly neutralize CSV / Spreadsheet Formula Injection (CWE-1236).
 * Prepends risky leading characters (=, +, -, @, tab, CR) with a single quote '
 * and escapes double quotes.
 */
export function sanitizeForCsv(value: unknown): string {
  if (value === null || value === undefined) return '""';
  let str = String(value);
  // Strip control characters (ASCII 0-8, 11-12, 14-31)
  str = str.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
  const trimmed = str.trim();
  
  // Check if string starts with formula trigger characters
  if (/^[=+\-@\t\r]/.test(trimmed)) {
    return `"'${trimmed.replace(/"/g, '""')}"`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Sanitizes input strings by stripping null bytes/control chars and enforcing length bounds.
 */
export function sanitizeInput(value: string, maxLength: number = 250): string {
  if (!value) return '';
  return value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Validates email format according to standard RFC patterns.
 */
export function isValidEmail(email: string): boolean {
  if (!email || email.length > 254) return false;
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  return emailRegex.test(email.trim());
}

/**
 * Validates phone numbers (E.164 or common international formats).
 */
export function isValidPhone(phone: string): boolean {
  if (!phone) return true; // Optional
  const clean = phone.trim();
  if (clean.length > 30) return false;
  const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/;
  return phoneRegex.test(clean);
}

/**
 * Safe local storage reader with type/schema fallback and defense against corrupted data.
 */
export function safeLocalStorageGet<T>(key: string, fallback: T, validator?: (parsed: unknown) => boolean): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;
    const parsed = JSON.parse(item);
    if (validator && !validator(parsed)) {
      console.warn(`[Security] Data validation failed for localStorage key "${key}". Using safe fallback.`);
      return fallback;
    }
    return parsed as T;
  } catch (err) {
    console.error(`[Security] Error reading localStorage key "${key}":`, err);
    return fallback;
  }
}

/**
 * Safe local storage writer with quota protection and error handling.
 */
export function safeLocalStorageSet(key: string, value: unknown): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const serialized = JSON.stringify(value);
    localStorage.setItem(key, serialized);
    return true;
  } catch (err) {
    console.error(`[Security] Storage quota exceeded or write failed for key "${key}":`, err);
    return false;
  }
}

export const CATEGORY_INFO: Record<TaskCategory, { label: string; color: string; bg: string; darkBg: string; text: string; icon: string }> = {
  wellness: { label: 'Wellness & Health', color: '#10b981', bg: 'bg-emerald-100/90 text-[#161622] border-emerald-300/80 font-semibold', darkBg: 'dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-700', text: 'text-emerald-700 dark:text-emerald-400', icon: 'Heart' },
  home: { label: 'Home Organization', color: '#3b82f6', bg: 'bg-blue-100/90 text-[#161622] border-blue-300/80 font-semibold', darkBg: 'dark:bg-blue-950/80 dark:text-blue-200 dark:border-blue-700', text: 'text-blue-700 dark:text-blue-400', icon: 'Home' },
  work: { label: 'Work & Focus', color: '#6366f1', bg: 'bg-indigo-100/90 text-[#161622] border-indigo-300/80 font-semibold', darkBg: 'dark:bg-indigo-950/80 dark:text-indigo-200 dark:border-indigo-700', text: 'text-indigo-700 dark:text-indigo-400', icon: 'Briefcase' },
  chores: { label: 'Chores & Cleaning', color: '#f59e0b', bg: 'bg-amber-100/90 text-[#161622] border-amber-300/80 font-semibold', darkBg: 'dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-700', text: 'text-amber-700 dark:text-amber-400', icon: 'Sparkles' },
  personal: { label: 'Personal Growth', color: '#8b5cf6', bg: 'bg-purple-100/90 text-[#161622] border-purple-300/80 font-semibold', darkBg: 'dark:bg-purple-950/80 dark:text-purple-200 dark:border-purple-700', text: 'text-purple-700 dark:text-purple-400', icon: 'BookOpen' },
  fitness: { label: 'Fitness & Movement', color: '#ec4899', bg: 'bg-pink-100/90 text-[#161622] border-pink-300/80 font-semibold', darkBg: 'dark:bg-pink-950/80 dark:text-pink-200 dark:border-pink-700', text: 'text-pink-700 dark:text-pink-400', icon: 'Activity' },
  family: { label: 'Family & Social', color: '#06b6d4', bg: 'bg-cyan-100/90 text-[#161622] border-cyan-300/80 font-semibold', darkBg: 'dark:bg-cyan-950/80 dark:text-cyan-200 dark:border-cyan-700', text: 'text-cyan-700 dark:text-cyan-400', icon: 'Users' },
  rest: { label: 'Rest & Unwind', color: '#64748b', bg: 'bg-slate-200/90 text-[#161622] border-slate-300/80 font-semibold', darkBg: 'dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600', text: 'text-slate-800 dark:text-slate-200', icon: 'Moon' },
};

export const PRIORITY_INFO: Record<PriorityLevel, { label: string; color: string; badge: string; dot: string; weight: number }> = {
  urgent: { label: 'Urgent', color: '#ef4444', badge: 'bg-rose-100/90 text-[#161622] border-rose-300/80 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-700 font-semibold', dot: 'bg-rose-600', weight: 4 },
  high: { label: 'High', color: '#f97316', badge: 'bg-orange-100/90 text-[#161622] border-orange-300/80 dark:bg-orange-950/80 dark:text-orange-200 dark:border-orange-700 font-semibold', dot: 'bg-orange-600', weight: 3 },
  medium: { label: 'Medium', color: '#3b82f6', badge: 'bg-sky-100/90 text-[#161622] border-sky-300/80 dark:bg-sky-950/80 dark:text-sky-200 dark:border-sky-700 font-semibold', dot: 'bg-sky-600', weight: 2 },
  low: { label: 'Low', color: '#10b981', badge: 'bg-emerald-100/90 text-[#161622] border-emerald-300/80 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-700 font-semibold', dot: 'bg-emerald-600', weight: 1 },
};

export function formatMinutes(mins: number): string {
  if (!mins || mins <= 0) return '0m';
  const hours = Math.floor(mins / 60);
  const remaining = mins % 60;
  if (hours > 0 && remaining > 0) {
    return `${hours}h ${remaining}m`;
  }
  if (hours > 0) {
    return `${hours}h`;
  }
  return `${remaining}m`;
}

export function getTodayString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function playNotificationSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    // Play warm dual-tone chime
    const now = ctx.currentTime;
    
    // Tone 1
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, now); // D5
    osc1.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5
    gain1.gain.setValueAtTime(0.15, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.6);

    // Tone 2 harmonizer
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1174.66, now + 0.1); // D6
    gain2.gain.setValueAtTime(0.08, now + 0.1);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.1);
    osc2.stop(now + 0.7);
  } catch {
    // AudioContext blocked or not supported
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  return false;
}

export function sendBrowserNotification(title: string, body: string) {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: '/favicon.ico',
    });
  }
}

// Escape iCalendar special characters (RFC 5545)
function escapeIcsText(str: string): string {
  if (!str) return '';
  return str
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\n|\r/g, '\\n');
}

// Generate RFC 5545 iCalendar standard string (.ics)
export function generateIcsFileContent(tasks: Task[], dateStr: string): string {
  const cleanDate = dateStr.replace(/-/g, '');
  
  const events = tasks.map((task, idx) => {
    const timeParts = (task.scheduledTime || '09:00').split(':');
    const startHour = String(timeParts[0] || '09').padStart(2, '0');
    const startMin = String(timeParts[1] || '00').padStart(2, '0');
    
    // Calculate end time
    const durMins = task.estimatedMinutes || 30;
    const startDate = new Date(`${dateStr}T${startHour}:${startMin}:00`);
    const endDate = new Date(startDate.getTime() + durMins * 60000);
    
    const endHour = String(endDate.getHours()).padStart(2, '0');
    const endMin = String(endDate.getMinutes()).padStart(2, '0');

    const dtStart = `${cleanDate}T${startHour}${startMin}00`;
    const dtEnd = `${cleanDate}T${endHour}${endMin}00`;
    const uid = `task-${task.id}-${cleanDate}@daily-time-manager.local`;
    const summary = escapeIcsText(`${task.priority === 'urgent' ? '🔴 ' : ''}${task.title}`);
    const categoryLabel = CATEGORY_INFO[task.category]?.label || task.category;
    const rawDescription = `Daily Time Manager Task\nCategory: ${categoryLabel}\nPriority: ${task.priority.toUpperCase()}\nEstimated: ${task.estimatedMinutes} min\n${task.description || ''}`;
    const description = escapeIcsText(rawDescription);

    return [
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${cleanDate}T000000Z`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${description}`,
      `STATUS:${task.completed ? 'COMPLETED' : 'CONFIRMED'}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT15M',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(`Reminder: ${task.title}`)}`,
      'END:VALARM',
      'END:VEVENT'
    ].join('\r\n');
  });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Daily Time Manager//Tasks Schedule//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Daily Time Manager Schedule',
    ...events,
    'END:VCALENDAR'
  ].join('\r\n');
}

export function downloadCalendarIcs(tasks: Task[], dateStr: string) {
  const content = generateIcsFileContent(tasks, dateStr);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', `Daily_Time_Manager_${dateStr}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function getGoogleCalendarUrl(task: Task, dateStr: string): string {
  const timeParts = (task.scheduledTime || '09:00').split(':');
  const startHour = String(timeParts[0] || '09').padStart(2, '0');
  const startMin = String(timeParts[1] || '00').padStart(2, '0');
  
  const cleanDate = dateStr.replace(/-/g, '');
  const startDate = new Date(`${dateStr}T${startHour}:${startMin}:00`);
  const durMins = task.estimatedMinutes || 30;
  const endDate = new Date(startDate.getTime() + durMins * 60000);
  
  const endHour = String(endDate.getHours()).padStart(2, '0');
  const endMin = String(endDate.getMinutes()).padStart(2, '0');
  
  const dates = `${cleanDate}T${startHour}${startMin}00/${cleanDate}T${endHour}${endMin}00`;
  const text = encodeURIComponent(task.title);
  const details = encodeURIComponent(`Priority: ${task.priority.toUpperCase()}\nCategory: ${CATEGORY_INFO[task.category]?.label}\nEstimated: ${task.estimatedMinutes} mins\n${task.description || ''}`);
  
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${dates}&details=${details}&sf=true&output=xml`;
}

export const INITIAL_SETTINGS: DailyGoalSettings = {
  targetWorkHours: 4.5,
  targetHomeHours: 2.0,
  targetWellnessHours: 2.0,
  morningStartTime: '07:30',
  eveningEndTime: '22:00',
  notificationsEnabled: true,
  soundEnabled: true,
  userEmail: 'fanny.dacheux@gmail.com',
  userPhone: '+1 (555) 382-9012',
  userName: 'Fanny D.',
};

export const INITIAL_ROUTINES: Routine[] = [
  {
    id: 'routine-morning-kickstart',
    title: 'Morning Mindful Start & Hydration',
    description: '10 min stretching, full glass of lemon water, review today priorities',
    category: 'wellness',
    defaultEstimatedMinutes: 20,
    priority: 'high',
    recurringInterval: 'daily',
    scheduledTime: '07:45',
    active: true,
    autoAdd: true,
    alerts: [
      { id: 'al-m-1', channel: 'browser', reminderMinutesBefore: 0, status: 'scheduled' },
      { id: 'al-m-2', channel: 'phone', reminderMinutesBefore: 10, recipientPhone: '+1 (555) 382-9012', status: 'scheduled' }
    ]
  },
  {
    id: 'routine-kitchen-tidy',
    title: 'Kitchen Reset & Dishwasher Unload',
    description: 'Wipe countertops, run dishwasher or unload clean dishes for effortless cooking',
    category: 'chores',
    defaultEstimatedMinutes: 15,
    priority: 'medium',
    recurringInterval: 'daily',
    scheduledTime: '08:30',
    active: true,
    autoAdd: true,
    alerts: []
  },
  {
    id: 'routine-focused-work-block',
    title: 'High-Impact Deep Work Session',
    description: 'Clear key deliverables without notifications or distractions',
    category: 'work',
    defaultEstimatedMinutes: 90,
    priority: 'urgent',
    recurringInterval: 'weekdays',
    scheduledTime: '09:30',
    active: true,
    autoAdd: true,
    alerts: [
      { id: 'al-w-1', channel: 'email', reminderMinutesBefore: 15, recipientEmail: 'fanny.dacheux@gmail.com', status: 'scheduled' }
    ]
  },
  {
    id: 'routine-midday-walk',
    title: 'Midday Sunshine & Movement Walk',
    description: 'Step outside for 20 mins to refresh mental clarity and boost circadian rhythm',
    category: 'fitness',
    defaultEstimatedMinutes: 25,
    priority: 'medium',
    recurringInterval: 'daily',
    scheduledTime: '12:30',
    active: true,
    autoAdd: true,
    alerts: []
  },
  {
    id: 'routine-evening-winddown',
    title: 'Evening Digital Sunset & Reading',
    description: 'Dim lights, prepare tomorrow schedule, 20 minutes fiction reading',
    category: 'rest',
    defaultEstimatedMinutes: 30,
    priority: 'high',
    recurringInterval: 'daily',
    scheduledTime: '21:30',
    active: true,
    autoAdd: true,
    alerts: [
      { id: 'al-e-1', channel: 'browser', reminderMinutesBefore: 10, status: 'scheduled' }
    ]
  },
  {
    id: 'routine-weekend-plant-care',
    title: 'Indoor Plants Watering & Care',
    description: 'Check soil moisture, mist leaves, prune yellow leaves',
    category: 'home',
    defaultEstimatedMinutes: 20,
    priority: 'low',
    recurringInterval: 'weekends',
    scheduledTime: '10:00',
    active: true,
    autoAdd: false,
    alerts: []
  }
];

export function getInitialTasksForToday(todayStr: string): Task[] {
  return [
    {
      id: 'task-1',
      title: 'Morning Mindful Start & Hydration',
      description: 'Stretching, lemon water, and mental focus alignment',
      category: 'wellness',
      estimatedMinutes: 20,
      actualMinutesSpent: 20,
      priority: 'high',
      completed: true,
      completedAt: `${todayStr}T08:05:00Z`,
      scheduledTime: '07:45',
      date: todayStr,
      orderIndex: 0,
      routineId: 'routine-morning-kickstart',
      assignee: { name: 'Fanny D.', email: 'fanny.dacheux@gmail.com', avatarColor: '#10b981', isSelf: true },
      alerts: [
        { id: 'a-1', channel: 'browser', reminderMinutesBefore: 0, status: 'sent' }
      ]
    },
    {
      id: 'task-2',
      title: 'Kitchen Reset & Dishwasher Clean',
      description: 'Quick surface sweep and dishwasher unload for tidy workspace',
      category: 'chores',
      estimatedMinutes: 15,
      actualMinutesSpent: 18,
      priority: 'medium',
      completed: true,
      completedAt: `${todayStr}T08:48:00Z`,
      scheduledTime: '08:30',
      date: todayStr,
      orderIndex: 1,
      routineId: 'routine-kitchen-tidy',
      assignee: { name: 'Fanny D.', email: 'fanny.dacheux@gmail.com', avatarColor: '#10b981', isSelf: true },
      alerts: []
    },
    {
      id: 'task-3',
      title: 'Deep Work: Project Strategy & Deliverables',
      description: 'Finish project timeline, architecture review, and client update email',
      category: 'work',
      estimatedMinutes: 90,
      actualMinutesSpent: 65,
      priority: 'urgent',
      completed: false,
      scheduledTime: '09:30',
      date: todayStr,
      orderIndex: 2,
      routineId: 'routine-focused-work-block',
      assignee: { name: 'Fanny D.', email: 'fanny.dacheux@gmail.com', avatarColor: '#10b981', isSelf: true },
      alerts: [
        { id: 'a-3a', channel: 'email', reminderMinutesBefore: 15, recipientEmail: 'fanny.dacheux@gmail.com', status: 'scheduled' },
        { id: 'a-3b', channel: 'phone', reminderMinutesBefore: 5, recipientPhone: '+1 (555) 382-9012', status: 'scheduled' }
      ]
    },
    {
      id: 'task-4',
      title: 'Healthy Lunch Prep & Mindful Eating',
      description: 'Prep fresh quinoa bowl with greens and take 20 min screen-free break',
      category: 'wellness',
      estimatedMinutes: 35,
      actualMinutesSpent: 0,
      priority: 'medium',
      completed: false,
      scheduledTime: '12:00',
      date: todayStr,
      orderIndex: 3,
      assignee: { name: 'Fanny D.', email: 'fanny.dacheux@gmail.com', avatarColor: '#10b981', isSelf: true },
      alerts: []
    },
    {
      id: 'task-5',
      title: 'Midday Sunshine & Movement Walk',
      description: 'Step outside in the neighborhood park, listen to audiobook',
      category: 'fitness',
      estimatedMinutes: 25,
      actualMinutesSpent: 0,
      priority: 'medium',
      completed: false,
      scheduledTime: '12:45',
      date: todayStr,
      orderIndex: 4,
      routineId: 'routine-midday-walk',
      assignee: { name: 'Alex M.', email: 'alex.partner@gmail.com', avatarColor: '#3b82f6' },
      sharedWith: ['alex.partner@gmail.com'],
      alerts: [
        { id: 'a-5', channel: 'phone', reminderMinutesBefore: 10, recipientPhone: '+1 (555) 382-9012', status: 'scheduled' }
      ]
    },
    {
      id: 'task-6',
      title: 'Living Room Clutter Clear & Laundry Fold',
      description: 'Fold towels, put away shoes and organise coffee table magazines',
      category: 'home',
      estimatedMinutes: 30,
      actualMinutesSpent: 0,
      priority: 'low',
      completed: false,
      scheduledTime: '16:30',
      date: todayStr,
      orderIndex: 5,
      assignee: { name: 'Alex M.', email: 'alex.partner@gmail.com', avatarColor: '#3b82f6' },
      alerts: []
    },
    {
      id: 'task-7',
      title: 'Family Dinner & Connection Time',
      description: 'Cook together, share high/low of the day, quality conversation',
      category: 'family',
      estimatedMinutes: 60,
      actualMinutesSpent: 0,
      priority: 'high',
      completed: false,
      scheduledTime: '19:00',
      date: todayStr,
      orderIndex: 6,
      assignee: { name: 'Fanny D.', email: 'fanny.dacheux@gmail.com', avatarColor: '#10b981', isSelf: true },
      alerts: [
        { id: 'a-7', channel: 'browser', reminderMinutesBefore: 15, status: 'scheduled' }
      ]
    },
    {
      id: 'task-8',
      title: 'Evening Digital Sunset & Reading',
      description: 'Herbal chamomile tea, light dimming, reading 2 chapters',
      category: 'rest',
      estimatedMinutes: 30,
      actualMinutesSpent: 0,
      priority: 'high',
      completed: false,
      scheduledTime: '21:30',
      date: todayStr,
      orderIndex: 7,
      routineId: 'routine-evening-winddown',
      assignee: { name: 'Fanny D.', email: 'fanny.dacheux@gmail.com', avatarColor: '#10b981', isSelf: true },
      alerts: [
        { id: 'a-8', channel: 'browser', reminderMinutesBefore: 10, status: 'scheduled' }
      ]
    }
  ];
}
