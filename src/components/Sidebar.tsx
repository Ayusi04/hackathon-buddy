import { 
  Home, BookOpen, Code2, Wrench, Trophy, Bot, Users, User, Rocket, Sparkles, Terminal, ChevronRight, GraduationCap
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAiBuddy: () => void;
  collapsed?: boolean;
}

export function Sidebar({ activeTab, setActiveTab, onOpenAiBuddy }: SidebarProps) {
  const navItems = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'academy', label: 'Learn', icon: BookOpen },
    { id: 'playground', label: 'Build', icon: Code2 },
    { id: 'tools', label: 'Tools', icon: Wrench },
    { id: 'radar', label: 'Tech Radar 📡', icon: Trophy },
    { id: 'wb-radar', label: 'WB Colleges 🎓', icon: GraduationCap },
    { id: 'ai-buddy', label: 'AI Buddy', icon: Bot, action: onOpenAiBuddy },
    { id: 'showcase', label: 'Community', icon: Users },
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

      {/* Bottom Promo Card */}
      <div className="mt-6 bg-gradient-to-br from-purple-900/40 via-slate-900 to-indigo-950 border border-purple-500/30 rounded-2xl p-4 text-center space-y-2 relative overflow-hidden">
        <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center mx-auto text-amber-400">
          <Trophy className="w-5 h-5" />
        </div>
        <h3 className="text-xs font-extrabold text-white">Dream Big, Build Bigger!</h3>
        <p className="text-[11px] text-slate-300 leading-tight">
          Turn your ideas into working hackathon projects today.
        </p>
      </div>
    </aside>
  );
}
