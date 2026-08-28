import React, { useState } from 'react';
import { 
  X, 
  Calendar, 
  Download, 
  ExternalLink, 
  Copy, 
  Check, 
  CalendarDays, 
  Sparkles, 
  Clock, 
  Share2,
  FileSpreadsheet,
  CheckCircle2
} from 'lucide-react';
import { Task } from '../types';
import { downloadCalendarIcs, getGoogleCalendarUrl, formatMinutes, CATEGORY_INFO, sanitizeForCsv } from '../utils/helpers';

interface CalendarSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  currentDate: string;
}

export const CalendarSyncModal: React.FC<CalendarSyncModalProps> = ({
  isOpen,
  onClose,
  tasks,
  currentDate,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  if (!isOpen) return null;

  const handleDownloadIcs = () => {
    downloadCalendarIcs(tasks, currentDate);
  };

  const handleCopyWebCalUrl = () => {
    const fakeWebcal = `webcal://dailytimemanager.app/sync/feed/${currentDate}?auth=demo-token`;
    navigator.clipboard.writeText(fakeWebcal);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const handleCopyDailyAgenda = () => {
    const lines = [
      `📅 Daily Time Manager Agenda — ${currentDate}`,
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
      ...tasks.map(t => `• [${t.scheduledTime || 'Flex'}] ${t.completed ? '✅' : '⏳'} ${t.title} (${formatMinutes(t.estimatedMinutes)})`),
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
      `Total Planned Time: ${formatMinutes(tasks.reduce((sum, t) => sum + t.estimatedMinutes, 0))}`
    ];
    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 3000);
  };

  const handleExportCsv = () => {
    const headers = ['Title', 'Category', 'Priority', 'ScheduledTime', 'EstimatedMinutes', 'ActualMinutes', 'Completed', 'Assignee'];
    const rows = tasks.map(t => [
      sanitizeForCsv(t.title),
      sanitizeForCsv(t.category),
      sanitizeForCsv(t.priority),
      sanitizeForCsv(t.scheduledTime || ''),
      sanitizeForCsv(t.estimatedMinutes),
      sanitizeForCsv(t.actualMinutesSpent),
      sanitizeForCsv(t.completed ? 'Yes' : 'No'),
      sanitizeForCsv(t.assignee?.name || 'You')
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `Daily_Tasks_${currentDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold backdrop-blur-xs">
              <CalendarDays className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                External Calendar Integration & Sync
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Seamless sync with Google Calendar, Apple Calendar & Outlook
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

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto">
          
          {/* Quick Action 1: Universal .ICS Download */}
          <div className="p-4.5 rounded-2xl glass-panel shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-blue-500/20">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Download Universal .ICS Calendar File
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/20 text-blue-800 dark:text-blue-300">
                  Universal
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Exports all {tasks.length} tasks for {currentDate} with alarms, times & descriptions to Apple Calendar, Outlook, or Google Calendar.
              </p>
            </div>

            <button
              id="btn-download-ics"
              onClick={handleDownloadIcs}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/20 transition shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Download .ICS</span>
            </button>
          </div>

          {/* Individual Tasks Direct Google Calendar Links */}
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2">
              Add Individual Tasks to Google Calendar
            </h3>
            
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {tasks.map(task => (
                <div 
                  key={task.id}
                  className="p-2.5 rounded-2xl glass-panel flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="font-mono text-slate-500 dark:text-slate-300 shrink-0">{task.scheduledTime || '09:00'}</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">{task.title}</span>
                  </div>

                  <a
                    href={getGoogleCalendarUrl(task, currentDate)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-medium glass-card hover:bg-blue-500/20 text-blue-600 dark:text-blue-300 border border-blue-500/20 transition shrink-0"
                  >
                    <span>Add to GCal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Copy Agenda & CSV Export */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/40 dark:border-white/10">
            <button
              onClick={handleCopyDailyAgenda}
              className="p-3.5 rounded-2xl glass-panel hover:bg-white/80 dark:hover:bg-white/10 text-left transition flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">Copy Formatted Daily Agenda</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-300">Perfect for pasting into Slack, Notion, or WhatsApp</div>
              </div>
              {copiedSummary ? <Check className="w-4 h-4 text-emerald-500 shrink-0" /> : <Copy className="w-4 h-4 text-slate-400 shrink-0" />}
            </button>

            <button
              onClick={handleExportCsv}
              className="p-3.5 rounded-2xl glass-panel hover:bg-white/80 dark:hover:bg-white/10 text-left transition flex items-center justify-between"
            >
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">Export to CSV Spreadsheet</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-300">Structured backup for Excel or Google Sheets</div>
              </div>
              <FileSpreadsheet className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-white/40 dark:border-white/10 bg-white/20 dark:bg-white/5 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold glass-card text-slate-800 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-white/10 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
