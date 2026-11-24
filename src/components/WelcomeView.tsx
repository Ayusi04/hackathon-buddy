import { useState } from 'react';
import {
  ArrowRight,
  Bot,
  Braces,
  Code2,
  Cpu,
  GitBranch,
  Layers,
  Rocket,
  Sparkles,
  Terminal,
  Trophy,
  Wrench,
  BookOpen,
} from 'lucide-react';
import heroIllustration from '../assets/images/hackathon_buddy_welcome_hero_1795493347126.jpg';

interface WelcomeViewProps {
  isAuthenticated: boolean;
  onExplore: (preferredTab?: string) => void;
}

interface HighlightCard {
  id: string;
  emoji: string;
  title: string;
  description: string;
  targetTab: string;
  accentClass: string;
  glowClass: string;
  icon: typeof BookOpen;
}

const HIGHLIGHT_CARDS: HighlightCard[] = [
  {
    id: 'learn-build',
    emoji: '📚',
    title: 'Learn & Build',
    description: 'Learn technologies through practical projects.',
    targetTab: 'academy',
    accentClass: 'from-violet-500/20 to-fuchsia-500/10 text-violet-300 border-violet-400/20',
    glowClass: 'group-hover:border-violet-400/50 group-hover:shadow-violet-500/20',
    icon: BookOpen,
  },
  {
    id: 'explore-tools',
    emoji: '🛠️',
    title: 'Explore Tools',
    description: 'Discover the latest developer platforms.',
    targetTab: 'tools',
    accentClass: 'from-rose-500/20 to-orange-500/10 text-orange-300 border-orange-400/20',
    glowClass: 'group-hover:border-orange-400/50 group-hover:shadow-orange-500/20',
    icon: Wrench,
  },
  {
    id: 'ai-buddy',
    emoji: '🤖',
    title: 'AI Developer Buddy',
    description: 'Get intelligent coding assistance.',
    targetTab: 'playground',
    accentClass: 'from-fuchsia-500/20 to-pink-500/10 text-pink-300 border-pink-400/20',
    glowClass: 'group-hover:border-pink-400/50 group-hover:shadow-pink-500/20',
    icon: Bot,
  },
  {
    id: 'discover-hackathons',
    emoji: '🏆',
    title: 'Discover Hackathons',
    description: 'Find opportunities and never miss deadlines.',
    targetTab: 'radar',
    accentClass: 'from-amber-500/20 to-rose-500/10 text-amber-300 border-amber-400/20',
    glowClass: 'group-hover:border-rose-400/50 group-hover:shadow-rose-500/20',
    icon: Trophy,
  },
];

const PARTICLES = [
  { top: '14%', left: '8%', size: 'w-1.5 h-1.5', color: 'bg-pink-400', delay: '0s' },
  { top: '26%', left: '22%', size: 'w-1 h-1', color: 'bg-violet-300', delay: '0.9s' },
  { top: '18%', left: '48%', size: 'w-1.5 h-1.5', color: 'bg-orange-300', delay: '1.6s' },
  { top: '68%', left: '12%', size: 'w-1 h-1', color: 'bg-fuchsia-300', delay: '0.4s' },
  { top: '76%', left: '41%', size: 'w-1.5 h-1.5', color: 'bg-rose-400', delay: '1.2s' },
  { top: '20%', left: '88%', size: 'w-1.5 h-1.5', color: 'bg-orange-400', delay: '2.1s' },
  { top: '64%', left: '92%', size: 'w-1 h-1', color: 'bg-violet-300', delay: '0.7s' },
  { top: '84%', left: '78%', size: 'w-1.5 h-1.5', color: 'bg-pink-400', delay: '1.9s' },
];

