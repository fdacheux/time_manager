import React from 'react';
import { 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Moon, 
  Sun, 
  Plus, 
  Sparkles, 
  Share2, 
  BarChart3, 
  ListTodo, 
  Repeat, 
  Bell, 
  CalendarDays,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { formatMinutes } from '../utils/helpers';

interface HeaderProps {
  currentDate: string;
  onDateChange: (newDate: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  activeTab: 'planner' | 'routines' | 'analytics' | 'alerts' | 'share';
  onTabChange: (tab: 'planner' | 'routines' | 'analytics' | 'alerts' | 'share') => void;
  onOpenNewTaskModal: () => void;
  onOpenCalendarSync: () => void;
  completedTasksCount: number;
  totalTasksCount: number;
  totalPlannedMinutes: number;
  balanceScore: number;
  pendingAlertsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentDate,
  onDateChange,
  isDarkMode,
  onToggleDarkMode,
  activeTab,
  onTabChange,
  onOpenNewTaskModal,
  onOpenCalendarSync,
  completedTasksCount,
  totalTasksCount,
  totalPlannedMinutes,
  balanceScore,
  pendingAlertsCount,
}) => {
  const handlePrevDay = () => {
    const d = new Date(currentDate + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    onDateChange(`${y}-${m}-${day}`);
  };

  const handleNextDay = () => {
    const d = new Date(currentDate + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    onDateChange(`${y}-${m}-${day}`);
  };

  const handleTodayClick = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    onDateChange(`${y}-${m}-${day}`);
  };

  const formattedDisplayDate = React.useMemo(() => {
    try {
      const d = new Date(currentDate + 'T00:00:00');
      return d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return currentDate;
    }
  }, [currentDate]);

  const isToday = React.useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return currentDate === `${y}-${m}-${day}`;
  }, [currentDate]);

  return (
    <header className="sticky top-0 z-30 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border-b border-white/50 dark:border-white/10 transition-colors shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Branding & Primary Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between py-3 gap-3">
          
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-blue-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Daily Time Manager
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 backdrop-blur-xs">
                  <Sparkles className="w-3 h-3 mr-1 text-emerald-500" />
                  Home & Balance
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Effortless daily routines, drag-and-drop prioritization & mindful living
              </p>
            </div>
          </div>

          {/* Date Selector and Quick Metrics */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Date Navigator */}
            <div className="inline-flex items-center glass-input rounded-xl p-1 shadow-xs">
              <button
                id="btn-prev-day"
                onClick={handlePrevDay}
                aria-label="Previous day"
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-600 hover:bg-white/80 dark:hover:bg-white/10 hover:text-indigo-300 dark:hover:text-indigo-300 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <div className="flex items-center gap-1.5 px-2">
                <Calendar className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-800">
                  {formattedDisplayDate}
                </span>
              </div>

              <button
                id="btn-next-day"
                onClick={handleNextDay}
                aria-label="Next day"
                className="p-1.5 rounded-lg text-slate-600 dark:text-slate-600 hover:bg-white/80 dark:hover:bg-white/10 hover:text-indigo-300 dark:hover:text-indigo-300 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {!isToday && (
                <button
                  id="btn-today"
                  onClick={handleTodayClick}
                  className="ml-1 text-xs font-semibold px-2 py-1 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs transition"
                >
                  Today
                </button>
              )}
            </div>

            {/* Daily Balance Pill */}
            <div 
              title="Daily Lifestyle Balance Score based on work, chores, and wellness ratio"
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-card text-indigo-900 dark:text-indigo-100 shadow-xs"
            >
              <div className="relative w-4 h-4 flex items-center justify-center">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              <span className="text-xs font-medium">
                Balance: <strong className="font-bold text-indigo-600 dark:text-indigo-400">{balanceScore}%</strong>
              </span>
            </div>

            {/* Quick Time & Completion Pill */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl glass-card shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span className="text-xs ">
                <strong>{completedTasksCount}</strong>/{totalTasksCount} done
              </span>
              <span className="">|</span>
              <Clock className="w-3.5 h-3.5" />
              <span className="text-xs ">
                {formatMinutes(totalPlannedMinutes)}
              </span>
            </div>

            {/* Sync Calendar Button */}
            <button
              id="btn-header-sync-cal"
              onClick={onOpenCalendarSync}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium glass-card hover:bg-white/80 dark:hover:bg-white/10 text-slate-100 dark:text-slate-700 transition shadow-xs cursor-pointer"
              title="Sync schedule with Google Calendar, Apple Calendar, or Outlook (.ics)"
            >
              <CalendarDays className="w-3.5 h-3.5 text-blue-500" />
             <div className="calendar-sync-style"><span className="hidden sm:inline">Sync</span> Calendar</div>
            </button>

            {/* Dark Mode Toggle */}
            <button
              id="btn-toggle-dark-mode"
              onClick={onToggleDarkMode}
              aria-label="Toggle dark mode"
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 glass-card hover:bg-white/80 dark:hover:bg-white/10 transition shadow-xs cursor-pointer"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-800" />}
            </button>

            {/* Create New Task Button */}
            <button
              id="btn-header-add-task"
              onClick={onOpenNewTaskModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 hover:shadow-lg transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Task</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex items-center overflow-x-auto no-scrollbar gap-1.5 pt-1.5 pb-2.5 border-t border-white/30 dark:border-white/5">
          <button
            id="tab-planner"
            onClick={() => onTabChange('planner')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition whitespace-nowrap ${
              activeTab === 'planner'
                ? 'bg-white/90 dark:bg-white/15 text-indigo-600 dark:text-white font-semibold shadow-xs border border-white/80 dark:border-white/20 backdrop-blur-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/40 dark:hover:bg-white/5'
            }`}
          >
            <ListTodo className="w-4 h-4" />
            <span>Daily Planner</span>
            <span className="px-1.5 py-0.2 rounded-full text-[11px] bg-slate-200/80 dark:bg-slate-700/80 text-slate-700 dark:text-slate-300">
              {totalTasksCount}
            </span>
          </button>

          <button
            id="tab-routines"
            onClick={() => onTabChange('routines')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition whitespace-nowrap ${
              activeTab === 'routines'
                ? 'bg-white/90 dark:bg-white/15 text-indigo-600 dark:text-white font-semibold shadow-xs border border-white/80 dark:border-white/20 backdrop-blur-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/40 dark:hover:bg-white/5'
            }`}
          >
            <Repeat className="w-4 h-4" />
            <span>Automated Routines</span>
            <span className="px-1.5 py-0.2 rounded-full text-[11px] bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 font-semibold">
              Auto
            </span>
          </button>

          <button
            id="tab-analytics"
            onClick={() => onTabChange('analytics')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition whitespace-nowrap ${
              activeTab === 'analytics'
                ? 'bg-white/90 dark:bg-white/15 text-indigo-600 dark:text-white font-semibold shadow-xs border border-white/80 dark:border-white/20 backdrop-blur-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/40 dark:hover:bg-white/5'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Progress Analytics</span>
          </button>

          <button
            id="tab-alerts"
            onClick={() => onTabChange('alerts')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition whitespace-nowrap ${
              activeTab === 'alerts'
                ? 'bg-white/90 dark:bg-white/15 text-indigo-600 dark:text-white font-semibold shadow-xs border border-white/80 dark:border-white/20 backdrop-blur-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/40 dark:hover:bg-white/5'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Alerts & Reminders</span>
            {pendingAlertsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[11px] bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/20 font-semibold">
                {pendingAlertsCount}
              </span>
            )}
          </button>

          <button
            id="tab-share"
            onClick={() => onTabChange('share')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition whitespace-nowrap ${
              activeTab === 'share'
                ? 'bg-white/90 dark:bg-white/15 text-indigo-600 dark:text-white font-semibold shadow-xs border border-white/80 dark:border-white/20 backdrop-blur-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/40 dark:hover:bg-white/5'
            }`}
          >
            <Share2 className="w-4 h-4" />
            <span>Share & Invitations</span>
          </button>
        </div>
      </div>
    </header>
  );
};
