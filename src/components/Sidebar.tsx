import {
  Home, BookOpen, Code2, Wrench, Trophy, Bot, Users, Rocket, ChevronRight, GraduationCap, Calendar, User, ShieldCheck, LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAiBuddy: () => void;
  collapsed?: boolean;
}

export function Sidebar({ activeTab, setActiveTab, onOpenAiBuddy }: SidebarProps) {
  const { profile, role, logout } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'academy', label: 'Learn', icon: BookOpen },
    { id: 'playground', label: 'Build', icon: Code2 },
    { id: 'tools', label: 'Tools', icon: Wrench },
    { id: 'radar', label: 'Tech Radar 📡', icon: Trophy },
    { id: 'calendar', label: 'Event Calendar 📅', icon: Calendar },
    { id: 'wb-radar', label: 'WB Colleges 🎓', icon: GraduationCap },
    { id: 'ai-buddy', label: 'AI Buddy', icon: Bot, action: onOpenAiBuddy },
    { id: 'showcase', label: 'Community', icon: Users },
    { id: 'profile', label: 'My Profile', icon: User },
    ...(role === 'ADMIN' ? [{ id: 'admin', label: 'Admin Console', icon: ShieldCheck }] : []),
  ];

  return (
    <aside className="w-64 shrink-0 hidden lg:flex flex-col justify-between bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800/80 p-4 sticky top-0 h-screen overflow-y-auto">
      {/* Brand Lockup */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 via-purple-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/20">
            <Rocket className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Hackathon
            </h1>
            <p className="text-xs font-bold text-pink-500 dark:text-pink-400">Buddy</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.action) {
                    item.action();
                  } else {
                    setActiveTab(item.id);
                  }
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md shadow-pink-500/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {isActive && <ChevronRight className="w-4 h-4 text-white" />}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Authenticated Student Card */}
      <div className="mt-6 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center gap-2.5">
          {profile?.avatarUrl ? (
            <img src={profile.avatarUrl} alt={profile.fullName} className="w-8 h-8 rounded-full object-cover" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
              {(profile?.fullName || 'HB').slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {profile?.fullName || 'Student'}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {profile?.college || 'Verified Account'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className="w-full py-1.5 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
}
