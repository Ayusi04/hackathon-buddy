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
            ? 'text-[#44315F] font-extrabold'
            : 'text-[#6A528C] dark:text-[#DCD2FF]/85 hover:bg-[#DCD2FF]/35 dark:hover:bg-[#44315F]/45 hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
        }`}
      >
        {isActive && (
          <motion.span
            layoutId="sidebarActivePill"
            transition={prefersReduced ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 30 }}
            className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#DCD2FF] via-[#B8DFFF] to-[#F6C5E8] border border-[#FCFAFF]/80 shadow-md shadow-[#B8DFFF]/25"
          />
        )}
        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
              isActive
                ? 'text-[#44315F]'
                : 'text-[#6A528C] dark:text-[#B8DFFF] group-hover:text-[#44315F] dark:group-hover:text-[#FFF0A8] group-hover:scale-110 group-hover:-rotate-6'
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
      className="shrink-0 hidden lg:flex flex-col justify-between bg-[#FCFAFF]/85 dark:bg-[#291B3E]/90 backdrop-blur-2xl border-r border-[#DCD2FF]/75 dark:border-[#DCD2FF]/20 p-3.5 sticky top-0 h-screen overflow-y-auto z-30"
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
            <img
              src="/assets/aistudio/image_e5aee975.png"
              alt="Hackathon Buddy Logo"
              className="w-10 h-10 rounded-xl object-cover shadow-md shadow-[#44315F]/20 shrink-0 border-2 border-[#DDE0EB] bg-[#FCFAFF]"
            />
            {!collapsed && (
              <div className="min-w-0">
                <div className="text-sm font-extrabold tracking-tight text-[#44315F] dark:text-[#FCFAFF] leading-tight truncate font-display">
                  HACKATHON
                </div>
                <div className="text-[11px] font-rounded font-bold tracking-wider uppercase text-[#6A528C] dark:text-[#B8DFFF]">
                  Wonderland
                </div>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FFF0A8] hover:bg-[#DCD2FF]/35 dark:hover:bg-[#44315F]/50 transition-colors cursor-pointer shrink-0"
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
              <div className="px-3 pb-1 text-[10px] font-rounded uppercase tracking-widest text-[#6A528C] dark:text-[#B8DFFF]">
                Build Universe
              </div>
            )}
            {buildUniverseItems.map(renderNavItem)}
          </div>

          <div className="space-y-1 pt-2 border-t border-[#DCD2FF]/70 dark:border-[#DCD2FF]/20">
            {!collapsed ? (
              <button
                type="button"
                onClick={() => setCommunityOpen((o) => !o)}
                className="w-full px-3 pb-1 flex items-center justify-between text-[10px] font-rounded uppercase tracking-widest text-[#6A528C] dark:text-[#F6C5E8] hover:text-[#44315F] dark:hover:text-[#FFF0A8] cursor-pointer"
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
      <div className="mt-5 bg-gradient-to-br from-[#DCD2FF]/45 via-[#FCFAFF]/90 to-[#B8DFFF]/40 dark:from-[#44315F]/75 dark:via-[#2D1E45]/90 dark:to-[#44315F]/65 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-2xl p-3 space-y-2.5 shadow-sm">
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
              className="w-8 h-8 rounded-lg object-cover shrink-0 border border-[#DDE0EB]"
            />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#DCD2FF] via-[#B8DFFF] to-[#F6C5E8] text-[#44315F] text-xs font-extrabold flex items-center justify-center shrink-0 border border-[#FCFAFF]">
              {(profile?.fullName || 'HB').slice(0, 2).toUpperCase()}
            </div>
          )}
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#44315F] dark:text-[#FCFAFF] truncate">
                {profile?.fullName || 'Builder'}
              </div>
              <div className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF] truncate">
                {profile?.college || 'Verified Account'}
              </div>
            </div>
          )}
        </button>
        <button
          type="button"
          onClick={() => void logout()}
          title="Log Out"
          className="w-full py-1.5 px-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E]/85 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[11px] font-semibold text-rose-600 dark:text-[#F6C5E8] hover:bg-[#F6C5E8]/25 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          {!collapsed && <span>Log Out</span>}
        </button>
      </div>
    </motion.aside>
  );
}