export function WelcomeView({ isAuthenticated, onExplore }: WelcomeViewProps) {
  const [isEntering, setIsEntering] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const handleEnter = (preferredTab?: string) => {
    if (isEntering) return;
    setIsEntering(true);
    window.setTimeout(() => {
      onExplore(preferredTab);
    }, 220);
  };

  return (
    <div
      className={`min-h-screen relative overflow-hidden bg-[#060919] text-slate-100 flex flex-col justify-between transition-all duration-200 ease-out ${
        isEntering ? 'opacity-0 scale-[0.985]' : 'opacity-100 scale-100'
      }`}
    >
      {/* Animated Deep Navy, Dark Purple, Magenta, Coral & Orange Atmospheric Canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,#2b1055_0%,#0b1026_48%,#060919_100%)]" />
        <div className="animate-welcome-drift absolute -top-36 -left-24 w-[34rem] h-[34rem] rounded-full bg-gradient-to-br from-fuchsia-600/30 via-purple-700/25 to-transparent blur-[120px]" />
        <div
          className="animate-welcome-drift absolute top-1/4 -right-24 w-[32rem] h-[32rem] rounded-full bg-gradient-to-bl from-rose-500/25 via-orange-500/20 to-transparent blur-[120px]"
          style={{ animationDelay: '-4s' }}
        />
        <div
          className="animate-welcome-drift absolute -bottom-32 left-1/3 w-[30rem] h-[30rem] rounded-full bg-gradient-to-tr from-violet-600/25 via-pink-500/20 to-transparent blur-[130px]"
          style={{ animationDelay: '-8s' }}
        />

        {/* Subtle geometric grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />

        {/* Subtle animated particles */}
        {PARTICLES.map((particle, idx) => (
          <span
            key={idx}
            style={{ top: particle.top, left: particle.left, animationDelay: particle.delay }}
            className={`animate-welcome-particle absolute rounded-full ${particle.size} ${particle.color}`}
          />
        ))}
      </div>

      {/* Top Navigation Bar (3-Zone Contract) */}
      <header className="relative z-20 w-full border-b border-white/10 bg-[#070a1c]/60 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Clean Brand Wordmark */}
          <div className="animate-welcome-logo flex items-center gap-3 whitespace-nowrap shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 via-purple-600 to-orange-400 flex items-center justify-center text-white shadow-lg shadow-pink-500/30">
              <Rocket className="w-4 h-4" />
            </div>
            <span className="text-base sm:text-lg font-extrabold tracking-tight bg-gradient-to-r from-white via-pink-200 to-orange-200 bg-clip-text text-transparent">
              HACKATHON BUDDY
            </span>
          </div>

          {/* Zone 2: Concise Anchor Navigation Links */}
          <nav aria-label="Welcome highlights" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="#learn-build" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Learn &amp; Build
            </a>
            <a href="#explore-tools" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Dev Tools
            </a>
            <a href="#ai-buddy" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              AI Buddy
            </a>
            <a href="#discover-hackathons" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Hackathons
            </a>
          </nav>

          {/* Zone 3: Single Clean Entry Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleEnter()}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 hover:border-pink-400/50 text-xs font-semibold text-white transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? 'Go to Dashboard' : 'Sign In'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Welcome Hero Section */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-14 flex flex-col justify-center gap-12 lg:gap-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Hero Copy & CTA */}
          <div className="lg:col-span-6 space-y-6">
            {/* Animated Brand Emblem Lockup */}
            <div className="animate-welcome-logo inline-flex items-center gap-3.5 pr-5 pl-2.5 py-2 rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/15 shadow-lg shadow-purple-950/50">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-500 via-violet-600 to-orange-400 flex items-center justify-center text-white shadow-md shadow-pink-500/30">
                <Terminal className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-xs font-extrabold tracking-wide text-white">HACKATHON BUDDY</div>
                <div className="text-[11px] font-medium text-pink-200/90">Student Developer Platform</div>
              </div>
            </div>

            {/* Main Heading */}
            <h1
              className="animate-welcome-fade-1 font-extrabold tracking-tight leading-[1.08] text-white text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.75rem)' }}
            >
              Welcome to{' '}
              <span className="bg-gradient-to-r from-pink-400 via-fuchsia-300 to-orange-300 bg-clip-text text-transparent">
                Hackathon Buddy!
              </span>
            </h1>

            {/* Subtitle */}
            <p className="animate-welcome-fade-2 text-lg sm:text-xl font-semibold text-violet-100/95 leading-snug max-w-xl">
              Your journey from beginner to developer starts here.
            </p>

            {/* Supporting Text */}
            <p className="animate-welcome-fade-3 text-sm sm:text-base text-slate-300/90 leading-relaxed max-w-xl">
              Discover new technologies, explore powerful developer tools, build real-world projects and never miss an opportunity to showcase your skills.
            </p>

            {/* Single Prominent Animated CTA Button */}
            <div className="animate-welcome-fade-4 pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => handleEnter()}
                className="group relative inline-flex items-center gap-3 px-7 py-4 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-600 to-orange-500 text-white font-bold text-sm sm:text-base shadow-2xl shadow-pink-500/30 hover:shadow-orange-500/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
              >
                <span className="relative z-10 flex items-center gap-2.5">
                  <span aria-hidden="true">🚀</span>
                  <span>Explore Hackathon Buddy</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </button>
            </div>
          </div>

          {/* Right Animated Developer Visual Showcase */}
          <div className="lg:col-span-6 relative flex items-center justify-center">
            {/* Soft aura glow behind illustration */}
            <div
              aria-hidden="true"
              className="absolute inset-4 rounded-3xl bg-gradient-to-tr from-violet-600/35 via-pink-500/25 to-orange-500/30 blur-3xl pointer-events-none"
            />

            <div className="relative w-full max-w-xl">
              {/* Main Glassmorphic Illustration Card */}
              <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-[#0f1330]/80 backdrop-blur-xl shadow-2xl shadow-purple-950/60 aspect-[4/3]">
                {!imageFailed ? (
                  <img
                    src={heroIllustration}
                    alt="Student developer coding on a laptop surrounded by glowing holographic code and AI tools"
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#12163b] via-[#26124d] to-[#1a0d38] flex flex-col items-center justify-center p-8 text-center gap-4">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-pink-500 via-purple-600 to-orange-400 flex items-center justify-center text-white shadow-xl">
                      <Code2 className="w-10 h-10" />
                    </div>
                    <p className="text-sm font-semibold text-slate-200">
                      Interactive Student Developer Workspace
                    </p>
                  </div>
                )}

                {/* Measured scrim at bottom edge for clean depth */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#070a1c]/80 via-transparent to-transparent pointer-events-none"
                />

                {/* Bottom glass caption inside visual */}
                <div className="absolute bottom-4 left-4 right-4 px-4 py-3 rounded-2xl bg-[#090d24]/70 backdrop-blur-md border border-white/15 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-pink-500 to-orange-400 flex items-center justify-center text-white shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">AI-Guided Project Workspace</div>
                      <div className="text-[11px] text-slate-300 truncate">Code Sandbox · Roadmaps · Hackathons</div>
                    </div>
                  </div>
                  <Cpu className="w-4 h-4 text-orange-300 shrink-0" />
                </div>
              </div>

              {/* Floating Programming Symbols & Tool Icons */}
              <div
                aria-hidden="true"
                className="animate-welcome-float hidden sm:flex absolute -top-4 -left-4 px-3.5 py-2.5 rounded-2xl bg-[#111538]/85 backdrop-blur-xl border border-violet-400/35 shadow-xl shadow-purple-950/50 items-center gap-2"
              >
                <Braces className="w-4 h-4 text-pink-400" />
                <span className="font-mono text-xs font-semibold text-pink-200">{'{ code }'}</span>
              </div>

              <div
                aria-hidden="true"
                className="animate-welcome-float-slow hidden sm:flex absolute -top-5 right-6 px-3.5 py-2.5 rounded-2xl bg-[#111538]/85 backdrop-blur-xl border border-orange-400/35 shadow-xl shadow-orange-950/40 items-center gap-2"
                style={{ animationDelay: '-1.5s' }}
              >
                <Sparkles className="w-4 h-4 text-orange-300" />
                <span className="font-mono text-xs font-semibold text-orange-200">&lt;AI /&gt;</span>
              </div>

              <div
                aria-hidden="true"
                className="animate-welcome-float hidden sm:flex absolute top-1/3 -right-5 p-3 rounded-2xl bg-[#111538]/85 backdrop-blur-xl border border-pink-400/35 shadow-xl"
                style={{ animationDelay: '-2.6s' }}
              >
                <GitBranch className="w-5 h-5 text-rose-300" />
              </div>

              <div
                aria-hidden="true"
                className="animate-welcome-float-slow hidden sm:flex absolute bottom-20 -left-5 p-3 rounded-2xl bg-[#111538]/85 backdrop-blur-xl border border-violet-400/35 shadow-xl"
                style={{ animationDelay: '-0.8s' }}
              >
                <Layers className="w-5 h-5 text-violet-300" />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Highlights: 4 Feature Cards */}
        <section id="highlights" aria-label="Platform highlights" className="pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HIGHLIGHT_CARDS.map((card, index) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  id={card.id}
                  type="button"
                  onClick={() => handleEnter(card.targetTab)}
                  style={{ animationDelay: `${0.12 + index * 0.07}s` }}
                  className={`animate-welcome-fade-2 group text-left p-5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] backdrop-blur-xl border border-white/10 transition-all duration-200 hover:-translate-y-1 shadow-lg shadow-black/20 cursor-pointer flex flex-col justify-between gap-4 ${card.glowClass}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl bg-gradient-to-br border flex items-center justify-center shrink-0 ${card.accentClass}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-lg" aria-hidden="true">
                      {card.emoji}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="text-base font-bold text-white group-hover:text-pink-200 transition-colors">
                      {card.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed">
                      {card.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-300/90 group-hover:text-orange-200">
                    <span>Get Started</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#060919]/70 backdrop-blur-md py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-200">HACKATHON BUDDY</span>
            <span aria-hidden="true">·</span>
            <span>Learn. Build. Compete. Grow.</span>
          </div>
          <span>Built for Student Developers</span>
        </div>
      </footer>
    </div>
  );
}
