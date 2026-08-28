import React, { useState, useEffect } from 'react';
import { 
  X, 
  Clock, 
  Bell, 
  Calendar, 
  User, 
  Check, 
  Plus, 
  Trash2, 
  Mail, 
  Smartphone, 
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { Task, TaskCategory, PriorityLevel, TaskAlert, AlertChannel } from '../types';
import { CATEGORY_INFO, PRIORITY_INFO, formatMinutes, sanitizeInput, isValidEmail, isValidPhone } from '../utils/helpers';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveTask: (task: Task) => void;
  taskToEdit?: Task | null;
  currentDate: string;
  defaultCategory?: TaskCategory;
  userEmail: string;
  userPhone: string;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSaveTask,
  taskToEdit,
  currentDate,
  defaultCategory = 'home',
  userEmail,
  userPhone,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TaskCategory>(defaultCategory);
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(30);
  const [priority, setPriority] = useState<PriorityLevel>('medium');
  const [scheduledTime, setScheduledTime] = useState('09:00');
  const [assigneeName, setAssigneeName] = useState('You');
  const [assigneeEmail, setAssigneeEmail] = useState(userEmail);
  const [alerts, setAlerts] = useState<TaskAlert[]>([]);
  const [activeTab, setActiveTab] = useState<'details' | 'alerts'>('details');

  // Sync state when modal opens or taskToEdit changes
  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description || '');
      setCategory(taskToEdit.category);
      setEstimatedMinutes(taskToEdit.estimatedMinutes || 30);
      setPriority(taskToEdit.priority);
      setScheduledTime(taskToEdit.scheduledTime || '09:00');
      setAssigneeName(taskToEdit.assignee?.name || 'You');
      setAssigneeEmail(taskToEdit.assignee?.email || userEmail);
      setAlerts(taskToEdit.alerts || []);
    } else {
      setTitle('');
      setDescription('');
      setCategory(defaultCategory);
      setEstimatedMinutes(30);
      setPriority('medium');
      setScheduledTime('09:00');
      setAssigneeName('You');
      setAssigneeEmail(userEmail);
      setAlerts([
        {
          id: `alert-${Date.now()}`,
          channel: 'browser',
          reminderMinutesBefore: 15,
          status: 'scheduled',
        }
      ]);
    }
  }, [taskToEdit, defaultCategory, userEmail, isOpen]);

  if (!isOpen) return null;

  const handleAddAlert = (channel: AlertChannel) => {
    const newAlert: TaskAlert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      channel,
      reminderMinutesBefore: 15,
      recipientEmail: channel === 'email' ? assigneeEmail || userEmail : undefined,
      recipientPhone: channel === 'phone' ? userPhone : undefined,
      status: 'scheduled',
    };
    setAlerts([...alerts, newAlert]);
  };

  const handleRemoveAlert = (alertId: string) => {
    setAlerts(alerts.filter(a => a.id !== alertId));
  };

  const handleUpdateAlertMinutes = (alertId: string, mins: number) => {
    setAlerts(alerts.map(a => a.id === alertId ? { ...a, reminderMinutesBefore: mins } : a));
  };

  const handleUpdateAlertRecipient = (alertId: string, value: string) => {
    setAlerts(alerts.map(a => {
      if (a.id === alertId) {
        if (a.channel === 'email') return { ...a, recipientEmail: value };
        if (a.channel === 'phone') return { ...a, recipientPhone: value };
      }
      return a;
    }));
  };

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanTitle = sanitizeInput(title, 120);
    if (!cleanTitle) {
      setErrorMessage('Task title cannot be empty.');
      return;
    }

    const cleanDesc = sanitizeInput(description, 1000);
    const cleanAssigneeName = sanitizeInput(assigneeName, 60) || 'You';
    const cleanAssigneeEmail = sanitizeInput(assigneeEmail, 100) || userEmail;

    if (cleanAssigneeEmail && !isValidEmail(cleanAssigneeEmail)) {
      setErrorMessage('Please provide a valid assignee email address.');
      return;
    }

    // Validate alert emails and phone numbers
    for (const alert of alerts) {
      if (alert.channel === 'email' && alert.recipientEmail && !isValidEmail(alert.recipientEmail)) {
        setErrorMessage(`Invalid email format for alert: ${alert.recipientEmail}`);
        return;
      }
      if (alert.channel === 'phone' && alert.recipientPhone && !isValidPhone(alert.recipientPhone)) {
        setErrorMessage(`Invalid phone format for alert: ${alert.recipientPhone}`);
        return;
      }
    }

    const task: Task = {
      id: taskToEdit ? taskToEdit.id : `task-${Date.now()}`,
      title: cleanTitle,
      description: cleanDesc || undefined,
      category,
      estimatedMinutes: Math.min(Math.max(5, estimatedMinutes), 480),
      actualMinutesSpent: taskToEdit ? taskToEdit.actualMinutesSpent : 0,
      priority,
      completed: taskToEdit ? taskToEdit.completed : false,
      scheduledTime: scheduledTime || '09:00',
      date: taskToEdit ? taskToEdit.date : currentDate,
      orderIndex: taskToEdit ? taskToEdit.orderIndex : Date.now(),
      routineId: taskToEdit ? taskToEdit.routineId : undefined,
      alerts,
      assignee: {
        name: cleanAssigneeName,
        email: cleanAssigneeEmail,
        avatarColor: cleanAssigneeName.toLowerCase() === 'you' ? '#10b981' : '#3b82f6',
        isSelf: cleanAssigneeName.toLowerCase() === 'you' || cleanAssigneeEmail === userEmail,
      }
    };

    onSaveTask(task);
    onClose();
  };

  const DURATION_PRESETS = [10, 15, 25, 30, 45, 60, 90, 120];

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl glass-modal rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/40 dark:border-white/10 bg-white/20 dark:bg-white/5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold backdrop-blur-xs">
              {taskToEdit ? <Clock className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {taskToEdit ? 'Edit Daily Task' : 'Create New Task'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                For {currentDate} • Configure priority, time estimate & alert notifications
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-white/40 dark:hover:bg-white/10 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-white/40 dark:border-white/10 px-6 pt-2 bg-white/10 dark:bg-white/5">
          <button
            onClick={() => setActiveTab('details')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition ${
              activeTab === 'details'
                ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            1. Task Details & Time
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition ${
              activeTab === 'alerts'
                ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            <Bell className="w-3 h-3" />
            <span>2. Alerts & Reminders ({alerts.length})</span>
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {activeTab === 'details' ? (
            <>
              {/* Title */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Task Title *
                  </label>
                  <span className="text-[10px] text-slate-400">
                    {title.length}/120
                  </span>
                </div>
                <input
                  id="input-modal-title"
                  type="text"
                  required
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Deep clean kitchen stove & counters, 20m Morning Yoga, Plan weekly menu"
                  className="w-full px-3.5 py-2 text-sm rounded-xl glass-input text-slate-950 font-medium placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>

              {/* Category Grid */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Lifestyle Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {Object.entries(CATEGORY_INFO).map(([key, cat]) => {
                    const isSelected = category === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setCategory(key as TaskCategory)}
                        className={`flex items-center gap-2 p-2 rounded-xl text-xs font-medium border text-left transition ${
                          isSelected
                            ? `${cat.bg} ${cat.darkBg} border-indigo-500/80 font-semibold shadow-xs ring-1 ring-indigo-500/50`
                            : 'glass-card text-slate-700 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-white/10'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }}></span>
                        <span className="truncate">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Priority Level */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Priority Level
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {Object.entries(PRIORITY_INFO).map(([key, p]) => {
                    const isSelected = priority === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setPriority(key as PriorityLevel)}
                        className={`flex flex-col items-center justify-center p-2 rounded-xl text-xs font-medium border transition ${
                          isSelected
                            ? `${p.badge} ring-1 ring-slate-400 dark:ring-slate-500 font-bold shadow-xs`
                            : 'glass-card text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-white/10'
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full ${p.dot} mb-1`}></span>
                        <span>{p.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Estimated Time Presets & Custom */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Estimated Duration: <strong className="text-indigo-600 dark:text-indigo-400">{formatMinutes(estimatedMinutes)}</strong>
                  </label>
                  <span className="text-[11px] text-slate-400">Keep estimates realistic for balance</span>
                </div>
                
                {/* Presets */}
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {DURATION_PRESETS.map((dur) => (
                    <button
                      key={dur}
                      type="button"
                      onClick={() => setEstimatedMinutes(dur)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-medium transition border ${
                        estimatedMinutes === dur
                          ? 'bg-indigo-600 text-white border-indigo-600 font-semibold shadow-xs'
                          : 'glass-card text-slate-700 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-white/10'
                      }`}
                    >
                      {formatMinutes(dur)}
                    </button>
                  ))}
                </div>

                {/* Slider */}
                <input
                  type="range"
                  min={5}
                  max={240}
                  step={5}
                  value={estimatedMinutes}
                  onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              {/* Scheduled Time & Assignee Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Scheduled Start Time
                  </label>
                  <input
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl glass-input text-slate-950 font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Assignee / Housemate
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={assigneeName}
                      onChange={(e) => setAssigneeName(e.target.value)}
                      placeholder="e.g. You, Alex, Roommate"
                      className="w-full px-3 py-2 text-sm rounded-xl glass-input text-slate-950 font-medium placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>
                </div>
              </div>

              {/* Description / Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Notes & Checkpoints (Optional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Additional details, tools needed, or quick step-by-step notes..."
                  className="w-full px-3 py-2 text-xs rounded-xl glass-input text-slate-950 font-medium placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
                ></textarea>
              </div>
            </>
          ) : (
            /* Alerts & Reminders Configuration Tab */
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/25 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2 backdrop-blur-xs">
                <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Automated Alerts & Push Reminders</p>
                  <p className="text-[11px] opacity-90">
                    Receive instant notifications via Browser Push, Email alerts, or SMS on your phone before the scheduled start time ({scheduledTime}).
                  </p>
                </div>
              </div>

              {/* Add Alert Buttons */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleAddAlert('browser')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium glass-card hover:bg-white/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-700 transition"
                >
                  <Bell className="w-3.5 h-3.5 text-indigo-500" />
                  <span>+ Add Browser Alert</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddAlert('email')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium glass-card hover:bg-white/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition"
                >
                  <Mail className="w-3.5 h-3.5 text-blue-500" />
                  <span>+ Add Email Reminder</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddAlert('phone')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium glass-card hover:bg-white/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 transition"
                >
                  <Smartphone className="w-3.5 h-3.5 text-emerald-500" />
                  <span>+ Add Phone/SMS Alert</span>
                </button>
              </div>

              {/* Configured Alerts List */}
              <div className="space-y-2 pt-2">
                {alerts.length === 0 ? (
                  <p className="text-center py-6 text-xs text-slate-400 dark:text-slate-500">
                    No alerts configured yet for this task. Click above to add reminders.
                  </p>
                ) : (
                  alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="p-3 rounded-2xl alert glass-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg glass-input text-indigo-600 dark:text-indigo-400">
                          {alert.channel === 'email' ? (
                            <Mail className="w-4 h-4 text-blue-500" />
                          ) : alert.channel === 'phone' ? (
                            <Smartphone className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <Bell className="w-4 h-4 text-amber-500" />
                          )}
                        </div>
                        <div>
                          <div className="font-semibold  uppercase tracking-wider text-[10px]">
                            {alert.channel} Alert
                          </div>
                          <div className="">
                            Remind <strong className="">{alert.reminderMinutesBefore === 0 ? 'at time of event' : `${alert.reminderMinutesBefore} mins before`}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={alert.reminderMinutesBefore}
                          onChange={(e) => handleUpdateAlertMinutes(alert.id, Number(e.target.value))}
                          className="py-1 px-2.5 text-xs rounded-xl glass-input text-slate-950 font-medium"
                        >
                          <option value={0}>At task time</option>
                          <option value={5}>5 mins before</option>
                          <option value={10}>10 mins before</option>
                          <option value={15}>15 mins before</option>
                          <option value={30}>30 mins before</option>
                          <option value={60}>1 hour before</option>
                        </select>

                        {alert.channel === 'email' && (
                          <input
                            type="email"
                            value={alert.recipientEmail || ''}
                            onChange={(e) => handleUpdateAlertRecipient(alert.id, e.target.value)}
                            placeholder="Email address"
                            className="py-1 px-2.5 text-xs rounded-xl glass-input text-slate-950 font-medium w-36 placeholder:text-slate-500"
                          />
                        )}

                        {alert.channel === 'phone' && (
                          <input
                            type="tel"
                            value={alert.recipientPhone || ''}
                            onChange={(e) => handleUpdateAlertRecipient(alert.id, e.target.value)}
                            placeholder="Phone number"
                            className="py-1 px-2.5 text-xs rounded-xl glass-input text-slate-950 font-medium w-32 placeholder:text-slate-500"
                          />
                        )}

                        <button
                          type="button"
                          onClick={() => handleRemoveAlert(alert.id)}
                          aria-label="Remove alert"
                          className="p-1.5 rounded-xl text-slate-600 hover:text-rose-500 hover:bg-rose-500/15 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-4 border-t border-white/40 dark:border-white/10 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-white/40 dark:hover:bg-white/10 transition"
            >
              Cancel
            </button>
            <button
              id="btn-modal-save-task"
              type="submit"
              disabled={!title.trim()}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 shadow-md shadow-indigo-600/20 transition"
            >
              <Check className="w-4 h-4" />
              <span>{taskToEdit ? 'Save Changes' : 'Create Task'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
