import React, { useState } from 'react';
import { 
  Bell, 
  Mail, 
  Smartphone, 
  Volume2, 
  CheckCircle2, 
  Clock, 
  Send, 
  Sparkles, 
  Check, 
  AlertCircle,
  Settings,
  ShieldCheck,
  Zap,
  Info
} from 'lucide-react';
import { Task, DailyGoalSettings, SentAlertNotification } from '../types';
import { playNotificationSound, requestNotificationPermission, sendBrowserNotification } from '../utils/helpers';

interface AlertsManagerProps {
  tasks: Task[];
  settings: DailyGoalSettings;
  onUpdateSettings: (settings: DailyGoalSettings) => void;
  onSendInstantAlert: (task: Task, channel: 'email' | 'phone' | 'browser') => void;
  sentLogs: SentAlertNotification[];
}

export const AlertsManager: React.FC<AlertsManagerProps> = ({
  tasks,
  settings,
  onUpdateSettings,
  onSendInstantAlert,
  sentLogs,
}) => {
  const [notificationPermission, setNotificationPermission] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );
  const [testSuccessMessage, setTestSuccessMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'scheduled' | 'logs' | 'settings'>('scheduled');

  // Gather all scheduled alerts from all tasks
  const allScheduledAlerts = React.useMemo(() => {
    const list: Array<{ task: Task; alert: any }> = [];
    tasks.forEach(t => {
      (t.alerts || []).forEach(a => {
        list.push({ task: t, alert: a });
      });
    });
    return list;
  }, [tasks]);

  const handleRequestPermission = async () => {
    const granted = await requestNotificationPermission();
    setNotificationPermission(granted ? 'granted' : 'denied');
    if (granted) {
      playNotificationSound();
      sendBrowserNotification(
        'Daily Time Manager Alerts Enabled! 🎉',
        'You will now receive timely task reminders and lifestyle balance nudges.'
      );
      setTestSuccessMessage('Browser notifications successfully enabled and test push delivered!');
      setTimeout(() => setTestSuccessMessage(null), 5000);
    }
  };

  const handleTestChime = () => {
    playNotificationSound();
    setTestSuccessMessage('Test audio chime played successfully!');
    setTimeout(() => setTestSuccessMessage(null), 4000);
  };

  const handleTestEmailAlert = (task: Task) => {
    onSendInstantAlert(task, 'email');
    setTestSuccessMessage(`Simulated instant email alert dispatched to ${settings.userEmail} for "${task.title}"`);
    setTimeout(() => setTestSuccessMessage(null), 5000);
  };

  const handleTestPhoneAlert = (task: Task) => {
    onSendInstantAlert(task, 'phone');
    setTestSuccessMessage(`Simulated instant SMS alert dispatched to ${settings.userPhone} for "${task.title}"`);
    setTimeout(() => setTestSuccessMessage(null), 5000);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="glass-panel rounded-2xl p-6 shadow-lg shadow-black/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/20 backdrop-blur-xs mb-2">
            <Bell className="w-3.5 h-3.5 text-amber-500" />
            <span>Multi-Channel Alert Center</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Task Alerts & Reminders
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 max-w-xl">
            Configure automated alerts delivered straight to your email, phone via SMS, or real-time browser push notifications before tasks start.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleTestChime}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold glass-card hover:bg-white/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 transition"
          >
            <Volume2 className="w-3.5 h-3.5 text-indigo-500" />
            <span>Test Sound Chime</span>
          </button>

          <button
            onClick={handleRequestPermission}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{notificationPermission === 'granted' ? 'Push Alerts Enabled' : 'Enable Web Push'}</span>
          </button>
        </div>
      </div>

      {/* Success alert message popover */}
      {testSuccessMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 text-xs font-medium text-emerald-900 dark:text-emerald-200 flex items-center gap-2 animate-in fade-in backdrop-blur-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{testSuccessMessage}</span>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-white/40 dark:border-white/10 gap-4 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('scheduled')}
          className={`pb-3 border-b-2 transition ${
            activeTab === 'scheduled'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          Scheduled Alerts ({allScheduledAlerts.length})
        </button>

        <button
          onClick={() => setActiveTab('logs')}
          className={`pb-3 border-b-2 transition ${
            activeTab === 'logs'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          Dispatched Notification Logs ({sentLogs.length})
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-3 border-b-2 transition ${
            activeTab === 'settings'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
          }`}
        >
          Recipient & Channel Settings
        </button>
      </div>

      {/* Tab 1: Scheduled Alerts */}
      {activeTab === 'scheduled' && (
        <div className="space-y-3">
          {allScheduledAlerts.length === 0 ? (
            <div className="text-center py-12 glass-panel rounded-2xl border border-dashed border-slate-300/80 dark:border-slate-700/80">
              <Bell className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-60" />
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">No scheduled alerts for today</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                Edit any task in your Daily Planner or routines to configure reminders by email, SMS, or browser popups.
              </p>
            </div>
          ) : (
            allScheduledAlerts.map(({ task, alert }, idx) => (
              <div
                key={`${task.id}-${alert.id || idx}`}
                className="p-4 rounded-2xl glass-card shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl glass-input text-indigo-600 dark:text-indigo-400">
                    {alert.channel === 'email' ? (
                      <Mail className="w-4 h-4 text-blue-500" />
                    ) : alert.channel === 'phone' ? (
                      <Smartphone className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Bell className="w-4 h-4 text-amber-500" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {task.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      <span>Scheduled: <strong>{task.scheduledTime || '09:00'}</strong></span>
                      <span>•</span>
                      <span>Channel: <strong className="uppercase text-[10px] text-slate-700 dark:text-slate-300">{alert.channel}</strong></span>
                      <span>•</span>
                      <span>Offset: {alert.reminderMinutesBefore === 0 ? 'Exact time' : `${alert.reminderMinutesBefore}m prior`}</span>
                    </div>
                  </div>
                </div>

                {/* Instant Send / Test Trigger */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      if (alert.channel === 'email') handleTestEmailAlert(task);
                      else if (alert.channel === 'phone') handleTestPhoneAlert(task);
                      else {
                        playNotificationSound();
                        sendBrowserNotification(`Reminder: ${task.title}`, `Task scheduled at ${task.scheduledTime}`);
                        setTestSuccessMessage(`Browser alert triggered for "${task.title}"`);
                        setTimeout(() => setTestSuccessMessage(null), 4000);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/25 transition border border-indigo-500/20 backdrop-blur-xs"
                  >
                    <Send className="w-3 h-3" />
                    <span>Send Test Alert</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Dispatched Logs */}
      {activeTab === 'logs' && (
        <div className="space-y-3">
          {sentLogs.length === 0 ? (
            <div className="text-center py-12 glass-panel rounded-2xl border border-dashed border-slate-300/80 dark:border-slate-700/80">
              <Clock className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-60" />
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">No alert logs recorded yet</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                Dispatched reminders and simulated notifications will appear in this audit log.
              </p>
            </div>
          ) : (
            sentLogs.map((log) => (
              <div
                key={log.id}
                className="p-4 rounded-2xl glass-card flex items-start justify-between gap-3 text-xs"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 mt-0.5 backdrop-blur-xs">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white text-sm">
                      {log.taskTitle}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                      Delivered via <strong className="uppercase text-[10px]">{log.channel}</strong> to <span className="font-mono">{log.recipient}</span>
                    </div>
                    <div className="mt-1 p-2.5 rounded-xl glass-input text-slate-700 dark:text-slate-300 font-mono text-[11px]">
                      {log.message}
                    </div>
                  </div>
                </div>
                <div className="text-[11px] text-slate-400 whitespace-nowrap">
                  {new Date(log.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Settings */}
      {activeTab === 'settings' && (
        <div className="glass-panel p-6 rounded-3xl shadow-lg shadow-black/5 max-w-2xl space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Default Alert Recipients & Delivery
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Your Notification Email
            </label>
            <input
              type="email"
              value={settings.userEmail}
              onChange={(e) => onUpdateSettings({ ...settings, userEmail: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl glass-input text-slate-950 font-medium placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
            />
            <p className="text-[11px] text-slate-400 mt-1">Email alerts will be sent with task summary and calendar sync attachments.</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Your Mobile Number (SMS Push Alerts)
            </label>
            <input
              type="tel"
              value={settings.userPhone}
              onChange={(e) => onUpdateSettings({ ...settings, userPhone: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl glass-input text-slate-950 font-medium placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/50"
            />
            <p className="text-[11px] text-slate-400 mt-1">Used for urgent task reminders and non-user invitation SMS links.</p>
          </div>

          <div className="pt-2 border-t border-white/40 dark:border-white/10 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">Audio Chimes & Notification Sounds</div>
              <div className="text-[11px] text-slate-500">Play soft dual-tone chime on task completion & timers</div>
            </div>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => onUpdateSettings({ ...settings, soundEnabled: e.target.checked })}
              className="w-5 h-5 rounded text-indigo-600"
            />
          </div>
        </div>
      )}
    </div>
  );
};
