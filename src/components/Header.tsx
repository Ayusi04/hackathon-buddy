import { useState } from 'react';
import {
  Bot,
  Sparkles,
  Menu,
  X,
  Search,
  Bell,
  Sun,
  Moon,
  User,
  LogOut,
  ShieldCheck,
  Home,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAiBuddy: () => void;
  onOpenStudyPlan: () => void;
  onOpenSearch: () => void;
  onOpenNotifications: () => void;
  onOpenWelcome?: () => void;
  unreadNotificationsCount: number;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Header({
  activeTab,
  setActiveTab,
  onOpenAiBuddy,
  onOpenStudyPlan,
  onOpenSearch,
  onOpenNotifications,
  onOpenWelcome,
  unreadNotificationsCount,
  isDark,
  onToggleTheme,
}: HeaderProps) {
  const { profile, firebaseUser, role, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const primaryQuickLinks = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'idea-lab', label: 'Idea Lab' },
    { id: 'tech-explorer', label: 'Tech Stack' },
    { id: 'code-companion', label: 'Code Companion' },
    { id: 'pitch-builder', label: 'Pitch Builder' },
    { id: 'academy', label: 'Roadmap' },
  ];

  const allMobileLinks = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'playground', label: 'My Projects' },
    { id: 'idea-lab', label: 'Idea Lab' },
    { id: 'tech-explorer', label: 'Tech Stack Explorer' },
    { id: 'uiux-studio', label: 'UI/UX Studio' },
    { id: 'code-companion', label: 'Code Companion' },
    { id: 'api-playground', label: 'API Playground' },
    { id: 'github-guide', label: 'GitHub Guide' },
    { id: 'pitch-builder', label: 'Pitch Builder' },
    { id: 'academy', label: 'Learning Roadmap' },
    { id: 'ai-features', label: 'AI Suite' },
    { id: 'radar', label: 'Hackathon Radar' },
    { id: 'calendar', label: 'Event Calendar' },
    { id: 'wb-radar', label: 'WB Colleges' },
    { id: 'tools', label: 'Dev Tools' },
    { id: 'community', label: 'Team Finder' },
    { id: 'prep', label: 'Prep Guide' },
    { id: 'showcase', label: 'Project Showcase' },
    { id: 'profile', label: 'My Profile' },
  ];

  const handleNav = (id: string) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
    setAccountMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F5F0]/90 dark:bg-[#211A29]/85 backdrop-blur-2xl border-b border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3 sm:gap-5">
          {/* Brand Wordmark (mobile/tablet) */}
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex lg:hidden items-center gap-2 text-sm font-bold tracking-tight text-[#211A29] dark:text-[#F8F5F0] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src="/assets/aistudio/image_e5aee975.png"
              alt="Hackathon Buddy Logo"
              className="w-9 h-9 rounded-xl object-cover shadow-lg shadow-[#211A29]/25 border border-[#B9A1E8]/35 bg-[#FAF5ED] shrink-0"
            />
            <span className="font-extrabold font-display">
              HACKATHON <span className="text-[#6D4DA8] dark:text-[#D5FF72]">BUDDY</span>
            </span>
          </button>

          {/* Search Bar Trigger */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="hidden md:flex items-center gap-3 px-3.5 py-2 bg-white dark:bg-[#30253A]/85 border border-[#8E7AAE]/30 dark:border-[#B9A1E8]/20 hover:border-[#D5FF72]/60 rounded-xl text-xs text-[#6E5C8A] dark:text-[#B9A1E8] transition-all w-56 lg:w-64 justify-between cursor-pointer shrink-0"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 text-[#6D4DA8] dark:text-[#D5FF72] shrink-0" />
              <span className="truncate">Search paths, tools, events...</span>
            </span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-[#F8F5F0] dark:bg-[#211A29] rounded border border-[#8E7AAE]/30 dark:border-[#B9A1E8]/20 text-[#211A29] dark:text-[#D5FF72] shrink-0">
              ⌘K
            </kbd>
          </button>

          {/* Compact Desktop Quick Links */}
          <nav className="hidden xl:flex items-center gap-5 text-xs font-semibold text-[#6E5C8A] dark:text-[#B9A1E8]">
            {primaryQuickLinks.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNav(link.id)}
                  className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer relative py-1.5 ${
                    isActive
                      ? 'text-[#211A29] dark:text-[#D5FF72] font-bold'
                      : 'hover:text-[#211A29] dark:hover:text-[#F8F5F0]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#B9A1E8] to-[#D5FF72] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Actions Cluster */}
          <div className="flex items-center gap-2 shrink-0 ml-auto lg:ml-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="md:hidden p-2 rounded-xl text-[#211A29] dark:text-[#F8F5F0] bg-white dark:bg-[#30253A] hover:border-[#D5FF72]/50 border border-[#8E7AAE]/25 transition-colors cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="p-2 rounded-xl text-[#211A29] dark:text-[#F8F5F0] bg-white dark:bg-[#30253A] border border-[#8E7AAE]/30 dark:border-[#B9A1E8]/20 hover:border-[#D5FF72]/60 transition-colors cursor-pointer"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-[#D5FF72]" />
              ) : (
                <Moon className="w-4 h-4 text-[#30253A]" />
              )}
            </button>

            {/* Notifications Modal Trigger */}
            <button
              type="button"
              onClick={onOpenNotifications}
              className="p-2 rounded-xl text-[#211A29] dark:text-[#F8F5F0] bg-white dark:bg-[#30253A] border border-[#8E7AAE]/30 dark:border-[#B9A1E8]/20 hover:border-[#D5FF72]/60 transition-colors cursor-pointer relative"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#D5FF72] text-[#211A29] text-[9px] font-extrabold flex items-center justify-center ring-2 ring-[#F8F5F0] dark:ring-[#211A29]">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenStudyPlan}
              className="hidden sm:flex px-3 py-2 text-xs font-semibold text-[#211A29] dark:text-[#F8F5F0] bg-white dark:bg-[#30253A] border border-[#8E7AAE]/30 dark:border-[#B9A1E8]/20 hover:border-[#B9A1E8] rounded-xl transition-all whitespace-nowrap shrink-0 items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#6D4DA8] dark:text-[#B9A1E8]" />
              <span>Study Plan</span>
            </button>

            <button
              type="button"
              onClick={onOpenAiBuddy}
              className="px-3.5 py-2 text-xs font-extrabold text-[#211A29] bg-[#D5FF72] hover:brightness-105 rounded-xl shadow-md shadow-[#D5FF72]/20 transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
            >
              <Bot className="w-4 h-4" />
              <span className="hidden sm:inline">AI Buddy</span>
            </button>

            {/* Student Account Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen((o) => !o)}
                className="flex items-center gap-2 p-1 pr-2.5 rounded-xl bg-white dark:bg-[#30253A] border border-[#8E7AAE]/30 dark:border-[#B9A1E8]/20 hover:border-[#D5FF72]/60 transition-colors cursor-pointer"
                aria-label="Account menu"
              >
                {profile?.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.fullName}
                    className="w-7 h-7 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#30253A] via-[#8E7AAE] to-[#D5FF72] text-[#211A29] text-[11px] font-extrabold flex items-center justify-center">
                    {(profile?.fullName || firebaseUser?.displayName || 'HB').slice(0, 2).toUpperCase()}
                  </div>
                )}
                <span className="hidden lg:inline text-xs font-semibold text-[#211A29] dark:text-[#F8F5F0] max-w-[110px] truncate">
                  {profile?.fullName || firebaseUser?.displayName || 'Profile'}
                </span>
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#30253A] border border-[#8E7AAE]/30 dark:border-[#B9A1E8]/25 rounded-2xl shadow-2xl p-2 z-50 text-xs space-y-1 backdrop-blur-2xl">
                  <div className="px-3 py-2 border-b border-[#8E7AAE]/20 dark:border-[#B9A1E8]/15">
                    <div className="font-bold text-[#211A29] dark:text-[#F8F5F0] truncate">
                      {profile?.fullName || firebaseUser?.displayName}
                    </div>
                    <div className="text-[11px] text-[#6E5C8A] dark:text-[#B9A1E8] truncate">
                      {firebaseUser?.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNav('profile')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#B9A1E8]/15 flex items-center gap-2 text-[#211A29] dark:text-[#F8F5F0] cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-[#6D4DA8] dark:text-[#B9A1E8]" />
                    <span>Student Profile &amp; Settings</span>
                  </button>
                  {onOpenWelcome && (
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenWelcome();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#B9A1E8]/15 flex items-center gap-2 text-[#211A29] dark:text-[#F8F5F0] cursor-pointer"
                    >
                      <Home className="w-3.5 h-3.5 text-[#6D4DA8] dark:text-[#D5FF72]" />
                      <span>Hero Showcase Page</span>
                    </button>
                  )}
                  {role === 'ADMIN' && (
                    <button
                      type="button"
                      onClick={() => handleNav('admin')}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#B9A1E8]/15 flex items-center gap-2 text-[#211A29] dark:text-[#F8F5F0] cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#6D4DA8] dark:text-[#D5FF72]" />
                      <span>Admin Console</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      void logout();
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-rose-500/10 flex items-center gap-2 text-rose-600 dark:text-rose-400 font-semibold cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="lg:hidden p-2 text-[#211A29] dark:text-[#F8F5F0] rounded-xl bg-white dark:bg-[#30253A] border border-[#8E7AAE]/25 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#F8F5F0]/95 dark:bg-[#211A29]/95 backdrop-blur-2xl border-b border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15 px-4 pt-3 pb-5 space-y-2">
          <div className="grid grid-cols-2 gap-1.5">
            {allMobileLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`text-left px-3 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
                  activeTab === link.id
                    ? 'bg-[#D5FF72] text-[#211A29] font-extrabold'
                    : 'text-[#211A29] dark:text-[#B9A1E8] hover:bg-[#B9A1E8]/15'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>
          {role === 'ADMIN' && (
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="w-full text-left px-3 py-2 text-xs font-semibold rounded-xl text-[#6D4DA8] dark:text-[#D5FF72] hover:bg-[#B9A1E8]/15 cursor-pointer"
            >
              Admin Console
            </button>
          )}
        </div>
      )}
    </header>
  );
}
