import { motion, AnimatePresence } from 'motion/react';
import { Bell, CheckCheck, X, Sparkles, Trophy, Calendar, Bot, Users } from 'lucide-react';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'hackathon' | 'ai' | 'reminder' | 'team' | 'system';
  read: boolean;
}

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onToggleRead: (id: string) => void;
  onNavigateTab: (tab: string) => void;
}

export function NotificationsModal({
  isOpen,
  onClose,
  notifications,
  onMarkAllRead,
  onToggleRead,
  onNavigateTab,
}: NotificationsModalProps) {
  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'hackathon':
        return <Trophy className="w-4 h-4 text-amber-400" />;
      case 'ai':
        return <Sparkles className="w-4 h-4 text-pink-400" />;
      case 'team':
        return <Users className="w-4 h-4 text-cyan-400" />;
      case 'reminder':
        return <Calendar className="w-4 h-4 text-purple-400" />;
      default:
        return <Bot className="w-4 h-4 text-violet-400" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-elevated rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            <div className="p-5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-md">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Notification Centre
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Deadlines, AI tools &amp; workspace reminders
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <CheckCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Mark all read</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                  aria-label="Close notifications"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
              {notifications.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                  No notifications at the moment.
                </div>
              ) : (
                notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      onToggleRead(n.id);
                      if (n.type === 'hackathon') onNavigateTab('radar');
                      else if (n.type === 'ai') onNavigateTab('ai-features');
                      else if (n.type === 'team') onNavigateTab('community');
                      else if (n.type === 'reminder') onNavigateTab('calendar');
                      onClose();
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                      n.read
                        ? 'bg-slate-50/80 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 opacity-75'
                        : 'bg-white dark:bg-white/[0.07] border-purple-500/35 shadow-md'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/[0.08] flex items-center justify-center shrink-0 mt-0.5">
                      {getIcon(n.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {n.title}
                        </h4>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0">{n.time}</span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                        {n.message}
                      </p>
                    </div>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0 mt-2" />
                    )}
                  </button>
                ))
              )}
            </div>

            <div className="p-3 border-t border-slate-200 dark:border-white/10 text-center text-[11px] text-slate-400">
              Select any notification to jump directly to its workspace.
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
