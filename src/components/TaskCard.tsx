import React, { useState, useEffect } from 'react';
import { 
  GripVertical, 
  Check, 
  Clock, 
  Play, 
  Pause, 
  RotateCcw, 
  Bell, 
  Share2, 
  CalendarPlus, 
  MoreHorizontal, 
  Trash2, 
  Edit3, 
  ArrowUp, 
  ArrowDown, 
  Sparkles,
  Mail,
  Smartphone,
  CheckCircle2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Task, PriorityLevel } from '../types';
import { CATEGORY_INFO, PRIORITY_INFO, formatMinutes, playNotificationSound, getGoogleCalendarUrl } from '../utils/helpers';

interface TaskCardProps {
  task: Task;
  index: number;
  totalTasks: number;
  onToggleComplete: (taskId: string) => void;
  onUpdateTask: (updatedTask: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onOpenEditModal: (task: Task) => void;
  onOpenShareModal: (task: Task) => void;
  onOpenAlertModal: (task: Task) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, index: number) => void;
  onDragEnter: (e: React.DragEvent<HTMLDivElement>, index: number) => void;
  onDragEnd: (e: React.DragEvent<HTMLDivElement>) => void;
  isDraggingThis: boolean;
  currentDate: string;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  index,
  totalTasks,
  onToggleComplete,
  onUpdateTask,
  onDeleteTask,
  onOpenEditModal,
  onOpenShareModal,
  onOpenAlertModal,
  onMoveUp,
  onMoveDown,
  onDragStart,
  onDragEnter,
  onDragEnd,
  isDraggingThis,
  currentDate,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(task.actualMinutesSpent * 60);
  const [isTimerActive, setIsTimerActive] = useState<boolean>(task.isTimerRunning || false);

