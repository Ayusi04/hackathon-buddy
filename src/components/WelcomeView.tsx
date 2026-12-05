import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  BookOpen,
  Braces,
  ChevronDown,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Layers,
  Rocket,
  Sparkles,
  Terminal,
  Trophy,
  Wrench,
} from 'lucide-react';
import heroIllustration from '../assets/images/hackathon_buddy_welcome_hero_1795493347126.jpg';
import { CosmicBackdrop, GlowingOrb, TiltCard } from './ui/MotionPrimitives';

interface WelcomeViewProps {
  isAuthenticated: boolean;
  onExplore: (preferredTab?: string) => void;
}

interface FeatureCard {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  targetTab: string;
  accentGradient: string;
  iconColor: string;
  icon: typeof BookOpen;
}

const FEATURE_CARDS: FeatureCard[] = [
  {
    id: 'learn-build',
    eyebrow: '01 · GAMIFIED ROADMAP',
    title: '9-Stage Hackathon Mastery',
    description:
      'Step seamlessly from understanding problem statements to UI/UX, full-stack coding, API integration, and live deployment.',
    targetTab: 'academy',
    accentGradient: 'from-purple-500/20 via-indigo-500/10 to-transparent',
    iconColor: 'text-purple-400',
    icon: BookOpen,
  },
  {
    id: 'ai-buddy',
    eyebrow: '02 · AI COMPANION',
    title: 'AI Mentor & Debug Suite',
    description:
      'Brainstorm winning ideas, get beginner-friendly code explanations, autofix runtime bugs, and score your hackathon readiness.',
    targetTab: 'ai-features',
    accentGradient: 'from-cyan-500/20 via-blue-500/10 to-transparent',
    iconColor: 'text-cyan-400',
    icon: Bot,
  },
  {
    id: 'project-workspace',
    eyebrow: '03 · LIVE WORKSPACE',
    title: 'Multi-File Code Sandbox',
    description:
      'Write HTML, CSS, JavaScript, Python, or C++ in-browser with live web preview, execution diff comparison, and milestone tracking.',
    targetTab: 'playground',
    accentGradient: 'from-pink-500/20 via-purple-500/10 to-transparent',
    iconColor: 'text-pink-400',
    icon: Code2,
  },
  {
    id: 'discover-hackathons',
    eyebrow: '04 · LIVE RADAR',
    title: 'Hackathons & Dev Tools',
    description:
      'Track national & regional student hackathons, college tech events, curated developer tools, and team-finding opportunities.',
    targetTab: 'radar',
    accentGradient: 'from-blue-500/20 via-cyan-500/10 to-transparent',
    iconColor: 'text-blue-400',
    icon: Trophy,
  },
];

const JOURNEY_PREVIEW_STAGES = [
  { num: '01', name: 'Problem', detail: 'Decode judging rubrics & pain points' },
  { num: '02', name: 'Ideation', detail: 'Shape a sharp, feasible MVP concept' },
  { num: '03', name: 'UI/UX', detail: 'Wireframe crisp, demo-ready screens' },
  { num: '04', name: 'Frontend', detail: 'Build interactive React & Tailwind UI' },
  { num: '05', name: 'Backend', detail: 'Create Express/FastAPI endpoints' },
  { num: '06', name: 'Database', detail: 'Persist state securely with cloud rules' },
  { num: '07', name: 'AI / APIs', detail: 'Integrate Gemini & third-party APIs' },
  { num: '08', name: 'GitHub', detail: 'Ship clean commits & documentation' },
  { num: '09', name: 'Deploy', detail: 'Launch live URL & deliver your pitch' },
];

