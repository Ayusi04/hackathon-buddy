import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Home,
  BookOpen,
  Code2,
  Wrench,
  Trophy,
  Bot,
  Users,
  Rocket,
  GraduationCap,
  Calendar,
  User,
  ShieldCheck,
  LogOut,
  Sparkles,
  Compass,
  PanelLeftClose,
  PanelLeftOpen,
  Award,
  Lightbulb,
  Layers,
  Palette,
  Terminal,
  Globe,
  GitBranch,
  Presentation,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAiBuddy: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: typeof Home;
  action?: () => void;
}

export function Sidebar({ activeTab, setActiveTab, onOpenAiBuddy }: SidebarProps) {
  const { profile, role, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [communityOpen, setCommunityOpen] = useState(true);

  const buildUniverseItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'playground', label: 'My Projects', icon: Code2 },
    { id: 'idea-lab', label: 'Idea Lab', icon: Lightbulb },
    { id: 'tech-explorer', label: 'Tech Stack Explorer', icon: Layers },
    { id: 'uiux-studio', label: 'UI/UX Studio', icon: Palette },
    { id: 'code-companion', label: 'Code Companion', icon: Terminal },
    { id: 'api-playground', label: 'API Playground', icon: Globe },
    { id: 'github-guide', label: 'GitHub Guide', icon: GitBranch },
    { id: 'pitch-builder', label: 'Pitch Builder', icon: Presentation },
    { id: 'academy', label: 'Learning Roadmap', icon: BookOpen },
    { id: 'ai-buddy', label: 'AI Buddy', icon: Bot, action: onOpenAiBuddy },
  ];

  const communityAndEventsItems: NavItem[] = [
    { id: 'ai-features', label: 'AI Suite', icon: Sparkles },
    { id: 'radar', label: 'Hackathon Radar', icon: Trophy },
    { id: 'calendar', label: 'Event Calendar', icon: Calendar },
    { id: 'wb-radar', label: 'WB Colleges', icon: GraduationCap },
    { id: 'tools', label: 'Dev Tools', icon: Wrench },
    { id: 'community', label: 'Team Finder', icon: Users },
    { id: 'prep', label: 'Prep Guide', icon: Compass },
    { id: 'showcase', label: 'Project Showcase', icon: Award },
    { id: 'profile', label: 'My Profile', icon: User },
    ...(role === 'ADMIN' ? [{ id: 'admin', label: 'Admin Console', icon: ShieldCheck }] : []),
  ];

  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;

    return (
      <button
        key={item.id}
        type="button"
        title={collapsed ? item.label : undefined}
        onClick={() => {
          if (item.action) {
            item.action();
          } else {
            setActiveTab(item.id);
          }
        }}
        className={`relative w-full flex items-center ${
          collapsed ? 'justify-center px-2' : 'justify-between px-3'
        } py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer group ${
          isActive
            ? 'text-white'
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/90 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        {isActive && (
          <motion.span
            layoutId="sidebarActivePill"
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 shadow-lg shadow-cyan-500/20"
          />
        )}
        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 ${
              isActive
                ? 'text-white'
                : 'text-slate-500 dark:text-slate-400 group-hover:text-cyan-500 dark:group-hover:text-cyan-400'
            }`}
          />
          {!collapsed && <span className="truncate whitespace-nowrap">{item.label}</span>}
        </div>
      </button>
    );
  };

  return (
    <aside
      className={`${
        collapsed ? 'w-[78px]' : 'w-64'
      } shrink-0 hidden lg:flex flex-col justify-between bg-white/90 dark:bg-[#080d22]/90 backdrop-blur-2xl border-r border-slate-200/80 dark:border-white/10 p-3.5 sticky top-0 h-screen overflow-y-auto transition-all duration-200 z-30`}
    >
      <div className="space-y-4">
        {/* Brand Lockup + Collapse Control */}
        <div className="flex items-center justify-between px-1.5 py-1">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-3 text-left cursor-pointer min-w-0"
            title="Go to Dashboard"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-400 via-blue-500 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-violet-600/25 shrink-0">
              <Rocket className="w-4 h-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight truncate">
                  HACKATHON
                </div>
                <div className="text-[11px] font-bold tracking-wider uppercase text-cyan-600 dark:text-cyan-400">
                  Buddy Universe
                </div>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="space-y-4" aria-label="Primary workspace navigation">
          <div className="space-y-1">
            {!collapsed && (
              <div className="px-3 pb-1 text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500">
                Build Universe
              </div>
            )}
            {buildUniverseItems.map(renderNavItem)}
          </div>

          <div className="space-y-1 pt-2 border-t border-slate-200/70 dark:border-white/10">
            {!collapsed ? (
              <button
                type="button"
                onClick={() => setCommunityOpen((o) => !o)}
                className="w-full px-3 pb-1 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
              >
                <span>Community &amp; Events</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${communityOpen ? 'rotate-180' : ''}`}
                />
              </button>
            ) : null}

            {(collapsed || communityOpen) && communityAndEventsItems.map(renderNavItem)}
          </div>
        </nav>
      </div>

      {/* Authenticated Student Card */}
      <div className="mt-5 bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 rounded-2xl p-3 space-y-2.5">
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`w-full flex items-center ${collapsed ? 'justify-center' : 'gap-2.5'} text-left cursor-pointer`}
          title={profile?.fullName || 'Student Profile'}
        >
          {profile?.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.fullName}
              className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/15"
            />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 via-blue-600 to-violet-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
              {(profile?.fullName || 'HB').slice(0, 2).toUpperCase()}
            </div>
          )}
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {profile?.fullName || 'Builder'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {profile?.college || 'Verified Account'}
              </div>
            </div>
          )}
        </button>
        <button
          type="button"
          onClick={() => void logout()}
          title="Log Out"
          className="w-full py-1.5 px-2.5 rounded-xl bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          {!collapsed && <span>Log Out</span>}
        </button>
      </div>
    </aside>
  );
}
