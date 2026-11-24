import { useState } from 'react';
import { Bot, Sparkles, Menu, X, Search, Bell, Sun, Moon, Rocket, User, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAiBuddy: () => void;
  onOpenStudyPlan: () => void;
  onOpenSearch: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Header({
  activeTab,
  setActiveTab,
  onOpenAiBuddy,
  onOpenStudyPlan,
  onOpenSearch,
  isDark,
  onToggleTheme
}: HeaderProps) {
  const { profile, firebaseUser, role, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const navLinks = [
    { id: 'dashboard', label: 'Overview' },
    { id: 'academy', label: 'Academy' },
    { id: 'radar', label: 'Tech Radar' },
    { id: 'calendar', label: 'Calendar 📅' },
    { id: 'wb-radar', label: 'WB Colleges 🎓' },
    { id: 'tools', label: 'Tools' },
    { id: 'playground', label: 'Sandbox' },
    { id: 'showcase', label: 'Showcase' },
  ];

  const handleNav = (id: string) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-950/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-6">
          
          {/* Zone 1: Brand Wordmark (Mobile & Desktop) */}
          <button
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-2 text-sm sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-tr from-pink-500 via-purple-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/20">
              <Rocket className="w-4 h-4" />
            </div>
            <span className="font-extrabold bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 bg-clip-text text-transparent">
              HACKATHON BUDDY
            </span>
          </button>

          {/* Center Search Bar Trigger (Matching design screenshot) */}
          <button
            onClick={onOpenSearch}
            className="hidden md:flex items-center gap-3 px-4 py-1.5 bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-cyan-500/50 rounded-full text-xs text-slate-500 dark:text-slate-400 transition-all w-64 justify-between cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span>Search anything...</span>
            </span>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
              ⌘K
            </kbd>
          </button>

          {/* Zone 2: Desktop Links */}
          <nav className="hidden xl:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400">
            {navLinks.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNav(link.id)}
                  className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer relative py-1 ${
                    isActive
                      ? 'text-pink-600 dark:text-cyan-400 font-semibold'
                      : 'hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-400 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Actions (Theme Toggle, Notifications, AI Mentor) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Theme Switcher Button */}
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>

            {/* Notification bell badge */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer relative"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-pink-500 ring-2 ring-white dark:ring-slate-950" />
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-3 z-50 text-xs space-y-2">
                  <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                    <span>Hackathon Notifications</span>
                    <span className="text-[10px] text-pink-500 font-mono">3 New</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300">
                      🚨 <strong className="text-slate-900 dark:text-white">Google Solutions Challenge 2025</strong> registration is live!
                    </div>
                    <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300">
                      🤝 Team <strong className="text-slate-900 dark:text-white">NeuralCrafters</strong> invited AI engineers.
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={onOpenStudyPlan}
              className="hidden sm:flex px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700/80 rounded-xl hover:border-slate-400 dark:hover:border-slate-600 hover:text-slate-900 dark:hover:text-white transition-all whitespace-nowrap shrink-0 items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-500" />
              <span>Study Roadmap</span>
            </button>

            <button
              onClick={onOpenAiBuddy}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 hover:opacity-90 rounded-xl shadow-md shadow-purple-500/20 transition-all whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
            >
              <Bot className="w-4 h-4" />
              <span className="hidden sm:inline">AI Mentor</span>
            </button>

            {/* Student Account Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                className="flex items-center gap-2 p-1 pr-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-purple-500/50 transition-colors cursor-pointer"
                aria-label="Account menu"
              >
                {profile?.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.fullName}
                    className="w-7 h-7 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-pink-500 to-purple-600 text-white text-[11px] font-bold flex items-center justify-center">
                    {(profile?.fullName || firebaseUser?.displayName || 'HB').slice(0, 2).toUpperCase()}
                  </div>
                )}
                <span className="hidden lg:inline text-xs font-semibold text-slate-700 dark:text-slate-200 max-w-[110px] truncate">
                  {profile?.fullName || firebaseUser?.displayName || 'Profile'}
                </span>
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-2 z-50 text-xs space-y-1">
                  <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800">
                    <div className="font-bold text-slate-900 dark:text-white truncate">
                      {profile?.fullName || firebaseUser?.displayName}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">{firebaseUser?.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      handleNav('profile');
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-purple-500" />
                    <span>Student Profile & Settings</span>
                  </button>
                  {role === 'ADMIN' && (
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        handleNav('admin');
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-cyan-500" />
                      <span>Admin Console</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      void logout();
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-red-500/10 flex items-center gap-2 text-red-600 dark:text-red-400 font-semibold cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 pt-3 pb-6 space-y-3">
          <div className="grid grid-cols-1 gap-1">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNav(link.id)}
                className={`text-left px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === link.id
                    ? 'bg-pink-500/10 text-pink-600 dark:text-cyan-400 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {link.label}
              </button>
            ))}
            <button
              onClick={() => handleNav('profile')}
              className={`text-left px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'profile'
                  ? 'bg-pink-500/10 text-pink-600 dark:text-cyan-400 font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              My Profile
            </button>
            {role === 'ADMIN' && (
              <button
                onClick={() => handleNav('admin')}
                className="text-left px-3 py-2 text-sm font-medium rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Admin Console
              </button>
            )}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                void logout();
              }}
              className="text-left px-3 py-2 text-sm font-semibold rounded-lg text-red-600 dark:text-red-400 hover:bg-red-500/10"
            >
              Log Out
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