export function WelcomeView({ isAuthenticated, onExplore }: WelcomeViewProps) {
  const prefersReduced = useReducedMotion();
  const [isEntering, setIsEntering] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [selectedStageIdx, setSelectedStageIdx] = useState(1);

  const handleEnter = (preferredTab?: string) => {
    if (isEntering) return;
    setIsEntering(true);
    window.setTimeout(() => {
      onExplore(preferredTab);
    }, 200);
  };

  const scrollToFeatures = () => {
    const el = document.getElementById('features-showcase');
    if (el) {
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  };

  return (
    <div
      className={`dark min-h-screen relative overflow-x-hidden bg-[#060919] text-slate-100 flex flex-col justify-between transition-all duration-200 ease-out ${
        isEntering ? 'opacity-0 scale-[0.985]' : 'opacity-100 scale-100'
      }`}
    >
      <CosmicBackdrop intense />

      {/* Top Navigation Bar */}
      <header className="relative z-20 w-full border-b border-white/10 bg-[#060919]/70 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-400 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/30">
              <Rocket className="w-4 h-4" />
            </div>
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-white">
              HACKATHON <span className="text-cyan-400">BUDDY</span>
            </span>
          </div>

          <nav
            aria-label="Landing highlights"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
          >
            <a
              href="#features-showcase"
              className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#journey-map"
              className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
            >
              9-Stage Journey
            </a>
            <button
              type="button"
              onClick={() => handleEnter('academy')}
              className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Roadmap
            </button>
            <button
              type="button"
              onClick={() => handleEnter('radar')}
              className="hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Hackathons
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleEnter()}
              className="px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 hover:border-cyan-400/50 text-xs font-semibold text-white transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? 'Open Workspace' : 'Sign In'}
            </button>
          </div>
        </div>
      </header>

      {/* Above-the-Fold Hero Section */}
      <main className="relative z-10 flex-1">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy & Two Primary CTAs */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              {/* Brand Eyebrow Lockup */}
              <div className="inline-flex items-center gap-3 pr-4 pl-2 py-1.5 rounded-2xl bg-white/[0.05] backdrop-blur-xl border border-white/12 shadow-lg shadow-purple-950/40">
                <GlowingOrb size="xs" active={false} />
                <span className="text-xs font-mono uppercase tracking-widest text-cyan-300">
                  AI-Powered Student Launchpad
                </span>
              </div>

              {/* Exact Required Headline with Animated Gradient Typography */}
              <h1
                className="font-extrabold tracking-tight leading-[1.06] text-white text-balance"
                style={{ fontSize: 'clamp(2.2rem, 4.3vw, 3.85rem)' }}
              >
                From Zero Ideas to{' '}
                <span className="text-gradient-animated">
                  Your First Hackathon Win.
                </span>
              </h1>

              {/* Exact Required Supporting Text */}
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Your personal AI companion to understand, build, and launch your first hackathon project.
              </p>

              {/* Two Prominent CTA Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <motion.button
                  type="button"
                  onClick={() => handleEnter()}
                  whileHover={prefersReduced ? undefined : { scale: 1.02, y: -2 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                  className="group inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-purple-600 to-pink-500 text-white font-bold text-sm sm:text-base shadow-2xl shadow-purple-600/35 hover:shadow-cyan-500/30 transition-shadow cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  <Rocket className="w-4 h-4" />
                  <span>{isAuthenticated ? 'Enter Dashboard' : 'Start Your Journey'}</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </motion.button>

                <motion.button
                  type="button"
                  onClick={scrollToFeatures}
                  whileHover={prefersReduced ? undefined : { scale: 1.02, y: -2 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                  className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 hover:border-cyan-400/45 text-white font-semibold text-sm sm:text-base backdrop-blur-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-4 h-4 text-cyan-300" />
                  <span>Explore Features</span>
                </motion.button>
              </div>

              {/* Quiet monospace capability markers */}
              <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  Live Code Sandbox
                </span>
                <span className="text-slate-600">·</span>
                <span className="flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5 text-purple-400" />
                  Gemini AI Mentor
                </span>
                <span className="text-slate-600">·</span>
                <span className="flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-pink-400" />
                  Hackathon Radar
                </span>
              </div>
            </motion.div>

            {/* Right Interactive 3D-Inspired Holographic Showcase */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative flex items-center justify-center"
            >
              <div
                aria-hidden="true"
                className="absolute inset-4 rounded-3xl bg-gradient-to-tr from-cyan-500/25 via-purple-600/30 to-pink-500/20 blur-3xl pointer-events-none"
              />

              <div className="relative w-full max-w-xl">
                <TiltCard
                  maxTilt={7}
                  className="relative rounded-3xl overflow-hidden border border-white/15 bg-[#0c1229]/85 backdrop-blur-2xl shadow-2xl shadow-purple-950/70"
                >
                  <div className="relative aspect-[16/11] overflow-hidden">
                    {!imageFailed ? (
                      <img
                        src={heroIllustration}
                        alt="Student developer workspace with holographic code and AI assistant"
                        referrerPolicy="no-referrer"
                        onError={() => setImageFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#0f1636] via-[#1c1347] to-[#0b1026] flex flex-col items-center justify-center p-8 text-center gap-4">
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-cyan-400 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-xl">
                          <Code2 className="w-10 h-10" />
                        </div>
                        <p className="text-sm font-semibold text-slate-200">
                          Interactive AI Developer Launchpad
                        </p>
                      </div>
                    )}

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#060919] via-[#060919]/30 to-transparent pointer-events-none"
                    />

                    {/* Interactive Mini Mission Preview Strip */}
                    <div className="absolute bottom-3 left-3 right-3 rounded-2xl bg-[#070b1e]/85 backdrop-blur-xl border border-white/15 p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <GlowingOrb size="sm" active={true} />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">
                              Stage {JOURNEY_PREVIEW_STAGES[selectedStageIdx].num}:{' '}
                              {JOURNEY_PREVIEW_STAGES[selectedStageIdx].name}
                            </div>
                            <div className="text-[11px] text-cyan-200/80 truncate">
                              {JOURNEY_PREVIEW_STAGES[selectedStageIdx].detail}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEnter('academy');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-[11px] font-semibold text-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Open Path
                        </button>
                      </div>

                      <div className="grid grid-cols-9 gap-1">
                        {JOURNEY_PREVIEW_STAGES.map((st, idx) => (
                          <button
                            key={st.num}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedStageIdx(idx);
                            }}
                            title={`Stage ${st.num}: ${st.name}`}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                              idx === selectedStageIdx
                                ? 'bg-gradient-to-r from-cyan-400 to-purple-500 scale-y-125'
                                : idx < selectedStageIdx
                                ? 'bg-cyan-400/50'
                                : 'bg-white/15 hover:bg-white/30'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </TiltCard>

                {/* Floating Tech Symbol Pills (Pure Decorative Ambient Nodes) */}
                <div
                  aria-hidden="true"
                  className="animate-welcome-float hidden sm:flex absolute -top-4 -left-4 px-3.5 py-2 rounded-2xl bg-[#0e1535]/90 backdrop-blur-xl border border-cyan-400/30 shadow-xl items-center gap-2"
                >
                  <Braces className="w-4 h-4 text-cyan-400" />
                  <span className="font-mono text-xs font-semibold text-cyan-200">{'{ ship: true }'}</span>
                </div>

                <div
                  aria-hidden="true"
                  className="animate-welcome-float-slow hidden sm:flex absolute -top-5 right-6 px-3.5 py-2 rounded-2xl bg-[#0e1535]/90 backdrop-blur-xl border border-purple-400/35 shadow-xl items-center gap-2"
                  style={{ animationDelay: '-1.5s' }}
                >
                  <Cpu className="w-4 h-4 text-purple-300" />
                  <span className="font-mono text-xs font-semibold text-purple-200">&lt;GeminiAI /&gt;</span>
                </div>

                <div
                  aria-hidden="true"
                  className="animate-welcome-float hidden sm:flex absolute top-1/3 -right-5 p-3 rounded-2xl bg-[#0e1535]/90 backdrop-blur-xl border border-pink-400/30 shadow-xl"
                  style={{ animationDelay: '-2.6s' }}
                >
                  <GitBranch className="w-5 h-5 text-pink-300" />
                </div>

                <div
                  aria-hidden="true"
                  className="animate-welcome-float-slow hidden sm:flex absolute bottom-24 -left-5 p-3 rounded-2xl bg-[#0e1535]/90 backdrop-blur-xl border border-blue-400/30 shadow-xl"
                  style={{ animationDelay: '-0.8s' }}
                >
                  <Database className="w-5 h-5 text-blue-300" />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Animated Scroll Indicator */}
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={scrollToFeatures}
              aria-label="Scroll to explore features"
              className="flex flex-col items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              <span>Scroll to Explore</span>
              <motion.span
                animate={prefersReduced ? undefined : { y: [0, 5, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ChevronDown className="w-4 h-4 text-cyan-400" />
              </motion.span>
            </button>
          </div>
        </section>

        {/* Feature Showcase Grid */}
        <section
          id="features-showcase"
          aria-label="Platform capabilities"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 space-y-12"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-t border-white/10 pt-10">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-cyan-400 mb-2">
                Platform Architecture
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Everything you need to build and win.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => handleEnter()}
              className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-300 hover:text-cyan-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Launch Full Platform</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <TiltCard key={card.id} maxTilt={5}>
                  <button
                    type="button"
                    onClick={() => handleEnter(card.targetTab)}
                    className="w-full h-full text-left p-6 rounded-2xl bg-[#0d142d]/75 hover:bg-[#111b3d]/85 backdrop-blur-xl border border-white/10 hover:border-cyan-400/35 transition-colors cursor-pointer flex flex-col justify-between gap-5 relative overflow-hidden group"
                  >
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 bg-gradient-to-br ${card.accentGradient} opacity-70 pointer-events-none`}
                    />

                    <div className="relative space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                          {card.eyebrow}
                        </span>
                        <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
                          <Icon className={`w-5 h-5 ${card.iconColor}`} />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-base font-bold text-white group-hover:text-cyan-200 transition-colors">
                          {card.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed">
                          {card.description}
                        </p>
                      </div>
                    </div>

                    <div className="relative flex items-center gap-1.5 text-xs font-semibold text-cyan-300 group-hover:text-cyan-200">
                      <span>Open Workspace</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                  </button>
                </TiltCard>
              );
            })}
          </div>

          {/* 9-Stage Journey Strip */}
          <div
            id="journey-map"
            className="rounded-3xl border border-white/10 bg-[#0b1129]/80 backdrop-blur-xl p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-purple-300">
                  <Layers className="w-3.5 h-3.5" />
                  <span>9-Stage Hackathon Blueprint</span>
                </div>
                <h3 className="text-xl font-extrabold text-white">
                  Follow a guided path from blank canvas to live deployment
                </h3>
              </div>
              <button
                type="button"
                onClick={() => handleEnter('academy')}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white text-xs font-bold shadow-lg shadow-purple-500/20 hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 self-start md:self-auto"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Explore Interactive Roadmap</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2.5">
              {JOURNEY_PREVIEW_STAGES.map((stage) => (
                <button
                  key={stage.num}
                  type="button"
                  onClick={() => handleEnter('academy')}
                  className="text-left p-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-purple-400/40 transition-all cursor-pointer group"
                >
                  <div className="text-[10px] font-mono text-cyan-400">{stage.num}</div>
                  <div className="text-xs font-bold text-white mt-0.5 group-hover:text-cyan-200 truncate">
                    {stage.name}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#060919]/80 backdrop-blur-md py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-200">HACKATHON BUDDY</span>
            <span aria-hidden="true">·</span>
            <span>Learn. Build. Compete. Launch.</span>
          </div>
          <span>AI-Powered Platform for Student Developers</span>
        </div>
      </footer>
    </div>
  );
}
