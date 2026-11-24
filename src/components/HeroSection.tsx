import { useState } from 'react';
import { 
  Rocket, Trophy, Code2, Sparkles, Terminal, Globe, Cpu, 
  ArrowRight, Users, ChevronRight, Star,
  Bell, Heart, Layout, Smartphone, Palette, Flame, MessageCircle, BookOpen, Calendar
} from 'lucide-react';
import { HACKATHONS } from '../data/hackathons';
import { DEV_TOOLS } from '../data/devTools';
import { SHOWCASE_PROJECTS } from '../data/showcaseProjects';
import { formatDateString } from '../utils/dateUtils';
import { useAuth } from '../context/AuthContext';

interface HeroSectionProps {
  onStartLearning: () => void;
  onExploreHackathons: () => void;
  onOpenPath: (pathId: string) => void;
  onOpenAiBuddy: () => void;
  onOpenStudyPlan: () => void;
  onNavigateTab: (tabId: string) => void;
}

export function HeroSection({
  onStartLearning,
  onExploreHackathons,
  onOpenPath,
  onOpenAiBuddy,
  onOpenStudyPlan,
  onNavigateTab
}: HeroSectionProps) {
  const { profile, firebaseUser } = useAuth();
  const [alertEnabled, setAlertEnabled] = useState(true);

  const featuredHackathon = HACKATHONS[0];

  const heroCategoryGrid = [
    { id: 'web-dev', title: 'Web Development', icon: Globe, color: 'text-blue-500 bg-blue-500/10' },
    { id: 'python-dev', title: 'Python Programming', icon: Code2, color: 'text-yellow-500 bg-yellow-500/10' },
    { id: 'ai-ml', title: 'AI & ML', icon: Cpu, color: 'text-purple-500 bg-purple-500/10' },
    { id: 'app-dev', title: 'App Development', icon: Smartphone, color: 'text-emerald-500 bg-emerald-500/10' },
    { id: 'game-dev', title: 'Game Development', icon: Layout, color: 'text-pink-500 bg-pink-500/10' },
    { id: 'ui-ux', title: 'UI/UX Design', icon: Palette, color: 'text-amber-500 bg-amber-500/10' },
  ];

  const heroToolsGrid = DEV_TOOLS.slice(0, 6);

  return (
    <div className="space-y-12 pb-16">
      {/* Personalized Student Dashboard Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.fullName}
                className="w-11 h-11 rounded-xl object-cover shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-pink-500 via-purple-600 to-cyan-500 text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                {(profile?.fullName || firebaseUser?.displayName || 'HB').slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                Welcome back, {profile?.fullName || firebaseUser?.displayName || 'Student Developer'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {profile?.college || 'Set your college'} · {profile?.course || 'Set your course'} · {profile?.academicYear || '1st Year'}
              </div>
              {(profile?.skills?.length || 0) > 0 && (
                <div className="text-[11px] text-purple-600 dark:text-cyan-400 truncate mt-0.5">
                  Skills: {profile!.skills.slice(0, 5).join(' · ')}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('profile')}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 shrink-0 cursor-pointer whitespace-nowrap"
          >
            Edit Student Profile
          </button>
        </div>
      </section>

      {/* Hero Section Container matching attached mockup */}
      <section className="relative overflow-hidden pt-8 pb-12 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 text-white p-6 sm:p-10 border border-purple-500/20 shadow-2xl">
        {/* Glowing background shapes */}
        <div className="absolute -top-10 right-0 w-96 h-96 bg-pink-500/20 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-cyan-500/15 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs text-pink-300 font-semibold">
              <Rocket className="w-3.5 h-3.5 text-pink-400" />
              <span>Learn · Build · Compete · Grow.</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
              Your Journey From Beginner to{' '}
              <span className="bg-gradient-to-r from-pink-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent">
                Developer
              </span>{' '}
              Starts Here.
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Learn new technologies, build real-world projects and never miss an opportunity to showcase your skills in global hackathons.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={onStartLearning}
                className="px-6 py-3.5 text-sm font-bold text-white bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 hover:opacity-90 rounded-2xl shadow-lg shadow-pink-500/25 transition-all flex items-center gap-2 cursor-pointer glow-pink"
              >
                <span>Start Learning</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onExploreHackathons}
                className="px-6 py-3.5 text-sm font-bold text-white bg-slate-900/80 border border-purple-400/40 hover:border-pink-400 rounded-2xl transition-all flex items-center gap-2 cursor-pointer backdrop-blur-md"
              >
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>Explore Hackathons</span>
              </button>
            </div>
          </div>

          {/* Hero Right Visual / Feature Cards (Matching mascot layout) */}
          <div className="lg:col-span-5 relative flex flex-col items-center justify-center">
            {/* Feature Floating Badges */}
            <div className="w-full space-y-3 relative z-10 max-w-sm">
              <div className="p-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl flex items-center gap-3 text-xs font-semibold shadow-xl">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/30 flex items-center justify-center text-cyan-300">
                  <Code2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-white">Learn Coding</div>
                  <div className="text-[10px] text-slate-300">9 Interactive Paths</div>
                </div>
              </div>

              <div className="p-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl flex items-center gap-3 text-xs font-semibold shadow-xl translate-x-4">
                <div className="w-8 h-8 rounded-xl bg-purple-500/30 flex items-center justify-center text-purple-300">
                  <Terminal className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-white">Build Projects</div>
                  <div className="text-[10px] text-slate-300">Real-world Code Sandboxes</div>
                </div>
              </div>

              <div className="p-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl flex items-center gap-3 text-xs font-semibold shadow-xl">
                <div className="w-8 h-8 rounded-xl bg-amber-500/30 flex items-center justify-center text-amber-300">
                  <Trophy className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-white">Join Hackathons</div>
                  <div className="text-[10px] text-slate-300">$80,000+ Prize Pool</div>
                </div>
              </div>
            </div>

            {/* Slogan */}
            <div className="mt-6 text-center font-extrabold text-2xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-purple-200 to-cyan-300 italic">
              Code · Create · Innovate
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid Section (Matching attached screenshot layout) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">

        {/* Card 1: Upcoming Hackathons (Google Solutions Challenge style) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-4 shadow-sm transition-colors">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
                <Flame className="w-4 h-4 text-orange-500" />
                <span>Upcoming Hackathons</span>
              </div>
              <button
                onClick={onExploreHackathons}
                className="text-xs font-semibold text-pink-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {featuredHackathon.title}
                  </h4>
                  <span className="text-[10px] font-mono text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded mt-1 inline-block">
                    {featuredHackathon.mode}
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1 font-mono text-[11px]">
                <div>📅 {formatDateString(featuredHackathon.startDate)} – {formatDateString(featuredHackathon.endDate)}</div>
                <div className="text-rose-500 font-semibold">⏰ Reg Closes: {formatDateString(featuredHackathon.registrationDeadline)}</div>
                <div className="text-emerald-600 dark:text-emerald-400 font-bold">🏆 {featuredHackathon.prizePool}</div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={onExploreHackathons}
                  className="py-2 text-xs font-semibold text-white bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90 rounded-xl cursor-pointer shadow-sm"
                >
                  Register Now →
                </button>
                <button
                  onClick={() => onNavigateTab('calendar')}
                  className="py-2 text-xs font-semibold text-cyan-600 dark:text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 rounded-xl cursor-pointer flex items-center justify-center gap-1"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Calendar</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Popular Learning Paths Grid */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-4 shadow-sm transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
              <BookOpen className="w-4 h-4 text-cyan-500" />
              <span>Popular Learning Paths</span>
            </div>
            <button
              onClick={onStartLearning}
              className="text-xs font-semibold text-pink-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {heroCategoryGrid.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.id}
                  onClick={() => onOpenPath(cat.id)}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 hover:border-cyan-500/50 flex flex-col items-center justify-center text-center space-y-1.5 transition-all cursor-pointer group"
                >
                  <div className={`p-2 rounded-xl ${cat.color} group-hover:scale-110 transition-transform`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 line-clamp-1">
                    {cat.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Card 3: Developer Tools Directory Teaser */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-4 shadow-sm transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
              <Code2 className="w-4 h-4 text-purple-500" />
              <span>Developer Tools</span>
            </div>
            <button
              onClick={() => onNavigateTab('tools')}
              className="text-xs font-semibold text-pink-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {heroToolsGrid.map((tool) => (
              <div
                key={tool.id}
                onClick={() => onNavigateTab('tools')}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-center flex flex-col items-center justify-center space-y-1 cursor-pointer hover:border-purple-500/50 transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center font-bold text-xs">
                  {tool.name[0]}
                </div>
                <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 truncate w-full">
                  {tool.name.split(' ')[0]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Card 4: Meet Your AI Developer Buddy Banner */}
        <div className="lg:col-span-4 bg-gradient-to-br from-purple-900/90 via-slate-900 to-indigo-950 border border-purple-500/40 rounded-3xl p-6 text-white space-y-4 flex flex-col justify-between shadow-lg">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-300 bg-purple-500/20 px-2.5 py-0.5 rounded-full">
              <Sparkles className="w-3 h-3" />
              <span>AI Developer Buddy ✨</span>
            </div>
            <h3 className="text-xl font-bold">Ask questions & build with confidence!</h3>
            <p className="text-xs text-slate-300">
              Instant code review, hackathon pitch advice, and automated bug fixes powered by Gemini 3.8 Flash.
            </p>
          </div>

          <button
            onClick={onOpenAiBuddy}
            className="w-full py-2.5 text-xs font-bold text-purple-950 bg-white hover:bg-slate-100 rounded-2xl transition-colors cursor-pointer shadow-md flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat Now →</span>
          </button>
        </div>

        {/* Card 5: Trending Projects Strip */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm transition-colors flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
              <Star className="w-4 h-4 text-amber-500" />
              <span>Trending Projects</span>
            </div>
            <button
              onClick={() => onNavigateTab('showcase')}
              className="text-xs font-semibold text-pink-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            {SHOWCASE_PROJECTS.map((sp) => (
              <div
                key={sp.id}
                onClick={() => onNavigateTab('showcase')}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 hover:border-amber-500/40 flex items-center justify-between text-xs cursor-pointer"
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{sp.title}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{sp.author}</div>
                </div>
                <div className="flex items-center gap-1 text-amber-500 font-mono font-bold text-[11px]">
                  <Heart className="w-3 h-3 fill-amber-500" />
                  <span>{sp.likes}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card 6: Join Community & Notification Alert Toggle */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm transition-colors flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
              <Users className="w-4 h-4 text-blue-500" />
              <span>Join Developer Community</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Connect, collaborate, and find team members with over +2.5K active student developers.
            </p>
          </div>

          {/* Toggle Alert Card */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">Never Miss a Hackathon!</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400">Enable instant alerts</div>
              </div>
            </div>

            <button
              onClick={() => setAlertEnabled(!alertEnabled)}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                alertEnabled ? 'bg-pink-500' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform shadow-md ${
                  alertEnabled ? 'right-0.5' : 'left-0.5'
                }`}
              />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
