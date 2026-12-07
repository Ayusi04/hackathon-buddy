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
        return <Trophy className="w-4 h-4 text-[#44315F] dark:text-[#FFF0A8]" />;
      case 'ai':
        return <Sparkles className="w-4 h-4 text-[#44315F] dark:text-[#F6C5E8]" />;
      case 'team':
        return <Users className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF]" />;
      case 'reminder':
        return <Calendar className="w-4 h-4 text-[#44315F] dark:text-[#DCD2FF]" />;
      default:
        return <Bot className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF]" />;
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
          className="fixed inset-0 z-50 bg-[#291B3E]/75 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-elevated rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            <div className="p-5 border-b border-[#DCD2FF]/75 dark:border-[#DCD2FF]/20 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl y2k-3d-badge flex items-center justify-center text-[#44315F]">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#44315F] dark:text-[#FCFAFF] font-display">
                    Notification Centre
                  </h3>
                  <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]">
                    Deadlines, AI tools &amp; workspace reminders
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="px-3 py-1.5 rounded-xl bg-[#DCD2FF]/45 dark:bg-[#44315F]/75 hover:bg-[#B8DFFF]/45 text-xs font-semibold text-[#44315F] dark:text-[#FCFAFF] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <CheckCheck className="w-3.5 h-3.5 text-[#44315F] dark:text-[#B8DFFF]" />
                  <span>Mark all read</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] hover:bg-[#DCD2FF]/40 dark:hover:bg-[#44315F]/60 cursor-pointer"
                  aria-label="Close notifications"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
              {notifications.length === 0 ? (
                <div className="py-12 text-center text-xs text-[#6A528C] dark:text-[#DCD2FF]">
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
                        ? 'bg-[#FCFAFF]/75 dark:bg-[#291B3E]/60 border-[#DCD2FF]/70 dark:border-[#DCD2FF]/15 opacity-75'
                        : 'bg-[#FCFAFF] dark:bg-[#2D1E45]/85 border-[#B8DFFF] dark:border-[#DCD2FF]/35 shadow-md'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#DCD2FF]/60 to-[#B8DFFF]/50 dark:from-[#44315F] dark:to-[#291B3E] flex items-center justify-center shrink-0 mt-0.5">
                      {getIcon(n.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-bold text-[#44315F] dark:text-[#FCFAFF] truncate">
                          {n.title}
                        </h4>
                        <span className="text-[10px] font-mono text-[#6A528C] dark:text-[#B8DFFF] shrink-0">{n.time}</span>
                      </div>
                      <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF] mt-1 leading-relaxed">
                        {n.message}
                      </p>
                    </div>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-[#F6C5E8] shrink-0 mt-2" />
                    )}
                  </button>
                ))
              )}
            </div>

            <div className="p-3 border-t border-[#DCD2FF]/70 dark:border-[#DCD2FF]/20 text-center text-[11px] text-[#6A528C] dark:text-[#DCD2FF]">
              Select any notification to jump directly to its workspace.
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
