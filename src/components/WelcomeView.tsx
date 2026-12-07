import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  Braces,
  ChevronDown,
  Code2,
  Compass,
  Cpu,
  Database,
  GitBranch,
  Layers,
  Lightbulb,
  Palette,
  Presentation,
  Rocket,
  Sparkles,
  Terminal,
  Trophy,
  Zap,
} from 'lucide-react';
import creativeLaptopPlum from '../assets/images/creative_laptop_plum_1796655284029.jpg';
import { CosmicBackdrop, MagneticButton, ScrollReveal, TiltCard } from './ui/MotionPrimitives';
import { BuddyMascot } from './ui/BuddyMascot';

interface WelcomeViewProps {
  isAuthenticated: boolean;
  onExplore: (preferredTab?: string) => void;
}

const TOOLKIT_CARDS = [
  {
    id: 'idea-lab',
    num: '01',
    title: 'Idea Lab',
    description:
      'Turn fuzzy interests into clear problem statements, target audiences, and feasible 24-hour MVP concepts powered by AI.',
    targetTab: 'idea-lab',
    icon: Lightbulb,
    accent: 'from-[#B9A1E8]/20 via-[#8E7AAE]/5 to-transparent',
    iconColor: 'text-[#D5FF72]',
  },
  {
    id: 'tech-explorer',
    num: '02',
    title: 'Tech Stack Explorer',
    description:
      'Learn what React, Node.js, Python, Firebase, MongoDB, and Gemini API do — and see visually how they connect together.',
    targetTab: 'tech-explorer',
    icon: Layers,
    accent: 'from-[#D5FF72]/15 via-[#B9A1E8]/5 to-transparent',
    iconColor: 'text-[#B9A1E8]',
  },
  {
    id: 'uiux-studio',
    num: '03',
    title: 'UI/UX Studio',
    description:
      'Experiment interactively with wireframes, responsive layouts, typography pairings, color palettes, and user journeys.',
    targetTab: 'uiux-studio',
    icon: Palette,
    accent: 'from-[#B9A1E8]/20 via-[#D5FF72]/5 to-transparent',
    iconColor: 'text-[#D5FF72]',
  },
  {
    id: 'code-companion',
    num: '04',
    title: 'Code Companion & Sandbox',
    description:
      'Generate beginner code, debug errors in plain English, and run HTML, CSS, JavaScript, Python, or C++ live in-browser.',
    targetTab: 'code-companion',
    icon: Code2,
    accent: 'from-[#D5FF72]/18 via-[#8E7AAE]/5 to-transparent',
    iconColor: 'text-[#D5FF72]',
  },
  {
    id: 'api-github',
    num: '05',
    title: 'API Playground & GitHub Guide',
    description:
      'Send real GET/POST requests, inspect JSON responses, and practice Git commits, branches, and pull requests visually.',
    targetTab: 'api-playground',
    icon: GitBranch,
    accent: 'from-[#B9A1E8]/20 via-[#30253A]/30 to-transparent',
    iconColor: 'text-[#B9A1E8]',
  },
  {
    id: 'pitch-builder',
    num: '06',
    title: 'Pitch Builder & Judge Prep',
    description:
      'Assemble an 8-section hackathon presentation deck, polish your 2-minute demo script, and rehearse with AI Buddy.',
    targetTab: 'pitch-builder',
    icon: Presentation,
    accent: 'from-[#8E7AAE]/25 via-[#D5FF72]/5 to-transparent',
    iconColor: 'text-[#D5FF72]',
  },
];

