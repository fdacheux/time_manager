import React, { useState, useRef } from 'react';
import { 
  Plus, 
  Search, 
  SlidersHorizontal, 
  Sparkles, 
  ArrowUpDown, 
  Filter, 
  CheckCircle2, 
  Clock, 
  Zap, 
  Check,
  Calendar,
  AlertCircle,
  Layers,
  Heart,
  Home,
  Briefcase,
  Activity,
  Users,
  Moon,
  TrendingUp,
  Flame
} from 'lucide-react';
import { Task, TaskCategory, PriorityLevel } from '../types';
import { CATEGORY_INFO, PRIORITY_INFO, formatMinutes } from '../utils/helpers';
import { TaskCard } from './TaskCard';

interface TaskPlannerProps {
  tasks: Task[];
  currentDate: string;
  onUpdateTasks: (tasks: Task[]) => void;
  onToggleComplete: (taskId: string) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onOpenNewTaskModal: (initialCategory?: TaskCategory) => void;
  onOpenEditModal: (task: Task) => void;
  onOpenShareModal: (task: Task) => void;
  onOpenAlertModal: (task: Task) => void;
  onApplyRoutines: () => void;
  routinesAvailableCount: number;
}

export const TaskPlanner: React.FC<TaskPlannerProps> = ({
  tasks,
  currentDate,
  onUpdateTasks,
  onToggleComplete,
  onUpdateTask,
  onDeleteTask,
  onOpenNewTaskModal,
  onOpenEditModal,
  onOpenShareModal,
  onOpenAlertModal,
  onApplyRoutines,
  routinesAvailableCount,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'custom' | 'priority' | 'time' | 'category'>('custom');
  
  // Quick Add state
  const [quickTitle, setQuickTitle] = useState('');
  const [quickCategory, setQuickCategory] = useState<TaskCategory>('home');
  const [quickEstimated, setQuickEstimated] = useState<number>(30);
  const [quickPriority, setQuickPriority] = useState<PriorityLevel>('medium');
  const [quickTime, setQuickTime] = useState('10:00');

  // Drag & drop index trackers
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    dragItem.current = index;
    setDraggingIdx(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnter = (_e: React.DragEvent<HTMLDivElement>, index: number) => {
    dragOverItem.current = index;
  };

  const handleDragEnd = () => {
    if (dragItem.current !== null && dragOverItem.current !== null && dragItem.current !== dragOverItem.current) {
      const copy = [...tasks];
      const draggedItemContent = copy.splice(dragItem.current, 1)[0];
      copy.splice(dragOverItem.current, 0, draggedItemContent);
      
      // Re-index
      const reindexed = copy.map((t, idx) => ({ ...t, orderIndex: idx }));
      onUpdateTasks(reindexed);
    }
    dragItem.current = null;
    dragOverItem.current = null;
    setDraggingIdx(null);
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const copy = [...tasks];
    const item = copy.splice(index, 1)[0];
    copy.splice(index - 1, 0, item);
    const reindexed = copy.map((t, idx) => ({ ...t, orderIndex: idx }));
    onUpdateTasks(reindexed);
  };

  const handleMoveDown = (index: number) => {
    if (index >= tasks.length - 1) return;
    const copy = [...tasks];
    const item = copy.splice(index, 1)[0];
    copy.splice(index + 1, 0, item);
    const reindexed = copy.map((t, idx) => ({ ...t, orderIndex: idx }));
    onUpdateTasks(reindexed);
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: quickTitle.trim(),
      category: quickCategory,
      estimatedMinutes: quickEstimated,
      actualMinutesSpent: 0,
      priority: quickPriority,
      completed: false,
      scheduledTime: quickTime,
      date: currentDate,
      orderIndex: tasks.length,
      alerts: [
        {
          id: `alert-${Date.now()}`,
          channel: 'browser',
          reminderMinutesBefore: 10,
          status: 'scheduled',
        }
      ],
      assignee: {
        name: 'You',
        email: 'user@dailytimemanager.app',
        avatarColor: '#10b981',
        isSelf: true,
      }
    };

    onUpdateTasks([...tasks, newTask]);
    setQuickTitle('');
  };

  // Filtered & Sorted items
  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
    const matchesPriority = selectedPriority === 'all' || t.priority === selectedPriority;
    return matchesSearch && matchesCategory && matchesPriority;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'priority') {
      const priorityWeight: Record<PriorityLevel, number> = { urgent: 4, high: 3, medium: 2, low: 1 };
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    }
    if (sortBy === 'time') {
      return (a.scheduledTime || '99:99').localeCompare(b.scheduledTime || '99:99');
    }
    if (sortBy === 'category') {
      return a.category.localeCompare(b.category);
    }
    return a.orderIndex - b.orderIndex;
  });

  const completedCount = tasks.filter(t => t.completed).length;
  const totalMinutes = tasks.reduce((sum, t) => sum + (t.estimatedMinutes || 0), 0);
  const actualMinutes = tasks.reduce((sum, t) => sum + (t.actualMinutesSpent || 0), 0);
  const percentComplete = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  // Category counts
  const categoryCounts = tasks.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      
      {/* Daily Progress & Motivation Banner */}
      <div className="bg-gradient-to-r from-indigo-900/90 via-indigo-800/85 to-blue-900/90 backdrop-blur-xl rounded-2xl p-4 sm:p-6 text-white shadow-xl border border-white/15 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/10 text-emerald-300 border border-white/15 backdrop-blur-md">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Lifestyle Balance in Motion</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              {percentComplete === 100 && tasks.length > 0 
                ? "🌟 Outstanding! You've accomplished all daily tasks!"
                : percentComplete >= 50 
                ? "💪 Halfway through your day — great momentum!"
                : "✨ Organize your day effortlessly with focused time blocks"}
            </h2>
            <p className="text-xs sm:text-sm text-indigo-200">
              Drag tasks to re-prioritize • Track live focus sessions • Sync seamlessly with your calendar
            </p>
          </div>

          {/* Progress Metrics Pill Box */}
          <div className="flex items-center gap-3 bg-black/25 backdrop-blur-xl rounded-xl p-3 border border-white/15 shrink-0">
            <div>
              <div className="flex items-center justify-between gap-4 text-xs font-medium text-indigo-200 mb-1">
                <span>Daily Completion</span>
                <span className="font-bold text-white text-sm">{percentComplete}%</span>
              </div>
              <div className="w-36 sm:w-44 h-2 rounded-full bg-white/20 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-400 to-teal-300 rounded-full transition-all duration-500 shadow-xs"
                  style={{ width: `${percentComplete}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] text-indigo-200 mt-1">
                <span>{completedCount} / {tasks.length} tasks</span>
                <span>{formatMinutes(actualMinutes)} spent</span>
              </div>
            </div>
          </div>
        </div>

        {/* Routine Auto-Add Suggestion Pill */}
        {routinesAvailableCount > 0 && (
          <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-indigo-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" />
              <span>
                You have <strong>{routinesAvailableCount} automated recurring routines</strong> ready to populate for this day.
              </span>
            </div>
            <button
              id="btn-apply-routines-banner"
              onClick={onApplyRoutines}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white shadow-xs transition"
            >
              <Zap className="w-3 h-3" />
              <span>Apply Routines Now</span>
            </button>
          </div>
        )}
      </div>

      {/* Quick Add Inline Bar */}
      <div className="glass-panel rounded-2xl p-3 sm:p-4 shadow-lg shadow-black/5">
        <form onSubmit={handleQuickAdd} className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
          
          <div className="flex-1 relative">
            <input
              id="input-quick-task-title"
              type="text"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="+ Quick add a task (e.g., Deep clean kitchen counters, 20m yoga, Review budget)..."
              className="w-full pl-3 pr-10 py-2 text-sm rounded-xl glass-input text-slate-950 font-medium placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Category selection */}
            <select
              value={quickCategory}
              onChange={(e) => setQuickCategory(e.target.value as TaskCategory)}
              className="text-xs py-2 px-2.5 rounded-xl glass-input text-slate-950 font-medium focus:outline-hidden"
            >
              <option value="home">🏠 Home</option>
              <option value="wellness">🌿 Wellness</option>
              <option value="work">💼 Work</option>
              <option value="chores">✨ Chores</option>
              <option value="fitness">🏃 Fitness</option>
              <option value="family">👨‍👩‍👧 Family</option>
              <option value="personal">📖 Personal</option>
              <option value="rest">🌙 Rest</option>
            </select>

            {/* Estimated Minutes */}
            <select
              value={quickEstimated}
              onChange={(e) => setQuickEstimated(Number(e.target.value))}
              className="text-xs py-2 px-2 rounded-xl glass-input text-slate-950 font-medium focus:outline-hidden"
            >
              <option value={10}>10 min</option>
              <option value={15}>15 min</option>
              <option value={25}>25 min</option>
              <option value={30}>30 min</option>
              <option value={45}>45 min</option>
              <option value={60}>1 hour</option>
              <option value={90}>1.5 hours</option>
              <option value={120}>2 hours</option>
            </select>

            {/* Priority */}
            <select
              value={quickPriority}
              onChange={(e) => setQuickPriority(e.target.value as PriorityLevel)}
              className="text-xs py-2 px-2 rounded-xl glass-input text-slate-950 font-medium focus:outline-hidden"
            >
              <option value="urgent">🔴 Urgent</option>
              <option value="high">🟠 High</option>
              <option value="medium">🔵 Medium</option>
              <option value="low">🟢 Low</option>
            </select>

            {/* Scheduled Time */}
            <input
              type="time"
              value={quickTime}
              onChange={(e) => setQuickTime(e.target.value)}
              className="text-xs py-1.5 px-2 rounded-xl glass-input text-slate-950 font-medium focus:outline-hidden"
            />

            <button
              id="btn-quick-add-submit"
              type="submit"
              disabled={!quickTitle.trim()}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 transition shadow-md shadow-indigo-600/20"
            >
              Add
            </button>
          </div>
        </form>
      </div>

      {/* Filter and Sorting Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 glass-panel rounded-2xl p-3 sm:p-4 shadow-xs">
        
        {/* Search Input */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks by name or notes..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl glass-input text-slate-950 font-medium placeholder:text-slate-500 focus:outline-hidden"
          />
        </div>

        {/* Priority Filter & Sorting Selector */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Priority filter */}
          <div className="inline-flex items-center gap-1.5">
            <span className="text-xs text-slate-50 font-bold">Priority:</span>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="text-xs py-1.5 px-2 rounded-xl glass-input text-slate-950 font-medium"
            >
              <option value="all">All Priorities</option>
              <option value="urgent">🔴 Urgent</option>
              <option value="high">🟠 High</option>
              <option value="medium">🔵 Medium</option>
              <option value="low">🟢 Low</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="inline-flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-50" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'custom' | 'priority' | 'time' | 'category')}
              className="text-xs py-1.5 px-2 rounded-xl glass-input text-slate-950 font-medium"
            >
              <option value="custom">✋ Drag & Drop Order</option>
              <option value="priority">🔥 High Priority First</option>
              <option value="time">⏰ Scheduled Time</option>
              <option value="category">🏷️ Lifestyle Category</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Chips Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap border shadow-xs ${
            selectedCategory === 'all'
              ? 'bg-[#161622] text-white dark:bg-white dark:text-[#161622] border-[#161622] dark:border-white'
              : 'bg-white/80 dark:bg-slate-800 text-[#161622] dark:text-slate-200 border-[#161622]/15 dark:border-white/10 hover:bg-white dark:hover:bg-slate-700'
          }`}
        >
          All Categories ({tasks.length})
        </button>

        {Object.entries(CATEGORY_INFO).map(([key, cat]) => {
          const count = categoryCounts[key] || 0;
          const isSelected = selectedCategory === key;
          return (
            <button
              key={key}
              onClick={() => setSelectedCategory(key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap border flex items-center gap-1.5 shadow-xs ${
                isSelected
                  ? `${cat.bg} ${cat.darkBg} border-indigo-500/80 backdrop-blur-md`
                  : 'bg-white/80 dark:bg-slate-800 text-[#161622] dark:text-slate-200 border-[#161622]/15 dark:border-white/10 hover:bg-white dark:hover:bg-slate-700'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }}></span>
              <span>{cat.label}</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#161622]/10 dark:bg-white/20 text-[#161622] dark:text-slate-100">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Task List (Drag and Drop Container) */}
      <div className="space-y-2.5">
        {sortedTasks.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-2xl glass-panel shadow-xs border border-dashed border-slate-300/80 dark:border-slate-700/80">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-3 border border-indigo-200/60 dark:border-indigo-800/60 backdrop-blur-xs">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
              No tasks found for this view
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1 mb-4">
              {searchQuery || selectedCategory !== 'all' || selectedPriority !== 'all'
                ? 'Try clearing filters or search terms.'
                : 'Start your productive day by adding your first task or applying automated routines.'}
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => onOpenNewTaskModal()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition shadow-md shadow-indigo-600/20"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Task</span>
              </button>
              {routinesAvailableCount > 0 && (
                <button
                  onClick={onApplyRoutines}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-50/80 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 transition backdrop-blur-xs"
                >
                  <Zap className="w-4 h-4" />
                  <span>Apply Daily Routines</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          sortedTasks.map((task, idx) => (
            <TaskCard
              key={task.id}
              task={task}
              index={idx}
              totalTasks={sortedTasks.length}
              onToggleComplete={onToggleComplete}
              onUpdateTask={onUpdateTask}
              onDeleteTask={onDeleteTask}
              onOpenEditModal={onOpenEditModal}
              onOpenShareModal={onOpenShareModal}
              onOpenAlertModal={onOpenAlertModal}
              onMoveUp={handleMoveUp}
              onMoveDown={handleMoveDown}
              onDragStart={handleDragStart}
              onDragEnter={handleDragEnter}
              onDragEnd={handleDragEnd}
              isDraggingThis={draggingIdx === idx}
              currentDate={currentDate}
            />
          ))
        )}
      </div>

      {/* Footer Schedule Summary */}
      {tasks.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-[#161622]/15 dark:border-white/10 text-xs text-[#161622] dark:text-slate-200 shadow-xs">
          <div className="flex items-center gap-3">
            <span>Total Planned: <strong className="text-[#161622] dark:text-white font-bold">{formatMinutes(totalMinutes)}</strong></span>
            <span>•</span>
            <span>Focus Time Spent: <strong className="text-indigo-700 dark:text-indigo-300 font-bold">{formatMinutes(actualMinutes)}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[#161622]/70 dark:text-slate-400 font-medium">
              💡 Tip: Click on any timer icon to track real-time focus execution
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