  // Live timer interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerActive) {
      interval = setInterval(() => {
        setElapsedSeconds(prev => {
          const next = prev + 1;
          if (next % 60 === 0) {
            // Update actual minutes in background
            onUpdateTask({
              ...task,
              actualMinutesSpent: Math.round(next / 60),
              isTimerRunning: true,
            });
          }
          return next;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerActive, task, onUpdateTask]);

  const toggleTimer = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextState = !isTimerActive;
    setIsTimerActive(nextState);
    if (!nextState) {
      // stopped timer
      onUpdateTask({
        ...task,
        actualMinutesSpent: Math.max(1, Math.round(elapsedSeconds / 60)),
        isTimerRunning: false,
      });
    } else {
      playNotificationSound();
      onUpdateTask({
        ...task,
        isTimerRunning: true,
      });
    }
  };

  const resetTimer = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsTimerActive(false);
    setElapsedSeconds(0);
    onUpdateTask({
      ...task,
      actualMinutesSpent: 0,
      isTimerRunning: false,
    });
  };

  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!task.completed) {
      // celebratory sound and confetti
      playNotificationSound();
      try {
        confetti({
          particleCount: 45,
          spread: 60,
          origin: { y: 0.75 },
          colors: ['#10b981', '#6366f1', '#f59e0b', '#3b82f6']
        });
      } catch {
        // confetti fallback
      }
    }
    onToggleComplete(task.id);
  };

  const categoryMeta = CATEGORY_INFO[task.category] || CATEGORY_INFO.personal;
  const priorityMeta = PRIORITY_INFO[task.priority] || PRIORITY_INFO.medium;

  const timerDisplay = React.useMemo(() => {
    const mins = Math.floor(elapsedSeconds / 60);
    const secs = elapsedSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [elapsedSeconds]);

  const handlePriorityChange = (newPriority: PriorityLevel) => {
    onUpdateTask({
      ...task,
      priority: newPriority,
    });
    setShowMenu(false);
  };

  return (
    <div
      id={`task-item-${task.id}`}
      draggable
      onDragStart={(e) => onDragStart(e, index)}
      onDragEnter={(e) => onDragEnter(e, index)}
      onDragEnd={onDragEnd}
      onDragOver={(e) => e.preventDefault()}
      className={`group relative rounded-2xl border transition-all duration-200 ${
        isDraggingThis
          ? 'opacity-40 scale-[0.98] border-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/40 shadow-inner'
          : task.completed
          ? 'bg-white/40 dark:bg-slate-900/30 backdrop-blur-md border-white/40 dark:border-white/5 opacity-75'
          : 'glass-card shadow-sm border-[#161622]/20 dark:border-white/15 hover:shadow-md hover:border-[#161622]/35 dark:hover:border-white/30'
      }`}
    >
      <div className="p-3.5 sm:p-4 flex items-start gap-3">
        
        {/* Drag Handle & Reorder buttons */}
        <div className="flex flex-col items-center justify-center pt-0.5 select-none">
          <div 
            title="Drag to rearrange priority order"
            className="cursor-grab active:cursor-grabbing p-1 rounded-lg hover:bg-[#161622]/20 dark:hover:bg-white/10 text-[#161622] dark:text-slate-100 transition"
          >
            <GripVertical className="w-4 h-4" />
          </div>
          
          <div className="flex flex-col gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              disabled={index === 0}
              onClick={(e) => { e.stopPropagation(); onMoveUp(index); }}
              title="Move up in priority"
              aria-label="Move task up"
              className="p-0.5 rounded text-[#161622] dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 disabled:opacity-20 transition"
            >
              <ArrowUp className="w-3 h-3 stroke-[2.5]" />
            </button>
            <button
              disabled={index === totalTasks - 1}
              onClick={(e) => { e.stopPropagation(); onMoveDown(index); }}
              title="Move down in priority"
              aria-label="Move task down"
              className="p-0.5 rounded text-[#161622] dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 disabled:opacity-20 transition"
            >
              <ArrowDown className="w-3 h-3 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Checkbox */}
        <button
          id={`btn-complete-task-${task.id}`}
          onClick={handleCheckboxClick}
          aria-label={task.completed ? 'Mark task as incomplete' : 'Mark task as completed'}
          className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
            task.completed
              ? 'bg-emerald-500 text-white shadow-xs'
              : 'border-2 border-[#161622]/60 dark:border-slate-400 hover:border-emerald-600 dark:hover:border-emerald-400 bg-white dark:bg-slate-800 backdrop-blur-xs shadow-xs'
          }`}
        >
          {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </button>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          
          {/* Top Line: Title and Priority Tag */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 
                className={`text-sm sm:text-base font-bold transition tracking-tight ${
                  task.completed 
                    ? 'line-through text-slate-400 dark:text-slate-500 font-normal' 
                    : 'text-[#161622] dark:text-slate-50'
                }`}
              >
                {task.title}
              </h3>

              {task.routineId && (
                <span 
                  title="Automated routine item"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-purple-100/90 text-[#161622] dark:text-purple-700 border border-purple-300/80 dark:border-purple-700 backdrop-blur-xs"
                >
                  <Sparkles className="w-3 h-3 text-purple-700 dark:text-purple-700" />
                  Routine
                </span>
              )}
            </div>

            {/* Priority Badge */}
            <div className="flex items-center gap-1.5">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border backdrop-blur-xs shadow-xs ${priorityMeta.badge}`}>
                <span className={`w-2 h-2 rounded-full ${priorityMeta.dot}`}></span>
                {priorityMeta.label}
              </span>
            </div>
          </div>

          {/* Description (if present) */}
          {task.description && (
            <p className="text-xs text-[#161622]/90 dark:text-slate-50 font-medium mb-2.5 line-clamp-2">
              {task.description}
            </p>
          )}

          {/* Bottom Row: Metadata Tags, Live Timer, Alerts & Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            
            {/* Metadata Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Category Pill */}
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold border backdrop-blur-xs shadow-xs ${categoryMeta.bg} ${categoryMeta.darkBg}`}>
                {categoryMeta.label}
              </span>

              {/* Scheduled Time */}
              {task.scheduledTime && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-white/90 dark:bg-slate-800 border border-[#161622]/20 dark:border-white/20 text-[#161622] dark:text-white shadow-xs">
                  <Clock className="w-3.5 h-3.5 text-[#161622] dark:text-slate-300" />
                  {task.scheduledTime}
                </span>
              )}

              {/* Estimated Duration */}
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold text-[#161622] dark:text-white bg-white/90 dark:bg-slate-800 border border-[#161622]/20 dark:border-white/20 shadow-xs backdrop-blur-xs">
                <span>Est: {formatMinutes(task.estimatedMinutes)}</span>
              </span>

              {/* Alerts indicator */}
              {task.alerts && task.alerts.length > 0 && (
                <button
                  onClick={() => onOpenAlertModal(task)}
                  title={`${task.alerts.length} reminder alert(s) scheduled`}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-amber-100/90 text-[#161622] dark:text-amber-600 border border-amber-300/80 dark:border-amber-700 hover:bg-amber-200/90 transition backdrop-blur-xs shadow-xs"
                >
                  <Bell className="w-3.5 h-3.5 text-amber-600 dark:text-amber-600" />
                  <span>{task.alerts.length} alert{task.alerts.length > 1 ? 's' : ''}</span>
                </button>
              )}

              {/* Assignee / Shared info */}
              {task.assignee && !task.assignee.isSelf && (
                <span 
                  title={`Assigned to ${task.assignee.name} (${task.assignee.email})`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100/90 text-[#161622] dark:text-blue-700 border border-blue-300/80 dark:border-blue-700 backdrop-blur-xs shadow-xs"
                >
                  <span 
                    className="w-2 h-2 rounded-full" 
                    style={{ backgroundColor: task.assignee.avatarColor || '#3b82f6' }}
                  ></span>
                  {task.assignee.name}
                </span>
              )}
            </div>

            {/* Live Focus Timer & Action Bar */}
            <div className="flex items-center gap-1.5 ml-auto">
              
              {/* Task Focus Timer */}
              <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-mono border transition backdrop-blur-md shadow-xs ${
                isTimerActive 
                  ? 'bg-emerald-500/20 border-emerald-500 dark:border-emerald-500 text-emerald-950 dark:text-emerald-200 animate-pulse font-bold'
                  : elapsedSeconds > 0
                  ? 'bg-white/95 dark:bg-slate-800 border-[#161622]/25 dark:border-white/20 text-[#161622] dark:text-white font-bold'
                  : 'bg-white/90 dark:bg-slate-800 border-[#161622]/20 dark:border-white/20 text-[#161622] dark:text-white font-bold'
              }`}>
                <button
                  onClick={toggleTimer}
                  title={isTimerActive ? 'Pause focus timer' : 'Start focus timer'}
                  aria-label={isTimerActive ? 'Pause timer' : 'Start timer'}
                  className="hover:scale-110 transition flex items-center justify-center"
                >
                  {isTimerActive ? (
                    <Pause className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 stroke-[2.5]" />
                  ) : (
                    <Play className="w-3.5 h-3.5 text-[#161622] dark:text-white fill-[#161622] dark:fill-white" />
                  )}
                </button>
                <span>{timerDisplay}</span>
                {elapsedSeconds > 0 && !isTimerActive && (
                  <button
                    onClick={resetTimer}
                    title="Reset logged time"
                    aria-label="Reset timer"
                    className="text-[#161622] dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition ml-0.5"
                  >
                    <RotateCcw className="w-3 h-3 stroke-[2.5]" />
                  </button>
                )}
              </div>

              {/* Quick Add to Google Calendar */}
              <a
                href={getGoogleCalendarUrl(task, currentDate)}
                target="_blank"
                rel="noreferrer"
                title="Add event directly to Google Calendar"
                className="p-1.5 rounded-xl text-[#161622] dark:text-slate-100 bg-white/90 dark:bg-slate-800 border border-[#161622]/20 dark:border-white/20 hover:bg-[#161622] hover:text-white dark:hover:bg-white dark:hover:text-[#161622] transition shadow-xs"
              >
                <CalendarPlus className="w-3.5 h-3.5 stroke-[2.2]" />
              </a>

              {/* Share Button */}
              <button
                onClick={() => onOpenShareModal(task)}
                title="Share task or send invitation reminder"
                className="p-1.5 rounded-xl text-[#161622] dark:text-slate-100 bg-white/90 dark:bg-slate-800 border border-[#161622]/20 dark:border-white/20 hover:bg-[#161622] hover:text-white dark:hover:bg-white dark:hover:text-[#161622] transition shadow-xs"
              >
                <Share2 className="w-3.5 h-3.5 stroke-[2.2]" />
              </button>

              {/* Edit Button */}
              <button
                onClick={() => onOpenEditModal(task)}
                title="Edit task details"
                className="p-1.5 rounded-xl text-[#161622] dark:text-slate-100 bg-white/90 dark:bg-slate-800 border border-[#161622]/20 dark:border-white/20 hover:bg-[#161622] hover:text-white dark:hover:bg-white dark:hover:text-[#161622] transition shadow-xs"
              >
                <Edit3 className="w-3.5 h-3.5 stroke-[2.2]" />
              </button>

              {/* More / Priority dropdown */}
              <div className="relative">
                <button
                  onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
                  title="More actions"
                  className="p-1.5 rounded-xl text-[#161622] dark:text-slate-100 bg-white/90 dark:bg-slate-800 border border-[#161622]/20 dark:border-white/20 hover:bg-[#161622] hover:text-white dark:hover:bg-white dark:hover:text-[#161622] transition shadow-xs"
                >
                  <MoreHorizontal className="w-3.5 h-3.5 stroke-[2.2]" />
                </button>

                {showMenu && (
                  <div 
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 bottom-full mb-1 z-30 w-48 rounded-2xl glass-modal shadow-2xl p-1.5 text-xs text-[#161622] dark:text-slate-100 border border-[#161622]/20 dark:border-white/15"
                  >
                    <div className="px-2 py-1 text-[11px] font-bold text-[#161622] dark:text-slate-300 uppercase tracking-wider">
                      Set Priority
                    </div>
                    <button
                      onClick={() => handlePriorityChange('urgent')}
                      className="w-full flex items-center justify-between px-2 py-1.5 rounded-xl hover:bg-rose-500/20 text-[#161622] dark:text-slate-100 font-semibold transition"
                    >
                      <span>🔴 Urgent</span>
                      {task.priority === 'urgent' && <Check className="w-3 h-3 text-[#161622] dark:text-white stroke-[3]" />}
                    </button>
                    <button
                      onClick={() => handlePriorityChange('high')}
                      className="w-full flex items-center justify-between px-2 py-1.5 rounded-xl hover:bg-orange-500/20 text-[#161622] dark:text-slate-100 font-semibold transition"
                    >
                      <span>🟠 High</span>
                      {task.priority === 'high' && <Check className="w-3 h-3 text-[#161622] dark:text-white stroke-[3]" />}
                    </button>
                    <button
                      onClick={() => handlePriorityChange('medium')}
                      className="w-full flex items-center justify-between px-2 py-1.5 rounded-xl hover:bg-sky-500/20 text-[#161622] dark:text-slate-100 font-semibold transition"
                    >
                      <span>🔵 Medium</span>
                      {task.priority === 'medium' && <Check className="w-3 h-3 text-[#161622] dark:text-white stroke-[3]" />}
                    </button>
                    <button
                      onClick={() => handlePriorityChange('low')}
                      className="w-full flex items-center justify-between px-2 py-1.5 rounded-xl hover:bg-emerald-500/20 text-[#161622] dark:text-slate-100 font-semibold transition"
                    >
                      <span>🟢 Low</span>
                      {task.priority === 'low' && <Check className="w-3 h-3 text-[#161622] dark:text-white stroke-[3]" />}
                    </button>

                    <div className="my-1 border-t border-[#161622]/15 dark:border-white/10"></div>

                    <button
                      onClick={() => { setShowMenu(false); onOpenAlertModal(task); }}
                      className="w-full flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-amber-500/20 text-[#161622] dark:text-slate-100 font-semibold transition"
                    >
                      <Bell className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Configure Alerts</span>
                    </button>

                    <button
                      onClick={() => { setShowMenu(false); onDeleteTask(task.id); }}
                      className="w-full flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-rose-500/20 text-rose-700 dark:text-rose-400 font-semibold transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Task</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