const JOURNEY_MISSIONS = [
  { num: '01', name: 'Find Your Idea', tab: 'idea-lab' },
  { num: '02', name: 'Research Problem', tab: 'idea-lab' },
  { num: '03', name: 'Choose Stack', tab: 'tech-explorer' },
  { num: '04', name: 'Design UI/UX', tab: 'uiux-studio' },
  { num: '05', name: 'Build Frontend', tab: 'playground' },
  { num: '06', name: 'Connect Backend', tab: 'code-companion' },
  { num: '07', name: 'Integrate APIs', tab: 'api-playground' },
  { num: '08', name: 'Deploy Project', tab: 'github-guide' },
  { num: '09', name: 'Prepare Pitch', tab: 'pitch-builder' },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Pick a Spark in Idea Lab',
    detail:
      'Tell Buddy your interests or college challenge. Get 3 scoped, beginner-ready hackathon concepts with target audiences and tech stacks.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Build Guided Missions Step by Step',
    detail:
      'Unlock 9 visual missions — from wireframing screens and writing frontend code to testing live APIs and pushing clean Git commits.',
    icon: Terminal,
  },
  {
    step: '03',
    title: 'Ship Live & Pitch With Confidence',
    detail:
      'Assemble your 8-slide hackathon pitch deck, evaluate your readiness score, and walk onto demo day knowing every piece works.',
    icon: Trophy,
  },
];

const ORBITING_TECH_ICONS = [
  { label: 'React', angle: 18 },
  { label: 'Node', angle: 78 },
  { label: 'Python', angle: 142 },
  { label: 'APIs', angle: 210 },
  { label: 'Git', angle: 280 },
  { label: 'AI', angle: 332 },
];

