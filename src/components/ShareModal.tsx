import React, { useState } from 'react';
import { 
  X, 
  Share2, 
  Mail, 
  Smartphone, 
  UserPlus, 
  Copy, 
  Check, 
  Send, 
  Sparkles, 
  Clock, 
  CheckCircle2,
  Users,
  Shield,
  QrCode,
  AlertCircle
} from 'lucide-react';
import { Task, ShareInvitation } from '../types';
import { formatMinutes, sanitizeInput, isValidEmail, isValidPhone } from '../utils/helpers';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTask?: Task | null;
  tasks: Task[];
  currentDate: string;
  invitations: ShareInvitation[];
  onSendInvitation: (invitation: ShareInvitation) => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  selectedTask,
  tasks,
  currentDate,
  invitations,
  onSendInvitation,
}) => {
  const [recipientEmail, setRecipientEmail] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [message, setMessage] = useState('');
  const [role, setRole] = useState<'assignee' | 'viewer' | 'collaborator'>('assignee');
  const [shareScope, setShareScope] = useState<'single' | 'all'>(selectedTask ? 'single' : 'all');
  const [copiedLink, setCopiedLink] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const targetTaskTitle = selectedTask ? selectedTask.title : 'Full Daily Schedule';

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = sanitizeInput(recipientEmail, 100);
    const cleanPhone = sanitizeInput(recipientPhone, 30);
    const cleanName = sanitizeInput(recipientName, 60);
    const cleanMsg = sanitizeInput(message, 500);

    if (!cleanEmail && !cleanPhone) {
      setErrorMessage('Please provide at least an email address or a phone number.');
      return;
    }

    if (cleanEmail && !isValidEmail(cleanEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (cleanPhone && !isValidPhone(cleanPhone)) {
      setErrorMessage('Please enter a valid phone number format.');
      return;
    }

    const newInvite: ShareInvitation = {
      id: `invite-${Date.now()}`,
      taskId: shareScope === 'single' && selectedTask ? selectedTask.id : undefined,
      taskTitle: shareScope === 'single' && selectedTask ? selectedTask.title : `Daily Schedule (${tasks.length} tasks)`,
      scheduleDate: currentDate,
      recipientEmail: cleanEmail,
      recipientPhone: cleanPhone || undefined,
      recipientName: cleanName || cleanEmail.split('@')[0] || 'Friend',
      message: cleanMsg || undefined,
      role,
      inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
      status: 'pending',
      sentAt: new Date().toISOString(),
    };

    onSendInvitation(newInvite);
    setSuccessToast(`Invitation & reminder sent to ${newInvite.recipientName}!`);
    setRecipientEmail('');
    setRecipientPhone('');
    setRecipientName('');
    setMessage('');
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const handleCopyShareLink = () => {
    const inviteLink = `https://dailytimemanager.app/shared/plan?date=${currentDate}&code=DTM-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    navigator.clipboard.writeText(inviteLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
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
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold backdrop-blur-xs">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Share Tasks & Send Invitations
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Delegate tasks to family/roommates or send reminders to non-users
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

        {/* Success Toast */}
        {successToast && (
          <div className="m-4 mb-0 p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 text-xs font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-2 backdrop-blur-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successToast}</span>
          </div>
        )}

        {/* Error Toast */}
        {errorMessage && (
          <div className="m-4 mb-0 p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/25 text-xs font-semibold text-rose-900 dark:text-rose-200 flex items-center gap-2 backdrop-blur-xs">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="p-6 space-y-5 overflow-y-auto">
          
          {/* Scope Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              What do you want to share?
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShareScope('single')}
                className={`p-3.5 rounded-2xl border text-left transition ${
                  shareScope === 'single'
                    ? 'border-indigo-500/80 bg-indigo-500/15 text-indigo-900 dark:text-indigo-200 ring-1 ring-indigo-500/50 shadow-xs'
                    : 'glass-card text-slate-700 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-white/10'
                }`}
              >
                <div className="text-xs font-bold truncate">
                  {selectedTask ? selectedTask.title : 'Selected Task'}
                </div>
                <div className="text-[11px] text-slate-500">Single task delegation</div>
              </button>

              <button
                type="button"
                onClick={() => setShareScope('all')}
                className={`p-3.5 rounded-2xl border text-left transition ${
                  shareScope === 'all'
                    ? 'border-indigo-500/80 bg-indigo-500/15 text-indigo-900 dark:text-indigo-200 ring-1 ring-indigo-500/50 shadow-xs'
                    : 'glass-card text-slate-700 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-white/10'
                }`}
              >
                <div className="text-xs font-bold">Full Daily Schedule</div>
                <div className="text-[11px] text-slate-500">{tasks.length} tasks for {currentDate}</div>
              </button>
            </div>
          </div>

          {/* Quick Copy Link Box */}
          <div className="p-3.5 rounded-2xl glass-card flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Direct Shareable Web Link
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                Non-users can view without needing to install the application
              </div>
            </div>

            <button
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold glass-card text-slate-700 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-white/10 transition shrink-0"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
            </button>
          </div>

          {/* Send Invitation Form */}
          <form onSubmit={handleSend} className="space-y-3.5 pt-2 border-t border-white/40 dark:border-white/10">
            <div className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Send Email / SMS Invitation & Reminder
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Recipient Name
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="e.g. Alex, Sarah, Partner"
                  className="w-full px-3 py-2 text-xs rounded-xl glass-input text-slate-950 font-medium placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Recipient Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'assignee' | 'viewer' | 'collaborator')}
                  className="w-full px-3 py-2 text-xs rounded-xl glass-input text-slate-950 font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
                >
                  <option value="assignee">Assignee (Responsible for completing task)</option>
                  <option value="viewer">Viewer (Can track schedule progress)</option>
                  <option value="collaborator">Collaborator (Can edit & complete tasks)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    maxLength={100}
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="alex.partner@gmail.com"
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl glass-input text-slate-950 font-medium placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Phone / SMS (Optional)
                </label>
                <div className="relative">
                  <Smartphone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    maxLength={30}
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                    placeholder="+1 (555) 019-2831"
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl glass-input text-slate-950 font-medium placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Personalized Note or Reminder Message (Optional)
              </label>
              <textarea
                rows={2}
                maxLength={500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g. Could you help complete this chore before dinner? Thank you so much!"
                className="w-full px-3 py-2 text-xs rounded-xl glass-input text-slate-950 font-medium placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
              ></textarea>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={!recipientEmail.trim() && !recipientPhone.trim()}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 shadow-md shadow-indigo-600/20 transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Invitation & Reminder</span>
              </button>
            </div>
          </form>

          {/* Existing Invitations List */}
          {invitations.length > 0 && (
            <div className="pt-4 border-t border-white/40 dark:border-white/10">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                Active Invitations & Household Contacts
              </h4>
              
              <div className="space-y-2">
                {invitations.map((inv) => (
                  <div
                    key={inv.id}
                    className="p-3 rounded-2xl glass-card flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {inv.recipientName} ({inv.recipientEmail || inv.recipientPhone})
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {inv.taskTitle} • Role: <strong className="capitalize">{inv.role}</strong> • Code: <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">{inv.inviteCode}</span>
                      </div>
                    </div>

                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20">
                      Sent
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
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
