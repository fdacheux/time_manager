import React, { useState } from 'react';
import { 
  Repeat, 
  Plus, 
  Sparkles, 
  Clock, 
  Check, 
  Calendar, 
  Zap, 
  Trash2, 
  Edit3, 
  Sliders, 
  CheckCircle2, 
  AlertCircle,
  ToggleLeft,
  ToggleRight,
  HelpCircle,
  X
} from 'lucide-react';
import { Routine, RoutineInterval, TaskCategory, PriorityLevel } from '../types';
import { CATEGORY_INFO, PRIORITY_INFO, formatMinutes, playNotificationSound, sanitizeInput } from '../utils/helpers';

interface RoutinesManagerProps {
  routines: Routine[];
  onUpdateRoutines: (routines: Routine[]) => void;
  onApplyRoutinesToDate: (routineIds?: string[]) => void;
  currentDate: string;
}

export const RoutinesManager: React.FC<RoutinesManagerProps> = ({
  routines,
  onUpdateRoutines,
  onApplyRoutinesToDate,
  currentDate,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [routineToEdit, setRoutineToEdit] = useState<Routine | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TaskCategory>('wellness');
  const [defaultEstimatedMinutes, setDefaultEstimatedMinutes] = useState(20);
  const [priority, setPriority] = useState<PriorityLevel>('medium');
  const [recurringInterval, setRecurringInterval] = useState<RoutineInterval>('daily');
  const [scheduledTime, setScheduledTime] = useState('08:00');
  const [autoAdd, setAutoAdd] = useState(true);

  const handleOpenCreateModal = () => {
    setRoutineToEdit(null);
    setTitle('');
    setDescription('');
    setCategory('wellness');
    setDefaultEstimatedMinutes(20);
    setPriority('medium');
    setRecurringInterval('daily');
    setScheduledTime('08:00');
    setAutoAdd(true);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (routine: Routine) => {
    setRoutineToEdit(routine);
    setTitle(routine.title);
    setDescription(routine.description || '');
    setCategory(routine.category);
    setDefaultEstimatedMinutes(routine.defaultEstimatedMinutes);
    setPriority(routine.priority);
    setRecurringInterval(routine.recurringInterval);
    setScheduledTime(routine.scheduledTime);
    setAutoAdd(routine.autoAdd);
    setIsModalOpen(true);
  };

  const handleToggleRoutineActive = (id: string) => {
    const updated = routines.map(r => r.id === id ? { ...r, active: !r.active } : r);
    onUpdateRoutines(updated);
  };

  const handleToggleAutoAdd = (id: string) => {
    const updated = routines.map(r => r.id === id ? { ...r, autoAdd: !r.autoAdd } : r);
    onUpdateRoutines(updated);
  };

  const handleDeleteRoutine = (id: string) => {
    onUpdateRoutines(routines.filter(r => r.id !== id));
  };

  const handleSaveRoutine = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = sanitizeInput(title, 120);
    if (!cleanTitle) return;

    const cleanDesc = sanitizeInput(description, 500);

    if (routineToEdit) {
      const updated = routines.map(r => r.id === routineToEdit.id ? {
        ...r,
        title: cleanTitle,
        description: cleanDesc || undefined,
        category,
        defaultEstimatedMinutes: Math.min(Math.max(5, defaultEstimatedMinutes), 480),
        priority,
        recurringInterval,
        scheduledTime: scheduledTime || '09:00',
        autoAdd,
      } : r);
      onUpdateRoutines(updated);
    } else {
      const newRoutine: Routine = {
        id: `routine-${Date.now()}`,
        title: cleanTitle,
        description: cleanDesc || undefined,
        category,
        defaultEstimatedMinutes: Math.min(Math.max(5, defaultEstimatedMinutes), 480),
        priority,
        recurringInterval,
        scheduledTime: scheduledTime || '09:00',
        active: true,
        autoAdd,
        alerts: [
          { id: `al-${Date.now()}`, channel: 'browser', reminderMinutesBefore: 5, status: 'scheduled' }
        ]
      };
      onUpdateRoutines([...routines, newRoutine]);
    }

    setIsModalOpen(false);
  };

  const handleApplyAllNow = () => {
    playNotificationSound();
    onApplyRoutinesToDate();
  };

  const getIntervalLabel = (interval: RoutineInterval) => {
    switch (interval) {
      case 'daily': return 'Every Day';
      case 'weekdays': return 'Mon – Fri (Weekdays)';
      case 'weekends': return 'Sat & Sun (Weekends)';
      case 'weekly': return 'Once Weekly';
      case 'custom': return 'Custom Interval';
    }
  };

  const activeRoutinesCount = routines.filter(r => r.active).length;
  const autoAddCount = routines.filter(r => r.active && r.autoAdd).length;

  return (
    <div className="space-y-6">
      
      {/* Top Header Card */}
      <div className="glass-panel rounded-2xl p-6 shadow-lg shadow-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/15 text-purple-700 dark:text-purple-700 border border-purple-500/20 backdrop-blur-xs mb-2">
            <Sparkles className="w-3.5 h-3.5 text-purple-500" />
            <span>Habit Automation Engine</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Automated Recurring Routines
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 max-w-xl">
            Automate recurring daily home habits, workout intervals, chore resets, and mindfulness rituals so your daily planner populates effortlessly.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            id="btn-apply-routines-today"
            onClick={handleApplyAllNow}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20 transition"
            title="Generate and populate all active routine tasks into today's schedule"
          >
            <Zap className="w-4 h-4" />
            <span>Apply to Today ({activeRoutinesCount})</span>
          </button>

          <button
            id="btn-create-routine"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition"
          >
            <Plus className="w-4 h-4" />
            <span>New Routine</span>
          </button>
        </div>
      </div>

      {/* Routine Quick Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl glass-card shadow-xs">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Configured</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{routines.length} routines</div>
          <div className="text-[11px] text-slate-400 mt-0.5">{activeRoutinesCount} currently active</div>
        </div>

        <div className="p-4 rounded-2xl glass-card shadow-xs">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Auto-Populate Mode</div>
          <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">{autoAddCount} enabled</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Auto-appends to daily plan</div>
        </div>

        <div className="p-4 rounded-2xl glass-card shadow-xs">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Daily Time Saved</div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">~35 mins</div>
          <div className="text-[11px] text-slate-400 mt-0.5">By automating repetitive scheduling</div>
        </div>
      </div>

      {/* Routines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {routines.map((routine) => {
          const cat = CATEGORY_INFO[routine.category] || CATEGORY_INFO.wellness;
          const priority = PRIORITY_INFO[routine.priority] || PRIORITY_INFO.medium;

          return (
            <div
              key={routine.id}
              className={`p-5 rounded-2xl border transition-all ${
                routine.active
                  ? 'glass-card shadow-xs hover:shadow-lg hover:border-white/80 dark:hover:border-white/20'
                  : 'bg-white/30 dark:bg-slate-900/30 backdrop-blur-md border-white/30 dark:border-white/5 opacity-60'
              }`}
            >
              {/* Top Row: Category, Time & Interval */}
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-medium border backdrop-blur-xs ${cat.bg} ${cat.darkBg}`}>
                    {cat.label}
                  </span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border backdrop-blur-xs ${priority.badge}`}>
                    {priority.label}
                  </span>
                </div>

                {/* Scheduled Time */}
                <div className="flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <Clock className="w-3.5 h-3.5 text-indigo-500" />
                  <span>{routine.scheduledTime}</span>
                </div>
              </div>

              {/* Title & Description */}
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                {routine.title}
              </h3>
              {routine.description && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 line-clamp-2">
                  {routine.description}
                </p>
              )}

              {/* Interval & Duration Badges */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400 mb-4">
                <span className="px-2.5 py-1 rounded-xl glass-input flex items-center gap-1">
                  <Repeat className="w-3 h-3 text-slate-400" />
                  {getIntervalLabel(routine.recurringInterval)}
                </span>
                <span className="px-2.5 py-1 rounded-xl glass-input">
                  Est: {formatMinutes(routine.defaultEstimatedMinutes)}
                </span>
              </div>

              {/* Controls Footer */}
              <div className="pt-3 border-t border-white/40 dark:border-white/10 flex items-center justify-between">
                
                {/* Auto-Add Switch */}
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={routine.autoAdd}
                    onChange={() => handleToggleAutoAdd(routine.id)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-600"
                  />
                  <span className="text-[11px] font-medium">Auto-add daily</span>
                </label>

                {/* Actions */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onApplyRoutinesToDate([routine.id])}
                    className="px-2.5 py-1 rounded-xl text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/20 transition backdrop-blur-xs"
                    title="Add this routine to today"
                  >
                    + Add to Today
                  </button>

                  <button
                    onClick={() => handleOpenEditModal(routine)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10 transition"
                    title="Edit routine"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleDeleteRoutine(routine.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-500/15 transition"
                    title="Delete routine"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Routine Creator/Editor Modal */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg glass-modal rounded-3xl border border-white/60 dark:border-white/15 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/30 dark:border-white/10 bg-white/20 dark:bg-white/5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-600 dark:text-purple-300 flex items-center justify-center font-bold">
                  <Repeat className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {routineToEdit ? 'Edit Automated Routine' : 'Create Automated Routine'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Recurring habit that will automatically integrate into your schedule
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveRoutine} className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Routine Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Morning 10m Stretching & Water, Kitchen Surface Wipe, 20m Evening Walk"
                  className="w-full px-3.5 py-2 text-sm rounded-xl glass-input text-slate-950 font-medium placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-purple-500/50"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {Object.entries(CATEGORY_INFO).map(([key, cat]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCategory(key as TaskCategory)}
                      className={`p-2 rounded-xl text-xs font-medium border text-left flex items-center gap-1.5 ${
                        category === key
                          ? `${cat.bg} ${cat.darkBg} border-purple-500 font-semibold shadow-xs backdrop-blur-xs`
                          : 'glass-card text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }}></span>
                      <span className="truncate">{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Recurring Interval */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Repeat Interval
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'daily', label: 'Every Day' },
                    { id: 'weekdays', label: 'Weekdays (M-F)' },
                    { id: 'weekends', label: 'Weekends (S-S)' },
                    { id: 'weekly', label: 'Weekly' },
                  ].map(int => (
                    <button
                      key={int.id}
                      type="button"
                      onClick={() => setRecurringInterval(int.id as RoutineInterval)}
                      className={`p-2 rounded-xl text-xs font-semibold border text-center transition ${
                        recurringInterval === int.id
                          ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                          : 'glass-card text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {int.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time & Duration */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Scheduled Time
                  </label>
                  <input
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl glass-input text-slate-950 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Estimated Time ({formatMinutes(defaultEstimatedMinutes)})
                  </label>
                  <select
                    value={defaultEstimatedMinutes}
                    onChange={(e) => setDefaultEstimatedMinutes(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm rounded-xl glass-input text-slate-950 font-medium"
                  >
                    <option value={10}>10 minutes</option>
                    <option value={15}>15 minutes</option>
                    <option value={20}>20 minutes</option>
                    <option value={30}>30 minutes</option>
                    <option value={45}>45 minutes</option>
                    <option value={60}>1 hour</option>
                    <option value={90}>1.5 hours</option>
                  </select>
                </div>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Default Priority
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {Object.entries(PRIORITY_INFO).map(([key, p]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPriority(key as PriorityLevel)}
                      className={`p-2 rounded-xl text-xs font-medium border text-center transition backdrop-blur-xs ${
                        priority === key
                          ? `${p.badge} font-bold ring-1 ring-slate-400`
                          : 'glass-card text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Routine Description / Checklist (Optional)
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Key steps or reminder notes..."
                  className="w-full px-3 py-2 text-xs rounded-xl glass-input text-slate-950 font-medium placeholder:text-slate-500"
                ></textarea>
              </div>

              {/* Auto-Add Option */}
              <div className="p-3 rounded-2xl glass-card flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Auto-generate on daily schedule</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Automatically creates this task when opening a new day</div>
                </div>
                <input
                  type="checkbox"
                  checked={autoAdd}
                  onChange={(e) => setAutoAdd(e.target.checked)}
                  className="w-5 h-5 rounded text-purple-600 focus:ring-purple-500 border-slate-300"
                />
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-white/30 dark:border-white/10 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-600/20 transition"
                >
                  <Check className="w-4 h-4" />
                  <span>{routineToEdit ? 'Save Changes' : 'Create Routine'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