export function WelcomeView({ isAuthenticated, onExplore }: WelcomeViewProps) {
  const prefersReduced = useReducedMotion();
  const [isEntering, setIsEntering] = useState(false);
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const [selectedMissionIdx, setSelectedMissionIdx] = useState(0);

  const handleEnter = (preferredTab?: string) => {
    if (isEntering) return;
    setIsEntering(true);
    window.setTimeout(() => {
      onExplore(preferredTab);
    }, 180);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  };

  return (
    <div
      className={`dark min-h-screen relative overflow-x-hidden bg-[#211A29] text-[#F8F5F0] flex flex-col justify-between transition-all duration-200 ease-out ${
        isEntering ? 'opacity-0 scale-[0.985]' : 'opacity-100 scale-100'
      }`}
    >
      <CosmicBackdrop intense />

      {/* Minimal Sticky Top Navigation */}
      <header className="relative z-20 w-full border-b border-[#B9A1E8]/15 bg-[#211A29]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <img
              src="/assets/aistudio/image_e5aee975.png"
              alt="Hackathon Buddy Logo"
              className="w-10 h-10 rounded-xl object-cover shadow-lg shadow-[#211A29]/50 border border-[#B9A1E8]/40 bg-[#FAF5ED]"
            />
            <div>
              <span className="text-base font-extrabold tracking-tight text-[#F8F5F0] font-display">
                HACKATHON <span className="text-[#D5FF72]">BUDDY</span>
              </span>
              <span className="hidden sm:inline-block ml-2.5 text-[11px] font-mono text-[#B9A1E8]/80">
                The Creative Hackathon Universe
              </span>
            </div>
          </div>

          <nav
            aria-label="Landing navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#B9A1E8]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('confusion-to-creation')}
              className="hover:text-[#D5FF72] transition-colors cursor-pointer"
            >
              Why Buddy
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('toolkit-showcase')}
              className="hover:text-[#D5FF72] transition-colors cursor-pointer"
            >
              Toolkit
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('learn-while-building')}
              className="hover:text-[#D5FF72] transition-colors cursor-pointer"
            >
              9 Missions
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#D5FF72] transition-colors cursor-pointer"
            >
              How It Works
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <MagneticButton
              onClick={() => handleEnter()}
              className="px-4 py-2 rounded-xl bg-[#30253A] hover:bg-[#3B2E47] border border-[#B9A1E8]/30 hover:border-[#D5FF72]/60 text-xs font-semibold text-[#F8F5F0] transition-all cursor-pointer whitespace-nowrap"
            >
              {isAuthenticated ? 'Enter Dashboard' : 'Sign In'}
            </MagneticButton>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        {/* 1. Above-the-Fold Creative Technology Playground Hero */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Headline, Handwritten Annotations, Subtitle & Primary CTAs */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6 relative"
            >
              <div className="inline-flex items-center gap-3 pr-4 pl-2 py-1.5 rounded-2xl bg-[#30253A]/85 backdrop-blur-xl border border-[#B9A1E8]/25 shadow-lg shadow-[#211A29]/60">
                <BuddyMascot size="xs" mood="friendly" />
                <span className="text-xs font-mono uppercase tracking-widest text-[#D5FF72]">
                  The Creative Hackathon Universe
                </span>
              </div>

              <div className="relative">
                <motion.h1
                  initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="font-display font-extrabold tracking-tight leading-[1.03] text-[#F8F5F0] text-balance"
                  style={{ fontSize: 'clamp(2.4rem, 4.6vw, 4rem)' }}
                >
                  Got a crazy idea?{' '}
                  <span className="relative inline-block">
                    <span className="text-gradient-animated">Let&apos;s make it real.</span>
                    {/* Animated Handwritten Underline Annotation */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 260 18"
                      fill="none"
                      className="w-full h-3.5 -mt-1 pointer-events-none"
                    >
                      <motion.path
                        d="M4 12C58 4 156 3 256 11"
                        stroke="#D5FF72"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.85, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </svg>
                  </span>
                </motion.h1>
              </div>

              <p className="text-base sm:text-lg text-[#B9A1E8] leading-relaxed max-w-xl">
                Turn bold student sparks into real working prototypes. Explore creative stacks, test live APIs, and build your first hackathon project side-by-side with Buddy.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4 relative">
                <MagneticButton
                  onClick={() => handleEnter()}
                  className="group inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-[#D5FF72] text-[#211A29] font-extrabold text-sm sm:text-base shadow-2xl shadow-[#D5FF72]/20 hover:brightness-105 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D5FF72]"
                >
                  <Rocket className="w-4 h-4" />
                  <span>Start My Journey</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </MagneticButton>

                <MagneticButton
                  onClick={() => scrollToSection('toolkit-showcase')}
                  className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-[#30253A]/85 hover:bg-[#3D2F4A] border border-[#B9A1E8]/30 hover:border-[#D5FF72]/50 text-[#F8F5F0] font-semibold text-sm sm:text-base backdrop-blur-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-[#D5FF72]" />
                  <span>Explore Features</span>
                </MagneticButton>

                {/* Animated Handwritten Margin Note */}
                <div
                  aria-hidden="true"
                  className="hidden xl:flex items-center gap-1.5 text-[#D5FF72]/90 font-mono text-[11px] -rotate-3 select-none"
                >
                  <svg viewBox="0 0 38 22" fill="none" className="w-8 h-5">
                    <motion.path
                      d="M34 6C24 2 14 7 6 16M6 16L14 17M6 16L7 8"
                      stroke="#D5FF72"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={prefersReduced ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.7, delay: 0.55 }}
                    />
                  </svg>
                  <span>Start in 60s!</span>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-[#8E7AAE]">
                <span className="flex items-center gap-1.5 text-[#F8F5F0]/85">
                  <Lightbulb className="w-3.5 h-3.5 text-[#D5FF72]" />
                  Idea Lab
                </span>
                <span>✦</span>
                <span className="flex items-center gap-1.5 text-[#F8F5F0]/85">
                  <Terminal className="w-3.5 h-3.5 text-[#B9A1E8]" />
                  Live Code Sandbox
                </span>
                <span>✦</span>
                <span className="flex items-center gap-1.5 text-[#F8F5F0]/85">
                  <Bot className="w-3.5 h-3.5 text-[#D5FF72]" />
                  Buddy AI Mentor
                </span>
              </div>
            </motion.div>

            {/* Right Interactive 3D Laptop + Orbiting Elements + Buddy AI Mascot Stage */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative flex items-center justify-center"
            >
              {/* Soft Plum / Lavender / Acid Lime Ambient Glow */}
              <div
                aria-hidden="true"
                className="absolute inset-2 rounded-full bg-gradient-to-tr from-[#B9A1E8]/25 via-[#8E7AAE]/20 to-[#D5FF72]/15 blur-3xl pointer-events-none"
              />

              {/* Subtle Orbiting Decorative Ring & Tech Badges */}
              <motion.div
                aria-hidden="true"
                animate={prefersReduced ? undefined : { rotate: 360 }}
                transition={{ duration: 38, repeat: Infinity, ease: 'linear' }}
                className="hidden sm:block absolute -inset-5 rounded-full border border-dashed border-[#B9A1E8]/20 pointer-events-none"
              >
                {ORBITING_TECH_ICONS.map((item, idx) => {
                  const rad = (item.angle * Math.PI) / 180;
                  const top = `${50 + 48 * Math.sin(rad)}%`;
                  const left = `${50 + 48 * Math.cos(rad)}%`;
                  return (
                    <span
                      key={item.label}
                      style={{ top, left, transform: 'translate(-50%, -50%)' }}
                      className={`absolute px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border shadow-md backdrop-blur-md ${
                        idx % 2 === 0
                          ? 'bg-[#30253A]/95 border-[#D5FF72]/45 text-[#D5FF72]'
                          : 'bg-[#211A29]/95 border-[#B9A1E8]/45 text-[#B9A1E8]'
                      }`}
                    >
                      {item.label}
                    </span>
                  );
                })}
              </motion.div>

              <div className="relative w-full max-w-xl">
                <TiltCard
                  maxTilt={6}
                  className="relative rounded-3xl overflow-hidden border border-[#B9A1E8]/25 bg-[#30253A]/90 backdrop-blur-2xl shadow-2xl shadow-[#211A29]/80"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    {!heroImageFailed ? (
                      <motion.img
                        src={creativeLaptopPlum}
                        alt="3D developer laptop floating in deep plum universe with glowing lavender and acid lime code cards"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImageFailed(true)}
                        animate={prefersReduced ? undefined : { scale: [1, 1.025, 1] }}
                        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#30253A] via-[#211A29] to-[#3B2D49] flex flex-col items-center justify-center p-8 text-center gap-3">
                        <Code2 className="w-12 h-12 text-[#D5FF72]" />
                        <p className="text-sm font-semibold text-[#F8F5F0]">
                          The Creative Hackathon Universe
                        </p>
                      </div>
                    )}

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#211A29] via-[#211A29]/35 to-transparent pointer-events-none"
                    />

                    {/* Interactive Buddy + Mission Rail Overlay */}
                    <div className="absolute bottom-3 left-3 right-3 rounded-2xl bg-[#211A29]/92 backdrop-blur-xl border border-[#B9A1E8]/25 p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <BuddyMascot
                            size="sm"
                            mood="friendly"
                            speechText="Pick a mission dot!"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#F8F5F0] truncate">
                              Mission {JOURNEY_MISSIONS[selectedMissionIdx].num}:{' '}
                              {JOURNEY_MISSIONS[selectedMissionIdx].name}
                            </div>
                            <div className="text-[11px] text-[#B9A1E8] truncate">
                              Buddy guides you step by step — click any mission dot
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEnter(JOURNEY_MISSIONS[selectedMissionIdx].tab);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#D5FF72] hover:brightness-105 text-[11px] font-extrabold text-[#211A29] whitespace-nowrap shrink-0 cursor-pointer shadow-md shadow-[#D5FF72]/15"
                        >
                          Open Step
                        </button>
                      </div>

                      <div className="grid grid-cols-9 gap-1.5">
                        {JOURNEY_MISSIONS.map((m, idx) => (
                          <button
                            key={m.num}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedMissionIdx(idx);
                            }}
                            title={`Mission ${m.num}: ${m.name}`}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                              idx === selectedMissionIdx
                                ? 'bg-[#D5FF72] scale-y-125 shadow-[0_0_8px_#D5FF72]'
                                : idx < selectedMissionIdx
                                ? 'bg-[#B9A1E8]/80'
                                : 'bg-[#8E7AAE]/30 hover:bg-[#B9A1E8]/60'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </TiltCard>

                {/* Floating Code Snippets & Tech Icons */}
                <div
                  aria-hidden="true"
                  className="animate-welcome-float hidden sm:flex absolute -top-4 -left-4 px-3.5 py-2 rounded-2xl bg-[#30253A]/95 backdrop-blur-xl border border-[#D5FF72]/40 shadow-xl items-center gap-2"
                >
                  <Braces className="w-4 h-4 text-[#D5FF72]" />
                  <span className="font-mono text-xs font-semibold text-[#F8F5F0]">
                    {'{ build: "MVP" }'}
                  </span>
                </div>

                <div
                  aria-hidden="true"
                  className="animate-welcome-float-slow hidden sm:flex absolute -top-5 right-6 px-3.5 py-2 rounded-2xl bg-[#30253A]/95 backdrop-blur-xl border border-[#B9A1E8]/40 shadow-xl items-center gap-2"
                  style={{ animationDelay: '-1.4s' }}
                >
                  <Cpu className="w-4 h-4 text-[#B9A1E8]" />
                  <span className="font-mono text-xs font-semibold text-[#B9A1E8]">
                    &lt;BuddyAI /&gt;
                  </span>
                </div>

                <div
                  aria-hidden="true"
                  className="animate-welcome-float hidden sm:flex absolute top-1/3 -right-5 p-3 rounded-2xl bg-[#30253A]/95 backdrop-blur-xl border border-[#D5FF72]/35 shadow-xl"
                  style={{ animationDelay: '-2.5s' }}
                >
                  <GitBranch className="w-5 h-5 text-[#D5FF72]" />
                </div>

                <div
                  aria-hidden="true"
                  className="animate-welcome-float-slow hidden sm:flex absolute bottom-24 -left-5 p-3 rounded-2xl bg-[#30253A]/95 backdrop-blur-xl border border-[#B9A1E8]/35 shadow-xl"
                  style={{ animationDelay: '-0.8s' }}
                >
                  <Database className="w-5 h-5 text-[#B9A1E8]" />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Scroll Prompt */}
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={() => scrollToSection('confusion-to-creation')}
              aria-label="Scroll to explore how Hackathon Buddy works"
              className="flex flex-col items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-[#8E7AAE] hover:text-[#D5FF72] transition-colors cursor-pointer"
            >
              <span>Scroll to Explore</span>
              <motion.span
                animate={prefersReduced ? undefined : { y: [0, 5, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ChevronDown className="w-4 h-4 text-[#D5FF72]" />
              </motion.span>
            </button>
          </div>
        </section>

        {/* 2. Section: From Confusion to Creation. */}
        <section
          id="confusion-to-creation"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[#B9A1E8]/15"
        >
          <ScrollReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-mono uppercase tracking-widest text-[#D5FF72]">
                Why Beginners Stall
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F8F5F0] tracking-tight font-display">
                From Confusion to Creation.
              </h2>
              <p className="text-sm sm:text-base text-[#B9A1E8] leading-relaxed">
                Most first-time participants freeze at hour zero because nobody translates big hackathon buzzwords into clear, bite-sized actions. Hackathon Buddy turns overwhelm into creative momentum.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TiltCard maxTilt={4} className="rounded-2xl p-6 bg-[#30253A]/70 border border-[#8E7AAE]/25 space-y-3">
                <div className="text-xs font-mono uppercase tracking-wider text-[#8E7AAE]">
                  Without Guidance
                </div>
                <ul className="space-y-2.5 text-sm text-[#B9A1E8]/90">
                  <li>· Staring at a blank screen unsure what to build</li>
                  <li>· Picking overly complex tools you cannot finish in time</li>
                  <li>· Getting stuck for hours on unfamiliar API &amp; Git errors</li>
                  <li>· Rushing slides five minutes before judging starts</li>
                </ul>
              </TiltCard>

              <TiltCard maxTilt={4} className="rounded-2xl p-6 bg-gradient-to-br from-[#30253A] via-[#3A2B48] to-[#211A29] border border-[#D5FF72]/40 space-y-3 shadow-lg shadow-[#D5FF72]/5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#D5FF72] font-bold">
                    With Hackathon Buddy
                  </span>
                  <Zap className="w-4 h-4 text-[#D5FF72]" />
                </div>
                <ul className="space-y-2.5 text-sm text-[#F8F5F0]">
                  <li>· AI Idea Lab scopes a crisp 24-hour MVP in seconds</li>
                  <li>· Visual Tech Stack &amp; UI/UX Studio pick the right setup</li>
                  <li>· Code Companion &amp; API Playground solve bugs fast</li>
                  <li>· Pitch Builder turns your demo into an 8-slide winner</li>
                </ul>
              </TiltCard>
            </div>
          </ScrollReveal>
        </section>

        {/* 3. Section: Your Complete Hackathon Toolkit. */}
        <section
          id="toolkit-showcase"
          aria-label="Your Complete Hackathon Toolkit"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[#B9A1E8]/15 space-y-10"
        >
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-mono uppercase tracking-widest text-[#B9A1E8]">
                Interactive Workspaces
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F8F5F0] tracking-tight font-display">
                Your Complete Hackathon Toolkit.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => handleEnter()}
              className="inline-flex items-center gap-2 text-xs font-bold text-[#D5FF72] hover:underline cursor-pointer whitespace-nowrap"
            >
              <span>Launch Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {TOOLKIT_CARDS.map((card, idx) => {
              const Icon = card.icon;
              return (
                <ScrollReveal key={card.id} delay={idx * 0.05}>
                  <TiltCard maxTilt={5} className="h-full rounded-2xl">
                    <button
                      type="button"
                      onClick={() => handleEnter(card.targetTab)}
                      className="w-full h-full text-left p-6 rounded-2xl bg-[#30253A]/85 hover:bg-[#3A2D46] border border-[#B9A1E8]/20 hover:border-[#D5FF72]/50 transition-all cursor-pointer flex flex-col justify-between gap-6 relative overflow-hidden group"
                    >
                      <div
                        aria-hidden="true"
                        className={`absolute inset-0 bg-gradient-to-br ${card.accent} pointer-events-none`}
                      />
                      <div className="relative space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-[#8E7AAE] group-hover:text-[#D5FF72] transition-colors">
                            {card.num}
                          </span>
                          <motion.div
                            whileHover={prefersReduced ? undefined : { rotate: 8, scale: 1.08 }}
                            className="w-10 h-10 rounded-xl bg-[#211A29]/80 border border-[#B9A1E8]/25 flex items-center justify-center"
                          >
                            <Icon className={`w-5 h-5 ${card.iconColor}`} />
                          </motion.div>
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-lg font-bold text-[#F8F5F0] group-hover:text-[#D5FF72] transition-colors font-display">
                            {card.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#B9A1E8] leading-relaxed">
                            {card.description}
                          </p>
                        </div>
                      </div>
                      <div className="relative flex items-center gap-1.5 text-xs font-semibold text-[#D5FF72]">
                        <span>Explore Module</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </div>
                    </button>
                  </TiltCard>
                </ScrollReveal>
              );
            })}
          </div>
        </section>

        {/* 4. Section: Learn While Building. (9 Interactive Missions) */}
        <section
          id="learn-while-building"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[#B9A1E8]/15 space-y-8"
        >
          <ScrollReveal className="rounded-3xl border border-[#B9A1E8]/25 bg-[#30253A]/80 backdrop-blur-xl p-6 sm:p-9 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-mono uppercase tracking-widest text-[#D5FF72]">
                  Gamified Adventure Path
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F8F5F0] tracking-tight font-display">
                  Learn While Building.
                </h2>
                <p className="text-sm text-[#B9A1E8] max-w-2xl">
                  No endless theory walls. Follow 9 hands-on missions where every step unlocks the exact tool and practical checklist you need right now.
                </p>
              </div>
              <MagneticButton
                onClick={() => handleEnter('academy')}
                className="px-5 py-3 rounded-xl bg-[#D5FF72] text-[#211A29] text-xs font-extrabold shadow-lg shadow-[#D5FF72]/15 hover:brightness-105 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap self-start md:self-auto"
              >
                <Sparkles className="w-4 h-4" />
                <span>Open 9-Mission Roadmap</span>
              </MagneticButton>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2.5">
              {JOURNEY_MISSIONS.map((m) => (
                <motion.button
                  key={m.num}
                  type="button"
                  whileHover={prefersReduced ? undefined : { y: -3 }}
                  onClick={() => handleEnter('academy')}
                  className="text-left p-3.5 rounded-2xl bg-[#211A29]/75 hover:bg-[#211A29] border border-[#B9A1E8]/20 hover:border-[#D5FF72]/60 transition-all cursor-pointer group"
                >
                  <div className="text-[11px] font-mono font-bold text-[#D5FF72]">{m.num}</div>
                  <div className="text-xs font-bold text-[#F8F5F0] mt-1 group-hover:text-[#D5FF72]">
                    {m.name}
                  </div>
                </motion.button>
              ))}
            </div>
          </ScrollReveal>
        </section>

        {/* 5. Section: How Hackathon Buddy Works. */}
        <section
          id="how-it-works"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[#B9A1E8]/15 space-y-10"
        >
          <ScrollReveal className="space-y-2 max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-widest text-[#D5FF72]">
              Simple 3-Step Flow
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F8F5F0] tracking-tight font-display">
              How Hackathon Buddy Works.
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={item.step} delay={idx * 0.08}>
                  <TiltCard maxTilt={4} className="h-full rounded-2xl p-6 bg-[#30253A]/80 border border-[#B9A1E8]/20 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-extrabold font-mono text-[#D5FF72]">
                        {item.step}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-[#211A29]/80 border border-[#B9A1E8]/25 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-[#B9A1E8]" />
                      </div>
                    </div>
                    <h3 className="text-lg font-bold text-[#F8F5F0] font-display">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-[#B9A1E8] leading-relaxed">
                      {item.detail}
                    </p>
                  </TiltCard>
                </ScrollReveal>
              );
            })}
          </div>

          {/* Closing Conversion Banner */}
          <ScrollReveal>
            <div className="rounded-3xl p-8 sm:p-10 bg-gradient-to-r from-[#30253A] via-[#3A2B48] to-[#211A29] border border-[#D5FF72]/35 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <BuddyMascot size="md" mood="celebrating" />
                <div className="space-y-1">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#F8F5F0] font-display">
                    Ready to launch your first hackathon build?
                  </h3>
                  <p className="text-xs sm:text-sm text-[#B9A1E8]">
                    Step inside your workspace with Buddy and turn that crazy idea into a live demo.
                  </p>
                </div>
              </div>
              <MagneticButton
                onClick={() => handleEnter()}
                className="px-6 py-3.5 rounded-2xl bg-[#D5FF72] text-[#211A29] font-extrabold text-sm shadow-xl shadow-[#D5FF72]/20 hover:brightness-105 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap"
              >
                <span>Start My Journey</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>
            </div>
          </ScrollReveal>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#B9A1E8]/15 bg-[#211A29]/90 backdrop-blur-md py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8E7AAE]">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/image_e5aee975.png"
              alt="Hackathon Buddy Logo"
              className="w-7 h-7 rounded-lg object-cover border border-[#B9A1E8]/30 bg-[#FAF5ED]"
            />
            <span className="font-bold text-[#F8F5F0]">HACKATHON BUDDY</span>
            <span aria-hidden="true">✦</span>
            <span>The Creative Hackathon Universe</span>
          </div>
          <span>AI-Powered Creative Playground for Student Builders</span>
        </div>
      </footer>
    </div>
  );
}
