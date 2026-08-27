import React, { useState, useEffect, useCallback } from 'react';
import { 
  Task, 
  Routine, 
  DailyGoalSettings, 
  SentAlertNotification, 
  ShareInvitation, 
  TaskCategory 
} from './types';
import { 
  getTodayString, 
  INITIAL_SETTINGS, 
  INITIAL_ROUTINES, 
  getInitialTasksForToday, 
  playNotificationSound, 
  sendBrowserNotification 
} from './utils/helpers';
import { Header } from './components/Header';
import { TaskPlanner } from './components/TaskPlanner';
import { RoutinesManager } from './components/RoutinesManager';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { AlertsManager } from './components/AlertsManager';
import { TaskModal } from './components/TaskModal';
import { CalendarSyncModal } from './components/CalendarSyncModal';
import { ShareModal } from './components/ShareModal';

export default function App() {
  const [currentDate, setCurrentDate] = useState<string>(getTodayString());
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('dtm_dark_mode');
      if (savedTheme !== null) return savedTheme === 'true';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  const [activeTab, setActiveTab] = useState<'planner' | 'routines' | 'analytics' | 'alerts' | 'share'>('planner');

  // Stored Data State
  const [tasksByDate, setTasksByDate] = useState<Record<string, Task[]>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dtm_tasks_v1');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // fallback
        }
      }
    }
    const today = getTodayString();
    return {
      [today]: getInitialTasksForToday(today),
    };
  });

  const [routines, setRoutines] = useState<Routine[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dtm_routines_v1');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {}
      }
    }
    return INITIAL_ROUTINES;
  });

  const [settings, setSettings] = useState<DailyGoalSettings>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dtm_settings_v1');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {}
      }
    }
    return INITIAL_SETTINGS;
  });

  const [sentAlertLogs, setSentAlertLogs] = useState<SentAlertNotification[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dtm_alert_logs_v1');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {}
      }
    }
    return [
      {
        id: 'log-seed-1',
        taskId: 'task-1',
        taskTitle: 'Morning Mindful Start & Hydration',
        channel: 'browser',
        recipient: 'Local Device',
        scheduledTime: '07:45',
        sentAt: new Date(Date.now() - 3600000).toISOString(),
        message: 'Reminder: Morning Mindful Start & Hydration is starting now.',
        status: 'delivered'
      }
    ];
  });

  const [invitations, setInvitations] = useState<ShareInvitation[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dtm_invitations_v1');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {}
      }
    }
    return [
      {
        id: 'inv-seed-1',
        taskTitle: 'Living Room Clutter Clear & Laundry Fold',
        scheduleDate: getTodayString(),
        recipientEmail: 'alex.partner@gmail.com',
        recipientName: 'Alex M.',
        role: 'assignee',
        inviteCode: 'DTM-948A',
        status: 'pending',
        sentAt: new Date(Date.now() - 7200000).toISOString()
      }
    ];
  });

  // Modal States
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [defaultNewCategory, setDefaultNewCategory] = useState<TaskCategory>('home');
  const [isCalendarSyncOpen, setIsCalendarSyncOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [taskToShare, setTaskToShare] = useState<Task | null>(null);
  const [copiedInviteId, setCopiedInviteId] = useState<string | null>(null);

  // Sync Dark Mode to HTML document
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('dtm_dark_mode', String(isDarkMode));
  }, [isDarkMode]);

  // Persist storage
  useEffect(() => {
    localStorage.setItem('dtm_tasks_v1', JSON.stringify(tasksByDate));
  }, [tasksByDate]);

  useEffect(() => {
    localStorage.setItem('dtm_routines_v1', JSON.stringify(routines));
  }, [routines]);

  useEffect(() => {
    localStorage.setItem('dtm_settings_v1', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('dtm_alert_logs_v1', JSON.stringify(sentAlertLogs));
  }, [sentAlertLogs]);

  useEffect(() => {
    localStorage.setItem('dtm_invitations_v1', JSON.stringify(invitations));
  }, [invitations]);

  // Current date's tasks
  const currentTasks = tasksByDate[currentDate] || [];

  const handleUpdateCurrentTasks = useCallback((updatedTasks: Task[]) => {
    setTasksByDate(prev => ({
      ...prev,
      [currentDate]: updatedTasks,
    }));
  }, [currentDate]);

  const handleToggleComplete = useCallback((taskId: string) => {
    setTasksByDate(prev => {
      const list = prev[currentDate] || [];
      const updated = list.map(t => {
        if (t.id === taskId) {
          const nextCompleted = !t.completed;
          return {
            ...t,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toISOString() : undefined,
          };
        }
        return t;
      });
      return {
        ...prev,
        [currentDate]: updated,
      };
    });
  }, [currentDate]);

  const handleUpdateTask = useCallback((updatedTask: Task) => {
    setTasksByDate(prev => {
      const list = prev[currentDate] || [];
      const updated = list.map(t => t.id === updatedTask.id ? updatedTask : t);
      return {
        ...prev,
        [currentDate]: updated,
      };
    });
  }, [currentDate]);

  const handleDeleteTask = useCallback((taskId: string) => {
    setTasksByDate(prev => {
      const list = prev[currentDate] || [];
      const filtered = list.filter(t => t.id !== taskId);
      const reindexed = filtered.map((t, idx) => ({ ...t, orderIndex: idx }));
      return {
        ...prev,
        [currentDate]: reindexed,
      };
    });
  }, [currentDate]);

  const handleSaveTaskFromModal = useCallback((task: Task) => {
    setTasksByDate(prev => {
      const list = prev[currentDate] || [];
      const exists = list.some(t => t.id === task.id);
      let updated: Task[];
      if (exists) {
        updated = list.map(t => t.id === task.id ? task : t);
      } else {
        updated = [...list, { ...task, orderIndex: list.length }];
      }
      return {
        ...prev,
        [currentDate]: updated,
      };
    });
  }, [currentDate]);

  // Apply Routines to current date
  const handleApplyRoutinesToDate = useCallback((routineIds?: string[]) => {
    const routinesToApply = routineIds 
      ? routines.filter(r => routineIds.includes(r.id))
      : routines.filter(r => r.active);

    setTasksByDate(prev => {
      const existing = prev[currentDate] || [];
      const existingRoutineIds = new Set(existing.map(t => t.routineId).filter(Boolean));

      const newTasks: Task[] = [];
      let orderIndex = existing.length;

      routinesToApply.forEach(r => {
        if (!existingRoutineIds.has(r.id)) {
          newTasks.push({
            id: `task-from-routine-${r.id}-${Date.now()}`,
            title: r.title,
            description: r.description,
            category: r.category,
            estimatedMinutes: r.defaultEstimatedMinutes,
            actualMinutesSpent: 0,
            priority: r.priority,
            completed: false,
            scheduledTime: r.scheduledTime,
            date: currentDate,
            orderIndex: orderIndex++,
            routineId: r.id,
            assignee: {
              name: settings.userName || 'You',
              email: settings.userEmail,
              avatarColor: '#10b981',
              isSelf: true,
            },
            alerts: r.alerts || [
              { id: `al-${Date.now()}`, channel: 'browser', reminderMinutesBefore: 10, status: 'scheduled' }
            ]
          });
        }
      });

      return {
        ...prev,
        [currentDate]: [...existing, ...newTasks],
      };
    });
  }, [currentDate, routines, settings]);

  // Check automated routine auto-add on date change
  useEffect(() => {
    if (!tasksByDate[currentDate]) {
      // Auto populate from autoAdd routines
      const autoRoutines = routines.filter(r => r.active && r.autoAdd);
      if (autoRoutines.length > 0) {
        const generatedTasks: Task[] = autoRoutines.map((r, idx) => ({
          id: `task-auto-${r.id}-${Date.now()}-${idx}`,
          title: r.title,
          description: r.description,
          category: r.category,
          estimatedMinutes: r.defaultEstimatedMinutes,
          actualMinutesSpent: 0,
          priority: r.priority,
          completed: false,
          scheduledTime: r.scheduledTime,
          date: currentDate,
          orderIndex: idx,
          routineId: r.id,
          assignee: {
            name: settings.userName || 'You',
            email: settings.userEmail,
            avatarColor: '#10b981',
            isSelf: true,
          },
          alerts: r.alerts || []
        }));

        setTasksByDate(prev => ({
          ...prev,
          [currentDate]: generatedTasks,
        }));
      } else {
        setTasksByDate(prev => ({
          ...prev,
          [currentDate]: [],
        }));
      }
    }
  }, [currentDate, routines, settings, tasksByDate]);

  // Modal openers
  const handleOpenNewTaskModal = (initialCategory?: TaskCategory) => {
    setTaskToEdit(null);
    setDefaultNewCategory(initialCategory || 'home');
    setIsTaskModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setTaskToEdit(task);
    setIsTaskModalOpen(true);
  };

  const handleOpenShareModal = (task?: Task) => {
    setTaskToShare(task || null);
    setIsShareModalOpen(true);
  };

  const handleOpenAlertModal = (task: Task) => {
    setTaskToEdit(task);
    setIsTaskModalOpen(true);
  };

  // Dispatched alert simulation
  const handleSendInstantAlert = (task: Task, channel: 'email' | 'phone' | 'browser') => {
    playNotificationSound();
    const newLog: SentAlertNotification = {
      id: `log-${Date.now()}`,
      taskId: task.id,
      taskTitle: task.title,
      channel,
      recipient: channel === 'email' ? settings.userEmail : (channel === 'phone' ? settings.userPhone : 'Local Browser'),
      scheduledTime: task.scheduledTime || '09:00',
      sentAt: new Date().toISOString(),
      message: `Reminder for "${task.title}" (Estimated: ${task.estimatedMinutes}m, Priority: ${task.priority.toUpperCase()})`,
      status: 'delivered'
    };

    setSentAlertLogs(prev => [newLog, ...prev]);

    if (channel === 'browser') {
      sendBrowserNotification(`Task Reminder: ${task.title}`, `Scheduled for ${task.scheduledTime || 'Today'}`);
    }
  };

  const handleSendInvitation = (invitation: ShareInvitation) => {
    setInvitations(prev => [invitation, ...prev]);
  };

  // Calculate high-level summary metrics
  const completedCount = currentTasks.filter(t => t.completed).length;
  const totalTasksCount = currentTasks.length;
  const totalPlannedMinutes = currentTasks.reduce((sum, t) => sum + (t.estimatedMinutes || 0), 0);

  // Balance Score
  const balanceScore = React.useMemo(() => {
    if (currentTasks.length === 0) return 100;
    const workMins = currentTasks.filter(t => t.category === 'work').reduce((sum, t) => sum + t.estimatedMinutes, 0);
    const wellnessMins = currentTasks.filter(t => ['wellness', 'fitness', 'rest'].includes(t.category)).reduce((sum, t) => sum + t.estimatedMinutes, 0);
    const totalMins = totalPlannedMinutes || 1;
    
    let score = 85;
    if (workMins / totalMins > 0.6) score -= 20;
    if (wellnessMins / totalMins >= 0.2) score += 10;
    if (wellnessMins / totalMins < 0.1) score -= 15;
    return Math.min(100, Math.max(40, score));
  }, [currentTasks, totalPlannedMinutes]);

  const pendingAlertsCount = currentTasks.reduce((sum, t) => sum + (t.alerts?.length || 0), 0);
  const existingRoutineIds = new Set(currentTasks.map(t => t.routineId).filter(Boolean));
  const routinesAvailableCount = routines.filter(r => r.active && !existingRoutineIds.has(r.id)).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-indigo-50/40 to-slate-200/70 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/40 text-slate-900 dark:text-slate-100 transition-colors flex flex-col font-sans relative overflow-x-hidden">
      
      {/* Background Frosted Glass Ambient Aura Lights */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-400/20 dark:bg-indigo-600/15 rounded-full blur-3xl"></div>
        <div className="absolute top-1/3 -right-32 w-96 h-96 bg-emerald-400/15 dark:bg-emerald-600/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-32 left-1/4 w-96 h-96 bg-purple-400/15 dark:bg-purple-600/10 rounded-full blur-3xl"></div>
      </div>

      {/* Top Header Navigation */}
      <Header
        currentDate={currentDate}
        onDateChange={setCurrentDate}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenNewTaskModal={() => handleOpenNewTaskModal()}
        onOpenCalendarSync={() => setIsCalendarSyncOpen(true)}
        completedTasksCount={completedCount}
        totalTasksCount={totalTasksCount}
        totalPlannedMinutes={totalPlannedMinutes}
        balanceScore={balanceScore}
        pendingAlertsCount={pendingAlertsCount}
      />

      {/* Main View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'planner' && (
          <TaskPlanner
            tasks={currentTasks}
            currentDate={currentDate}
            onUpdateTasks={handleUpdateCurrentTasks}
            onToggleComplete={handleToggleComplete}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            onOpenNewTaskModal={handleOpenNewTaskModal}
            onOpenEditModal={handleOpenEditModal}
            onOpenShareModal={handleOpenShareModal}
            onOpenAlertModal={handleOpenAlertModal}
            onApplyRoutines={() => handleApplyRoutinesToDate()}
            routinesAvailableCount={routinesAvailableCount}
          />
        )}

        {activeTab === 'routines' && (
          <RoutinesManager
            routines={routines}
            onUpdateRoutines={setRoutines}
            onApplyRoutinesToDate={handleApplyRoutinesToDate}
            currentDate={currentDate}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsDashboard
            tasks={currentTasks}
            currentDate={currentDate}
            isDarkMode={isDarkMode}
          />
        )}

        {activeTab === 'alerts' && (
          <AlertsManager
            tasks={currentTasks}
            settings={settings}
            onUpdateSettings={setSettings}
            onSendInstantAlert={handleSendInstantAlert}
            sentLogs={sentAlertLogs}
          />
        )}

        {activeTab === 'share' && (
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-2xl shadow-lg shadow-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Collaborative Task Sharing & Delegations
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Share home responsibilities, assign tasks to housemates, or send reminder invitations to non-users.
                </p>
              </div>

              <button
                onClick={() => handleOpenShareModal()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition shrink-0"
              >
                <span>+ Share Schedule / Send Invite</span>
              </button>
            </div>

            {/* Existing Invitations List */}
            <div className="glass-panel p-6 rounded-2xl shadow-lg shadow-black/5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                Sent Invitations & Shared Contacts ({invitations.length})
              </h3>
              
              <div className="space-y-3">
                {invitations.map((inv) => (
                  <div
                    key={inv.id}
                    className="p-4 rounded-xl glass-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white text-sm">
                        {inv.recipientName} ({inv.recipientEmail || inv.recipientPhone})
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                        Assigned: <strong>{inv.taskTitle}</strong> • Date: {inv.scheduleDate} • Role: <strong className="capitalize">{inv.role}</strong>
                      </div>
                      {inv.message && (
                        <div className="mt-1 text-slate-600 dark:text-slate-300 italic">
                          "{inv.message}"
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 backdrop-blur-xs">
                        Invite Code: <span className="font-mono">{inv.inviteCode}</span>
                      </span>
                      <button
                        onClick={() => {
                          const link = `https://dailytimemanager.app/shared/plan?code=${inv.inviteCode}`;
                          navigator.clipboard.writeText(link);
                          setCopiedInviteId(inv.id);
                          setTimeout(() => setCopiedInviteId(null), 3000);
                        }}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-semibold glass-card text-slate-700 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-white/10 transition flex items-center gap-1"
                      >
                        <span>{copiedInviteId === inv.id ? 'Copied!' : 'Copy Link'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Task Create / Edit Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSaveTask={handleSaveTaskFromModal}
        taskToEdit={taskToEdit}
        currentDate={currentDate}
        defaultCategory={defaultNewCategory}
        userEmail={settings.userEmail}
        userPhone={settings.userPhone}
      />

      {/* External Calendar Sync Modal */}
      <CalendarSyncModal
        isOpen={isCalendarSyncOpen}
        onClose={() => setIsCalendarSyncOpen(false)}
        tasks={currentTasks}
        currentDate={currentDate}
      />

      {/* Share / Invite Modal */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        selectedTask={taskToShare}
        tasks={currentTasks}
        currentDate={currentDate}
        invitations={invitations}
        onSendInvitation={handleSendInvitation}
      />
    </div>
  );
}
