import React from 'react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip as RechartsTooltip, 
  Legend, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  AreaChart, 
  Area 
} from 'recharts';
import { 
  BarChart3, 
  PieChart as PieIcon, 
  TrendingUp, 
  Clock, 
  Sparkles, 
  CheckCircle2, 
  Flame, 
  Heart, 
  Award, 
  Compass, 
  Calendar,
  AlertCircle,
  Lightbulb
} from 'lucide-react';
import { Task, TaskCategory } from '../types';
import { CATEGORY_INFO, formatMinutes } from '../utils/helpers';

interface AnalyticsDashboardProps {
  tasks: Task[];
  currentDate: string;
  isDarkMode: boolean;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  tasks,
  currentDate,
  isDarkMode,
}) => {
  // Category breakdown for Donut Chart
  const categoryData = React.useMemo(() => {
    const map: Record<string, { name: string; value: number; color: string; count: number }> = {};
    
    tasks.forEach(t => {
      const catKey = t.category;
      const meta = CATEGORY_INFO[catKey] || CATEGORY_INFO.personal;
      if (!map[catKey]) {
        map[catKey] = {
          name: meta.label,
          value: 0,
          color: meta.color,
          count: 0
        };
      }
      map[catKey].value += (t.estimatedMinutes || 30);
      map[catKey].count += 1;
    });

    return Object.values(map).filter(d => d.value > 0);
  }, [tasks]);

  // Planned vs Actual Bar Chart Data
  const plannedVsActualData = React.useMemo(() => {
    return tasks.slice(0, 8).map(t => ({
      name: t.title.length > 18 ? t.title.substring(0, 16) + '...' : t.title,
      planned: t.estimatedMinutes || 0,
      actual: t.actualMinutesSpent > 0 ? t.actualMinutesSpent : (t.completed ? t.estimatedMinutes : 0),
    }));
  }, [tasks]);

  // 7-day Historical Trend simulation
  const trendData = React.useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map((day, i) => {
      const isToday = i === 3; // simulated middle
      const completed = isToday ? tasks.filter(t => t.completed).length : Math.floor(4 + (i * 1.3) % 4);
      const total = isToday ? tasks.length : 7;
      const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        day,
        completed,
        total,
        percent,
      };
    });
  }, [tasks]);

  // Balance Score Calculation
  const balanceMetrics = React.useMemo(() => {
    const totalMins = tasks.reduce((sum, t) => sum + (t.estimatedMinutes || 0), 0);
    const workMins = tasks.filter(t => t.category === 'work').reduce((sum, t) => sum + t.estimatedMinutes, 0);
    const wellnessMins = tasks.filter(t => ['wellness', 'fitness', 'rest'].includes(t.category)).reduce((sum, t) => sum + t.estimatedMinutes, 0);
    const homeMins = tasks.filter(t => ['home', 'chores', 'family'].includes(t.category)).reduce((sum, t) => sum + t.estimatedMinutes, 0);
    
    // Balance algorithm: penalize if work is > 65% or wellness is < 15%
    let score = 85;
    if (totalMins > 0) {
      const workRatio = workMins / totalMins;
      const wellnessRatio = wellnessMins / totalMins;
      if (workRatio > 0.6) score -= 20;
      if (wellnessRatio >= 0.2) score += 10;
      if (wellnessRatio < 0.1) score -= 15;
      if (homeMins > 0) score += 5;
    }
    const finalScore = Math.min(100, Math.max(40, score));

    return {
      score: finalScore,
      totalMins,
      workMins,
      wellnessMins,
      homeMins,
      workPercent: totalMins > 0 ? Math.round((workMins / totalMins) * 100) : 0,
      wellnessPercent: totalMins > 0 ? Math.round((wellnessMins / totalMins) * 100) : 0,
      homePercent: totalMins > 0 ? Math.round((homeMins / totalMins) * 100) : 0,
    };
  }, [tasks]);

  const completedCount = tasks.filter(t => t.completed).length;
  const completionRate = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const tooltipBg = isDarkMode ? '#1e293b' : '#ffffff';
  const tooltipTextColor = isDarkMode ? '#f8fafc' : '#0f172a';
  const gridColor = isDarkMode ? '#334155' : '#e2e8f0';

  return (
    <div className="space-y-6">
      
      {/* Top Overview KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Balance Score Card */}
        <div className="glass-panel p-5 rounded-2xl shadow-lg shadow-black/5 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Lifestyle Balance Score</span>
            <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 backdrop-blur-xs">
              <Compass className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-3">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {balanceMetrics.score}
            </span>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">/ 100</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {balanceMetrics.score >= 80 ? '🌿 Harmonious & Balanced' : '⚠️ Heavy work load, add self-care'}
          </p>
        </div>

        {/* Completion Rate */}
        <div className="glass-panel p-5 rounded-2xl shadow-lg shadow-black/5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Daily Completion</span>
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 backdrop-blur-xs">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-3">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {completionRate}%
            </span>
            <span className="text-xs text-slate-400">({completedCount}/{tasks.length})</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {tasks.length - completedCount} tasks remaining today
          </p>
        </div>

        {/* Time Planned */}
        <div className="glass-panel p-5 rounded-2xl shadow-lg shadow-black/5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Planned Schedule</span>
            <div className="p-2 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 backdrop-blur-xs">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-3">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {formatMinutes(balanceMetrics.totalMins)}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Across {categoryData.length} lifestyle domains
          </p>
        </div>

        {/* Current Active Streak */}
        <div className="glass-panel p-5 rounded-2xl shadow-lg shadow-black/5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Habit Consistency</span>
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 backdrop-blur-xs">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-3">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              6 Days
            </span>
            <span className="text-xs font-bold text-amber-500">🔥 On Fire</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Consistent daily time planning
          </p>
        </div>
      </div>

      {/* Charts Row: Category Donut & Planned vs Actual */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Lifestyle Domain Breakdown (Donut Chart) */}
        <div className="glass-panel p-5 sm:p-6 rounded-2xl shadow-lg shadow-black/5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Lifestyle Category Allocation
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Time distribution across home, work, self-care & health
              </p>
            </div>
            <div className="p-2 rounded-xl glass-card text-slate-600 dark:text-slate-300">
              <PieIcon className="w-4 h-4" />
            </div>
          </div>

          <div className="h-64 w-full">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    formatter={(val: number) => [`${formatMinutes(val)} (${Math.round((val / balanceMetrics.totalMins) * 100)}%)`, 'Allocated']}
                    contentStyle={{ backgroundColor: tooltipBg, color: tooltipTextColor, borderRadius: '16px', border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(16px)', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No tasks available to chart
              </div>
            )}
          </div>

          {/* Breakdown Pills */}
          <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/40 dark:border-white/10 text-center">
            <div className="p-2.5 rounded-2xl bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 backdrop-blur-xs">
              <div className="text-[11px] font-medium">Work / Focus</div>
              <div className="text-sm font-bold mt-0.5">{balanceMetrics.workPercent}%</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 backdrop-blur-xs">
              <div className="text-[11px] font-medium">Wellness / Rest</div>
              <div className="text-sm font-bold mt-0.5">{balanceMetrics.wellnessPercent}%</div>
            </div>
            <div className="p-2.5 rounded-2xl bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/20 backdrop-blur-xs">
              <div className="text-[11px] font-medium">Home & Family</div>
              <div className="text-sm font-bold mt-0.5">{balanceMetrics.homePercent}%</div>
            </div>
          </div>
        </div>

        {/* Planned vs Actual Duration Bar Chart */}
        <div className="glass-panel p-5 sm:p-6 rounded-2xl shadow-lg shadow-black/5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Planned vs Actual Time Spent
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Compare estimated duration against logged stopwatch time (minutes)
              </p>
            </div>
            <div className="p-2 rounded-xl glass-card text-slate-600 dark:text-slate-300">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>

          <div className="h-64 w-full">
            {plannedVsActualData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={plannedVsActualData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: isDarkMode ? '#94a3b8' : '#64748b' }} angle={-15} textAnchor="end" />
                  <YAxis tick={{ fontSize: 11, fill: isDarkMode ? '#94a3b8' : '#64748b' }} />
                  <RechartsTooltip 
                    formatter={(val: number) => [`${val} min`, '']}
                    contentStyle={{ backgroundColor: tooltipBg, color: tooltipTextColor, borderRadius: '16px', border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(16px)' }}
                  />
                  <Bar dataKey="planned" name="Estimated (min)" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="actual" name="Logged Actual (min)" fill="#10b981" radius={[6, 6, 0, 0]} />
                  <Legend />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Add tasks to visualize time comparison
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-white/40 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              Real focus logs calibrate future automated routine suggestions for peak accuracy.
            </span>
          </div>
        </div>
      </div>

      {/* 7-Day Consistency Trend Area Chart */}
      <div className="glass-panel p-5 sm:p-6 rounded-2xl shadow-lg shadow-black/5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              7-Day Completion & Productivity Trend
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Weekly momentum and daily habit consistency
            </p>
          </div>
          <div className="p-2 rounded-xl glass-card text-slate-600 dark:text-slate-300">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPercent" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: isDarkMode ? '#94a3b8' : '#64748b' }} />
              <YAxis tick={{ fontSize: 12, fill: isDarkMode ? '#94a3b8' : '#64748b' }} domain={[0, 100]} />
              <RechartsTooltip 
                formatter={(val: number) => [`${val}% completion`, 'Rate']}
                contentStyle={{ backgroundColor: tooltipBg, color: tooltipTextColor, borderRadius: '16px', border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(16px)' }}
              />
              <Area type="monotone" dataKey="percent" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorPercent)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Smart Lifestyle Guidance & Recommendations */}
      <div className="glass-panel rounded-3xl p-6 shadow-xl relative overflow-hidden border border-white/60 dark:border-white/10">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Personalized Lifestyle & Time Balance Insights
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="p-4 rounded-2xl glass-card">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-1.5">
              <Heart className="w-4 h-4" />
              <span>Self-Care & Wellness</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {balanceMetrics.wellnessMins >= 45 
                ? "Excellent job dedicating over 45 minutes to mindfulness and movement today! This directly reduces mental fatigue."
                : "You have less than 30 mins dedicated to wellness. Consider adding a quick 15-min stretch or evening reading routine."}
            </p>
          </div>

          <div className="p-4 rounded-2xl glass-card">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1.5">
              <Clock className="w-4 h-4" />
              <span>Deep Work Pacing</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Prioritize your high-priority items in morning blocks (09:00 - 12:00) when focus energy is naturally at its peak.
            </p>
          </div>

          <div className="p-4 rounded-2xl glass-card">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 mb-1.5">
              <Award className="w-4 h-4" />
              <span>Chore Batching</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Batching home tidy-ups into a dedicated 20-minute afternoon session prevents context-switching and clutter accumulation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
