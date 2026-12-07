import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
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
  const prefersReduced = useReducedMotion();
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
            ? 'text-[#211A29] font-extrabold'
            : 'text-[#6E5C8A] dark:text-[#B9A1E8]/85 hover:bg-[#B9A1E8]/15 dark:hover:bg-[#30253A] hover:text-[#211A29] dark:hover:text-[#F8F5F0]'
        }`}
      >
        {isActive && (
          <motion.span
            layoutId="sidebarActivePill"
            transition={prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 30 }}
            className="absolute inset-0 rounded-xl bg-[#D5FF72] shadow-md shadow-[#D5FF72]/20"
          />
        )}
        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
              isActive
                ? 'text-[#211A29]'
                : 'text-[#8E7AAE] group-hover:text-[#6D4DA8] dark:group-hover:text-[#D5FF72] group-hover:scale-110 group-hover:-rotate-6'
            }`}
          />
          {!collapsed && <span className="truncate whitespace-nowrap">{item.label}</span>}
        </div>
      </button>
    );
  };

  return (
    <motion.aside
      animate={prefersReduced ? undefined : { width: collapsed ? 78 : 256 }}
      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      style={{ width: collapsed ? 78 : 256 }}
      className="shrink-0 hidden lg:flex flex-col justify-between bg-white/90 dark:bg-[#211A29]/92 backdrop-blur-2xl border-r border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15 p-3.5 sticky top-0 h-screen overflow-y-auto z-30"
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
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#30253A] via-[#8E7AAE] to-[#D5FF72] flex items-center justify-center text-[#211A29] shadow-lg shadow-[#211A29]/30 shrink-0 border border-[#B9A1E8]/35">
              <Rocket className="w-4 h-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="text-sm font-extrabold tracking-tight text-[#211A29] dark:text-[#F8F5F0] leading-tight truncate font-display">
                  HACKATHON
                </div>
                <div className="text-[11px] font-bold tracking-wider uppercase text-[#6D4DA8] dark:text-[#D5FF72]">
                  Creative Universe
                </div>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-[#8E7AAE] hover:text-[#211A29] dark:hover:text-[#D5FF72] hover:bg-[#B9A1E8]/15 transition-colors cursor-pointer shrink-0"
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
              <div className="px-3 pb-1 text-[10px] font-mono uppercase tracking-widest text-[#8E7AAE]">
                Build Universe
              </div>
            )}
            {buildUniverseItems.map(renderNavItem)}
          </div>

          <div className="space-y-1 pt-2 border-t border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15">
            {!collapsed ? (
              <button
                type="button"
                onClick={() => setCommunityOpen((o) => !o)}
                className="w-full px-3 pb-1 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-[#8E7AAE] hover:text-[#211A29] dark:hover:text-[#D5FF72] cursor-pointer"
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
      <div className="mt-5 bg-[#F8F5F0] dark:bg-[#30253A]/85 border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/20 rounded-2xl p-3 space-y-2.5">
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
              className="w-8 h-8 rounded-lg object-cover shrink-0 border border-[#B9A1E8]/30"
            />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#30253A] via-[#8E7AAE] to-[#D5FF72] text-[#211A29] text-xs font-extrabold flex items-center justify-center shrink-0">
              {(profile?.fullName || 'HB').slice(0, 2).toUpperCase()}
            </div>
          )}
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#211A29] dark:text-[#F8F5F0] truncate">
                {profile?.fullName || 'Builder'}
              </div>
              <div className="text-[11px] text-[#6E5C8A] dark:text-[#B9A1E8] truncate">
                {profile?.college || 'Verified Account'}
              </div>
            </div>
          )}
        </button>
        <button
          type="button"
          onClick={() => void logout()}
          title="Log Out"
          className="w-full py-1.5 px-2.5 rounded-xl bg-white dark:bg-[#211A29]/80 border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          {!collapsed && <span>Log Out</span>}
        </button>
      </div>
    </motion.aside>
  );
}
