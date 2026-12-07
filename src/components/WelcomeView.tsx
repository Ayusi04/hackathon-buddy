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
import y2kWonderlandHero from '../assets/images/y2k_wonderland_hero_1796656915522.jpg';
import { CosmicBackdrop, MagneticButton, ScrollReveal, TiltCard } from './ui/MotionPrimitives';
import { BuddyMascot } from './ui/BuddyMascot';
import {
  ChromeButterfly,
  GlassSphere,
  GlossyStar,
  Lightbulb3D,
  MiniRocket3D,
  PastelPlanet,
  PuffyCloud3D,
} from './ui/Y2K3DObjects';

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
    accent: 'from-[#FFF0A8]/25 via-[#DCD2FF]/15 to-transparent',
    badgeBg: 'bg-gradient-to-br from-[#FFF0A8] via-[#FCFAFF] to-[#F6C5E8] text-[#44315F]',
  },
  {
    id: 'tech-explorer',
    num: '02',
    title: 'Tech Stack Explorer',
    description:
      'Learn what React, Node.js, Python, Firebase, MongoDB, and Gemini API do — and see visually how they connect together.',
    targetTab: 'tech-explorer',
    icon: Layers,
    accent: 'from-[#B8DFFF]/25 via-[#DCD2FF]/15 to-transparent',
    badgeBg: 'bg-gradient-to-br from-[#B8DFFF] via-[#FCFAFF] to-[#DCD2FF] text-[#44315F]',
  },
  {
    id: 'uiux-studio',
    num: '03',
    title: 'UI/UX Studio',
    description:
      'Experiment interactively with wireframes, responsive layouts, typography pairings, color palettes, and user journeys.',
    targetTab: 'uiux-studio',
    icon: Palette,
    accent: 'from-[#F6C5E8]/25 via-[#DCD2FF]/15 to-transparent',
    badgeBg: 'bg-gradient-to-br from-[#F6C5E8] via-[#FCFAFF] to-[#DCD2FF] text-[#44315F]',
  },
  {
    id: 'code-companion',
    num: '04',
    title: 'Code Companion & Sandbox',
    description:
      'Generate beginner code, debug errors in plain English, and run HTML, CSS, JavaScript, Python, or C++ live in-browser.',
    targetTab: 'code-companion',
    icon: Code2,
    accent: 'from-[#DCD2FF]/25 via-[#B8DFFF]/15 to-transparent',
    badgeBg: 'bg-gradient-to-br from-[#DDE0EB] via-[#FCFAFF] to-[#B8DFFF] text-[#44315F]',
  },
  {
    id: 'api-github',
    num: '05',
    title: 'API Playground & GitHub Guide',
    description:
      'Send real GET/POST requests, inspect JSON responses, and practice Git commits, branches, and pull requests visually.',
    targetTab: 'api-playground',
    icon: GitBranch,
    accent: 'from-[#B8DFFF]/25 via-[#F6C5E8]/15 to-transparent',
    badgeBg: 'bg-gradient-to-br from-[#B8DFFF] via-[#DDE0EB] to-[#F6C5E8] text-[#44315F]',
  },
  {
    id: 'pitch-builder',
    num: '06',
    title: 'Pitch Builder & Judge Prep',
    description:
      'Assemble an 8-section hackathon presentation deck, polish your 2-minute demo script, and rehearse with AI Buddy.',
    targetTab: 'pitch-builder',
    icon: Presentation,
    accent: 'from-[#F6C5E8]/25 via-[#FFF0A8]/15 to-transparent',
    badgeBg: 'bg-gradient-to-br from-[#FFF0A8] via-[#F6C5E8] to-[#DCD2FF] text-[#44315F]',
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
  { label: '<React />', angle: 16, tone: 'bg-[#FCFAFF]/95 border-[#B8DFFF] text-[#44315F]' },
  { label: 'Node.js', angle: 76, tone: 'bg-[#DCD2FF]/95 border-[#FCFAFF] text-[#44315F]' },
  { label: 'Python', angle: 140, tone: 'bg-[#FFF0A8]/95 border-[#FCFAFF] text-[#44315F]' },
  { label: '{ APIs }', angle: 208, tone: 'bg-[#B8DFFF]/95 border-[#FCFAFF] text-[#44315F]' },
  { label: 'Git', angle: 278, tone: 'bg-[#F6C5E8]/95 border-[#FCFAFF] text-[#44315F]' },
  { label: 'AI*', angle: 332, tone: 'bg-[#DDE0EB]/95 border-[#FCFAFF] text-[#44315F]' },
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
      className={`dark min-h-screen relative overflow-x-hidden bg-[#291B3E] text-[#FCFAFF] flex flex-col justify-between transition-all duration-200 ease-out ${
        isEntering ? 'opacity-0 scale-[0.985]' : 'opacity-100 scale-100'
      }`}
    >
      <CosmicBackdrop intense />

      {/* Minimal Sticky Top Navigation */}
      <header className="relative z-20 w-full border-b border-[#DCD2FF]/20 bg-[#291B3E]/78 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <img
              src="/assets/aistudio/image_e5aee975.png"
              alt="Hackathon Buddy Logo"
              className="w-10 h-10 rounded-xl object-cover shadow-lg shadow-[#44315F]/50 border border-[#FCFAFF]/70 bg-[#FCFAFF]"
            />
            <div>
              <span className="text-base font-extrabold tracking-tight text-[#FCFAFF] font-display">
                HACKATHON <span className="text-[#FFF0A8]">BUDDY</span>
              </span>
              <span className="hidden sm:inline-block ml-2.5 text-[11px] font-rounded text-[#DCD2FF]/90">
                Y2K 3D Wonderland
              </span>
            </div>
          </div>

          <nav
            aria-label="Landing navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#DCD2FF]"
          >
            <button
              type="button"
              onClick={() => scrollToSection('confusion-to-creation')}
              className="hover:text-[#FFF0A8] transition-colors cursor-pointer"
            >
              Why Buddy
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('toolkit-showcase')}
              className="hover:text-[#B8DFFF] transition-colors cursor-pointer"
            >
              Toolkit
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('learn-while-building')}
              className="hover:text-[#F6C5E8] transition-colors cursor-pointer"
            >
              9 Missions
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#FFF0A8] transition-colors cursor-pointer"
            >
              How It Works
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <MagneticButton
              onClick={() => handleEnter()}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FCFAFF] via-[#DDE0EB] to-[#DCD2FF] hover:brightness-105 border border-[#FCFAFF] text-xs font-extrabold text-[#44315F] shadow-lg shadow-[#44315F]/35 transition-all cursor-pointer whitespace-nowrap"
            >
              {isAuthenticated ? 'Enter Dashboard' : 'Sign In'}
            </MagneticButton>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        {/* 1. Above-the-Fold Y2K 3D Wonderland Hero */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20 relative">
          {/* Purposeful 3D Wonderland Corner Accents */}
          <div aria-hidden="true" className="hidden xl:block absolute top-6 right-10 pointer-events-none">
            <PuffyCloud3D className="w-20 h-12 opacity-90" />
          </div>
          <div aria-hidden="true" className="hidden xl:block absolute bottom-16 left-2 pointer-events-none">
            <GlassSphere tint="pink" className="w-10 h-10 opacity-85" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Headline, Rounded Label, Subtitle & Primary CTAs */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6 relative"
            >
              <div className="inline-flex items-center gap-3 pr-4 pl-2 py-1.5 rounded-2xl bg-[#44315F]/80 backdrop-blur-xl border border-[#DCD2FF]/45 shadow-xl shadow-[#291B3E]/60">
                <BuddyMascot size="xs" mood="friendly" />
                <span className="text-xs font-rounded font-bold tracking-wide text-[#FFF0A8]">
                  Welcome to Your Y2K 3D Wonderland
                </span>
                <GlossyStar tone="pink" className="w-4 h-4" />
              </div>

              <div className="relative">
                <motion.h1
                  initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="font-display font-extrabold tracking-tight leading-[1.03] text-[#FCFAFF] text-balance"
                  style={{ fontSize: 'clamp(2.45rem, 4.7vw, 4.1rem)' }}
                >
                  Your next big idea{' '}
                  <span className="relative inline-block">
                    <span className="text-chrome-y2k">starts here.</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 260 18"
                      fill="none"
                      className="w-full h-3.5 -mt-1 pointer-events-none"
                    >
                      <motion.path
                        d="M4 12C58 4 156 3 256 11"
                        stroke="url(#y2kUnderlineGrad)"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{ duration: 0.85, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                      />
                      <defs>
                        <linearGradient id="y2kUnderlineGrad" x1="0" y1="0" x2="260" y2="0" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#B8DFFF" />
                          <stop offset="50%" stopColor="#F6C5E8" />
                          <stop offset="100%" stopColor="#FFF0A8" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </span>
                </motion.h1>
              </div>

              <p className="text-base sm:text-lg text-[#DCD2FF] leading-relaxed max-w-xl">
                From zero experience to your first hackathon project. Let&apos;s make something amazing.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4 relative">
                <MagneticButton
                  onClick={() => handleEnter()}
                  className="y2k-holographic-btn group inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl text-[#44315F] font-extrabold font-rounded text-sm sm:text-base cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF0A8]"
                >
                  <Rocket className="w-4 h-4" />
                  <span>START YOUR JOURNEY</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </MagneticButton>

                <MagneticButton
                  onClick={() => scrollToSection('toolkit-showcase')}
                  className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-[#44315F]/80 hover:bg-[#523B72] border border-[#DCD2FF]/50 hover:border-[#B8DFFF] text-[#FCFAFF] font-bold font-rounded text-sm sm:text-base backdrop-blur-xl transition-colors cursor-pointer whitespace-nowrap shadow-lg shadow-[#291B3E]/50"
                >
                  <Sparkles className="w-4 h-4 text-[#FFF0A8]" />
                  <span>EXPLORE THE UNIVERSE</span>
                </MagneticButton>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-rounded font-semibold text-[#DCD2FF]">
                <span className="flex items-center gap-1.5 text-[#FCFAFF]">
                  <Lightbulb className="w-3.5 h-3.5 text-[#FFF0A8]" />
                  Idea Lab
                </span>
                <span className="text-[#F6C5E8]">✦</span>
                <span className="flex items-center gap-1.5 text-[#FCFAFF]">
                  <Terminal className="w-3.5 h-3.5 text-[#B8DFFF]" />
                  Live Code Sandbox
                </span>
                <span className="text-[#F6C5E8]">✦</span>
                <span className="flex items-center gap-1.5 text-[#FCFAFF]">
                  <Bot className="w-3.5 h-3.5 text-[#F6C5E8]" />
                  3D AI Buddy Mentor
                </span>
              </div>
            </motion.div>

            {/* Right Interactive 3D Wonderland Stage: Robot, Laptop, Chrome Butterflies, Planets & Orbit Rings */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative flex items-center justify-center"
            >
              {/* Dreamy Cloud-Like Gradient Halo */}
              <div
                aria-hidden="true"
                className="absolute inset-1 rounded-full bg-gradient-to-tr from-[#B8DFFF]/35 via-[#F6C5E8]/30 to-[#FFF0A8]/25 blur-3xl pointer-events-none"
              />

              {/* Animated Orbit Ring & Holographic Coding Symbols */}
              <motion.div
                aria-hidden="true"
                animate={prefersReduced ? undefined : { rotate: 360 }}
                transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
                className="hidden sm:block absolute -inset-6 rounded-full border border-dashed border-[#DCD2FF]/35 pointer-events-none"
              >
                {ORBITING_TECH_ICONS.map((item) => {
                  const rad = (item.angle * Math.PI) / 180;
                  const top = `${50 + 48 * Math.sin(rad)}%`;
                  const left = `${50 + 48 * Math.cos(rad)}%`;
                  return (
                    <span
                      key={item.label}
                      style={{ top, left, transform: 'translate(-50%, -50%)' }}
                      className={`y2k-3d-badge absolute px-2.5 py-1 rounded-xl text-[10px] font-mono font-bold border backdrop-blur-md ${item.tone}`}
                    >
                      {item.label}
                    </span>
                  );
                })}
              </motion.div>

              {/* Secondary Opposite Orbit Ring */}
              <motion.div
                aria-hidden="true"
                animate={prefersReduced ? undefined : { rotate: -360 }}
                transition={{ duration: 54, repeat: Infinity, ease: 'linear' }}
                className="hidden md:block absolute -inset-11 rounded-full border border-[#B8DFFF]/20 pointer-events-none"
              />

              <div className="relative w-full max-w-xl">
                <TiltCard
                  maxTilt={6}
                  className="relative rounded-3xl overflow-hidden border-2 border-[#FCFAFF]/55 bg-gradient-to-br from-[#44315F]/85 via-[#35244E]/90 to-[#291B3E]/95 backdrop-blur-2xl shadow-2xl shadow-[#291B3E]/85"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    {!heroImageFailed ? (
                      <motion.img
                        src={y2kWonderlandHero}
                        alt="3D glossy lavender robot Buddy and holographic chrome laptop surrounded by chrome butterflies, pastel ringed planets, glass spheres, and puffy clouds"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImageFailed(true)}
                        animate={prefersReduced ? undefined : { scale: [1, 1.028, 1] }}
                        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#44315F] via-[#DCD2FF]/25 to-[#B8DFFF]/25 flex flex-col items-center justify-center p-8 text-center gap-3">
                        <BuddyMascot size="lg" mood="celebrating" />
                        <p className="text-sm font-bold text-[#FCFAFF]">
                          Hackathon Buddy Y2K 3D Wonderland
                        </p>
                      </div>
                    )}

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#291B3E]/90 via-[#44315F]/15 to-transparent pointer-events-none"
                    />

                    {/* Interactive 3D Buddy + Mission Rail Overlay */}
                    <div className="absolute bottom-3 left-3 right-3 rounded-2xl bg-[#44315F]/88 backdrop-blur-xl border border-[#DCD2FF]/45 p-3.5 space-y-2.5 shadow-xl">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <BuddyMascot
                            size="sm"
                            mood="friendly"
                            speechText="Let's build!"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#FCFAFF] truncate font-rounded">
                              Mission {JOURNEY_MISSIONS[selectedMissionIdx].num}:{' '}
                              {JOURNEY_MISSIONS[selectedMissionIdx].name}
                            </div>
                            <div className="text-[11px] text-[#DCD2FF] truncate">
                              Tap any mission dot to preview your adventure step
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEnter(JOURNEY_MISSIONS[selectedMissionIdx].tab);
                          }}
                          className="y2k-holographic-btn px-3 py-1.5 rounded-xl text-[11px] font-extrabold text-[#44315F] font-rounded whitespace-nowrap shrink-0 cursor-pointer"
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
                            className={`h-2 rounded-full transition-all cursor-pointer ${
                              idx === selectedMissionIdx
                                ? 'bg-gradient-to-r from-[#FFF0A8] via-[#F6C5E8] to-[#B8DFFF] scale-y-125 shadow-[0_0_10px_#FFF0A8]'
                                : idx < selectedMissionIdx
                                ? 'bg-[#DCD2FF]/85'
                                : 'bg-[#FCFAFF]/25 hover:bg-[#B8DFFF]/70'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </TiltCard>

                {/* Floating 3D Y2K Objects & Holographic Snippets Around Hero Stage */}
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute -top-7 -left-6 pointer-events-none"
                >
                  <ChromeButterfly className="w-12 h-12" />
                </div>

                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute -top-8 right-2 pointer-events-none"
                >
                  <PastelPlanet className="w-14 h-14" />
                </div>

                <div
                  aria-hidden="true"
                  className="animate-welcome-float hidden sm:flex absolute -bottom-4 -left-6 px-3.5 py-2 rounded-2xl y2k-chrome-surface text-[#44315F] items-center gap-2"
                >
                  <Braces className="w-4 h-4 text-[#44315F]" />
                  <span className="font-mono text-xs font-bold">
                    {'{ idea: "dreamy" }'}
                  </span>
                </div>

                <div
                  aria-hidden="true"
                  className="animate-welcome-float-slow hidden sm:flex absolute top-1/3 -right-7 p-2.5 rounded-2xl bg-gradient-to-br from-[#F6C5E8] via-[#FCFAFF] to-[#B8DFFF] border border-[#FCFAFF] shadow-xl"
                >
                  <Cpu className="w-5 h-5 text-[#44315F]" />
                </div>

                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute bottom-20 -right-6 pointer-events-none"
                >
                  <GlossyStar tone="lemon" className="w-9 h-9" />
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
              className="flex flex-col items-center gap-1.5 text-[11px] font-rounded font-bold uppercase tracking-widest text-[#DCD2FF] hover:text-[#FFF0A8] transition-colors cursor-pointer"
            >
              <span>Scroll to Explore</span>
              <motion.span
                animate={prefersReduced ? undefined : { y: [0, 5, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ChevronDown className="w-4 h-4 text-[#B8DFFF]" />
              </motion.span>
            </button>
          </div>
        </section>

        {/* 2. Section: From Confusion to Creation. */}
        <section
          id="confusion-to-creation"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[#DCD2FF]/20 relative"
        >
          <ScrollReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-rounded font-bold uppercase tracking-widest text-[#FFF0A8]">
                <Lightbulb3D className="w-6 h-6" />
                <span>Why Beginners Stall</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#FCFAFF] tracking-tight font-display">
                From Confusion to <span className="text-gradient-animated">Creation.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#DCD2FF] leading-relaxed">
                Most first-time participants freeze at hour zero because nobody translates big hackathon buzzwords into clear, bite-sized actions. Hackathon Buddy turns overwhelm into joyful momentum.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TiltCard maxTilt={4} className="rounded-3xl p-6 bg-[#44315F]/65 border border-[#DCD2FF]/25 space-y-3 backdrop-blur-xl">
                <div className="text-xs font-rounded font-bold uppercase tracking-wider text-[#B8DFFF]">
                  Without Guidance
                </div>
                <ul className="space-y-2.5 text-sm text-[#DCD2FF]">
                  <li>· Staring at a blank screen unsure what to build</li>
                  <li>· Picking overly complex tools you cannot finish in time</li>
                  <li>· Getting stuck for hours on unfamiliar API &amp; Git errors</li>
                  <li>· Rushing slides five minutes before judging starts</li>
                </ul>
              </TiltCard>

              <TiltCard maxTilt={4} className="rounded-3xl p-6 bg-gradient-to-br from-[#DCD2FF]/25 via-[#F6C5E8]/20 to-[#B8DFFF]/25 border border-[#FCFAFF]/45 space-y-3 shadow-xl backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-rounded uppercase tracking-wider text-[#FFF0A8] font-bold">
                    With Hackathon Buddy
                  </span>
                  <Zap className="w-4 h-4 text-[#FFF0A8]" />
                </div>
                <ul className="space-y-2.5 text-sm text-[#FCFAFF]">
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
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[#DCD2FF]/20 space-y-10 relative"
        >
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-rounded font-bold uppercase tracking-widest text-[#F6C5E8]">
                <GlossyStar tone="pink" className="w-5 h-5" />
                <span>Interactive Workspaces</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#FCFAFF] tracking-tight font-display">
                Your Complete Hackathon Toolkit.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => handleEnter()}
              className="inline-flex items-center gap-2 text-xs font-bold font-rounded text-[#FFF0A8] hover:underline cursor-pointer whitespace-nowrap"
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
                  <TiltCard maxTilt={5} className="h-full rounded-3xl">
                    <button
                      type="button"
                      onClick={() => handleEnter(card.targetTab)}
                      className="w-full h-full text-left p-6 rounded-3xl bg-[#44315F]/70 hover:bg-[#503A70]/85 border border-[#DCD2FF]/30 hover:border-[#B8DFFF]/75 transition-all cursor-pointer flex flex-col justify-between gap-6 relative overflow-hidden group backdrop-blur-xl"
                    >
                      <div
                        aria-hidden="true"
                        className={`absolute inset-0 bg-gradient-to-br ${card.accent} pointer-events-none`}
                      />
                      <div className="relative space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-[#B8DFFF] group-hover:text-[#FFF0A8] transition-colors">
                            {card.num}
                          </span>
                          <motion.div
                            whileHover={prefersReduced ? undefined : { rotate: 8, scale: 1.1 }}
                            className={`y2k-3d-badge w-11 h-11 rounded-2xl border border-[#FCFAFF]/80 flex items-center justify-center ${card.badgeBg}`}
                          >
                            <Icon className="w-5 h-5" />
                          </motion.div>
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-lg font-bold text-[#FCFAFF] group-hover:text-[#FFF0A8] transition-colors font-display">
                            {card.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#DCD2FF] leading-relaxed">
                            {card.description}
                          </p>
                        </div>
                      </div>
                      <div className="relative flex items-center gap-1.5 text-xs font-bold font-rounded text-[#B8DFFF] group-hover:text-[#FFF0A8]">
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
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[#DCD2FF]/20 space-y-8 relative"
        >
          <ScrollReveal className="rounded-3xl border border-[#DCD2FF]/35 bg-gradient-to-br from-[#44315F]/82 via-[#382752]/85 to-[#2D1E45]/90 backdrop-blur-xl p-6 sm:p-9 space-y-6 relative overflow-hidden">
            <div aria-hidden="true" className="hidden md:block absolute -top-3 right-10 pointer-events-none opacity-80">
              <ChromeButterfly className="w-14 h-14" />
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 relative z-10">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-rounded font-bold uppercase tracking-widest text-[#B8DFFF]">
                  <MiniRocket3D className="w-6 h-6" />
                  <span>3D Adventure Map</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#FCFAFF] tracking-tight font-display">
                  Learn While Building.
                </h2>
                <p className="text-sm text-[#DCD2FF] max-w-2xl">
                  No endless theory walls. Follow 9 hands-on missions where every step unlocks the exact tool and practical checklist you need right now.
                </p>
              </div>
              <MagneticButton
                onClick={() => handleEnter('academy')}
                className="y2k-holographic-btn px-5 py-3 rounded-xl text-[#44315F] text-xs font-extrabold font-rounded cursor-pointer flex items-center gap-2 whitespace-nowrap self-start md:self-auto"
              >
                <Sparkles className="w-4 h-4" />
                <span>Open 9-Mission Roadmap</span>
              </MagneticButton>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2.5 relative z-10">
              {JOURNEY_MISSIONS.map((m) => (
                <motion.button
                  key={m.num}
                  type="button"
                  whileHover={prefersReduced ? undefined : { y: -4, scale: 1.03 }}
                  onClick={() => handleEnter('academy')}
                  className="text-left p-3.5 rounded-2xl bg-[#2D1E45]/75 hover:bg-[#44315F] border border-[#DCD2FF]/25 hover:border-[#FFF0A8]/80 transition-all cursor-pointer group"
                >
                  <div className="text-[11px] font-mono font-bold text-[#FFF0A8]">{m.num}</div>
                  <div className="text-xs font-bold text-[#FCFAFF] mt-1 group-hover:text-[#B8DFFF]">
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
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[#DCD2FF]/20 space-y-10"
        >
          <ScrollReveal className="space-y-2 max-w-2xl">
            <p className="text-xs font-rounded font-bold uppercase tracking-widest text-[#F6C5E8]">
              Simple 3-Step Flow
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#FCFAFF] tracking-tight font-display">
              How Hackathon Buddy Works.
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={item.step} delay={idx * 0.08}>
                  <TiltCard maxTilt={4} className="h-full rounded-3xl p-6 bg-[#44315F]/70 border border-[#DCD2FF]/30 space-y-4 backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-extrabold font-mono text-chrome-y2k">
                        {item.step}
                      </span>
                      <div className="y2k-3d-badge w-10 h-10 rounded-xl bg-gradient-to-br from-[#FCFAFF] via-[#DCD2FF] to-[#B8DFFF] border border-[#FCFAFF] flex items-center justify-center">
                        <Icon className="w-5 h-5 text-[#44315F]" />
                      </div>
                    </div>
                    <h3 className="text-lg font-bold text-[#FCFAFF] font-display">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-[#DCD2FF] leading-relaxed">
                      {item.detail}
                    </p>
                  </TiltCard>
                </ScrollReveal>
              );
            })}
          </div>

          {/* Closing Conversion Banner */}
          <ScrollReveal>
            <div className="rounded-3xl p-8 sm:p-10 bg-gradient-to-r from-[#44315F]/90 via-[#573E78]/85 to-[#372554]/90 border border-[#DCD2FF]/45 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
              <div aria-hidden="true" className="hidden lg:block absolute right-64 top-2 opacity-80 pointer-events-none">
                <PastelPlanet className="w-12 h-12" />
              </div>
              <div className="flex items-center gap-4 relative z-10">
                <BuddyMascot size="md" mood="celebrating" />
                <div className="space-y-1">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#FCFAFF] font-display">
                    Ready to launch your first hackathon build?
                  </h3>
                  <p className="text-xs sm:text-sm text-[#DCD2FF]">
                    Step inside your Y2K 3D workspace with Buddy and turn that big idea into a live demo.
                  </p>
                </div>
              </div>
              <MagneticButton
                onClick={() => handleEnter()}
                className="y2k-holographic-btn px-6 py-3.5 rounded-2xl text-[#44315F] font-extrabold font-rounded text-sm cursor-pointer flex items-center gap-2 whitespace-nowrap relative z-10"
              >
                <span>START YOUR JOURNEY</span>
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>
            </div>
          </ScrollReveal>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#DCD2FF]/20 bg-[#291B3E]/90 backdrop-blur-md py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#DCD2FF]">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/image_e5aee975.png"
              alt="Hackathon Buddy Logo"
              className="w-7 h-7 rounded-lg object-cover border border-[#FCFAFF]/50 bg-[#FCFAFF]"
            />
            <span className="font-bold text-[#FCFAFF]">HACKATHON BUDDY</span>
            <span aria-hidden="true" className="text-[#F6C5E8]">✦</span>
            <span>Y2K 3D Wonderland</span>
          </div>
          <span>Dreamy Futuristic Playground for Student Builders</span>
        </div>
      </footer>
    </div>
  );
}
