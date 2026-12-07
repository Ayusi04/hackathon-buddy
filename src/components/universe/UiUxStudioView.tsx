import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Palette,
  Layout,
  Type,
  Smartphone,
  Tablet,
  Monitor,
  Layers,
  GitMerge,
  Sparkles,
  CheckCircle2,
  MousePointerClick,
} from 'lucide-react';

interface UiUxStudioViewProps {
  onOpenAiBuddyWithContext: (context: string) => void;
  onNavigateTab: (tab: string) => void;
}

type StudioTopic =
  | 'wireframes'
  | 'layouts'
  | 'design-system'
  | 'colors'
  | 'typography'
  | 'responsive'
  | 'journeys';

const PALETTES = [
  {
    id: 'cosmic-cyan',
    name: 'Midnight Cyber (Recommended)',
    bg: '#060919',
    card: '#0b1124',
    accent: '#22d3ee',
    secondary: '#7c3aed',
    text: '#f5f7ff',
    note: 'High contrast midnight base with calm cyan primary actions.',
  },
  {
    id: 'emerald-pulse',
    name: 'Eco Mint Studio',
    bg: '#061311',
    card: '#0b1f1c',
    accent: '#34d399',
    secondary: '#06b6d4',
    text: '#ecfdf5',
    note: 'Great for Climate, HealthTech, and Sustainability projects.',
  },
  {
    id: 'electric-indigo',
    name: 'Electric Indigo',
    bg: '#0c0a21',
    card: '#16123a',
    accent: '#818cf8',
    secondary: '#38bdf8',
    text: '#eef2ff',
    note: 'Clean EdTech & AI productivity aesthetic with crisp readability.',
  },
  {
    id: 'daylight-paper',
    name: 'Clean Daylight Canvas',
    bg: '#f8fafc',
    card: '#ffffff',
    accent: '#2563eb',
    secondary: '#7c3aed',
    text: '#0f172a',
    note: 'Friendly editorial light palette ideal for campus directories.',
  },
];

const JOURNEY_STEPS = [
  {
    step: '01',
    screen: 'Landing Hook',
    goal: 'Explain the problem in 5 seconds & show one obvious primary CTA.',
    example: '"Paste lecture notes -> get instant study flashcards"',
  },
  {
    step: '02',
    screen: 'Interactive Input',
    goal: 'Let judges or users test with sample data in 1 click (never force empty forms).',
    example: '"Try Sample Biology Notes" quick-fill button',
  },
  {
    step: '03',
    screen: 'Live AI / Data Result',
    goal: 'Show a loading state, then clean structured cards instead of raw text walls.',
    example: '3 crisp flashcards + key takeaway summary',
  },
  {
    step: '04',
    screen: 'Save & Next Action',
    goal: 'Allow users to save, export, or continue so the demo feels complete.',
    example: '"Save Study Deck" or "Export Quiz"',
  },
];

export function UiUxStudioView({
  onOpenAiBuddyWithContext,
  onNavigateTab,
}: UiUxStudioViewProps) {
  const [topic, setTopic] = useState<StudioTopic>('wireframes');
  const [wireframePreset, setWireframePreset] = useState<'hero' | 'dashboard' | 'split'>('hero');
  const [selectedPalette, setSelectedPalette] = useState(PALETTES[0]);
  const [fontScale, setFontScale] = useState<'editorial' | 'compact' | 'bold'>('editorial');
  const [viewportMode, setViewportMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activeJourneyIdx, setActiveJourneyIdx] = useState(0);

  const topics: Array<{ id: StudioTopic; label: string; icon: typeof Layout }> = [
    { id: 'wireframes', label: 'Wireframes', icon: Layout },
    { id: 'layouts', label: 'Website Layouts', icon: Layers },
    { id: 'design-system', label: 'Design Systems', icon: MousePointerClick },
    { id: 'colors', label: 'Color Palettes', icon: Palette },
    { id: 'typography', label: 'Typography', icon: Type },
    { id: 'responsive', label: 'Responsive Design', icon: Smartphone },
    { id: 'journeys', label: 'User Journeys', icon: GitMerge },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-white/10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-blue-600 dark:text-cyan-400">
            <Palette className="w-3.5 h-3.5" />
            <span>Mission 04 · UI/UX Studio</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Design Screens Judges Love Using
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Experiment interactively with wireframes, layout grids, design tokens, color contrast, typography scale, mobile breakpoints, and user journeys.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onOpenAiBuddyWithContext(
              'Help me design a clean, beginner-friendly UI/UX layout and color palette for my hackathon project.'
            )
          }
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Get AI UX Review</span>
        </button>
      </div>

      {/* Topic Selector Ribbon */}
      <div className="flex flex-wrap items-center gap-2">
        {topics.map((t) => {
          const Icon = t.icon;
          const active = topic === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTopic(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                active
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md'
                  : 'glass-panel text-slate-700 dark:text-slate-300 hover:border-cyan-400/45'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Topic 1 & 2: Wireframes & Website Layouts */}
      {(topic === 'wireframes' || topic === 'layouts') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 glass-panel rounded-3xl p-6 space-y-4">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              {topic === 'wireframes' ? 'Low-Fidelity Wireframe Presets' : 'Winning Website Layout Grids'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Wireframes focus purely on box placement and information hierarchy before worrying about colors or CSS animations.
            </p>
            <div className="space-y-2">
              {[
                { id: 'hero', label: 'Hero + 3-Card Feature Grid', desc: 'Best for Landing Pages & Demo Intros' },
                { id: 'dashboard', label: 'Sidebar + Main Workspace Grid', desc: 'Best for AI Tools & Student Apps' },
                { id: 'split', label: 'Split Input <-> Live Output', desc: 'Best for Code, Pitch & Analyzer Demos' },
              ].map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setWireframePreset(preset.id as 'hero' | 'dashboard' | 'split')}
                  className={`w-full text-left p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    wireframePreset === preset.id
                      ? 'bg-cyan-500/15 border-cyan-400 text-slate-900 dark:text-white'
                      : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold">{preset.label}</div>
                  <div className="text-[11px] opacity-80 mt-0.5">{preset.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 glass-panel-elevated rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
              <span>Interactive Wireframe Preview</span>
              <span>12-Column Responsive Grid</span>
            </div>

            <div className="rounded-2xl border border-dashed border-cyan-400/40 bg-[#060919] p-5 space-y-4 min-h-[300px]">
              {/* Top Nav Wireframe */}
              <div className="h-9 rounded-xl border border-white/15 bg-white/[0.04] px-3 flex items-center justify-between">
                <div className="w-24 h-3 rounded bg-cyan-400/40" />
                <div className="flex gap-2">
                  <div className="w-12 h-2.5 rounded bg-white/15" />
                  <div className="w-12 h-2.5 rounded bg-white/15" />
                  <div className="w-16 h-5 rounded-lg bg-violet-500/40" />
                </div>
              </div>

              {wireframePreset === 'hero' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center p-4 rounded-xl border border-white/10 bg-white/[0.02]">
                    <div className="sm:col-span-7 space-y-2.5">
                      <div className="w-3/4 h-5 rounded bg-white/25" />
                      <div className="w-full h-3 rounded bg-white/10" />
                      <div className="w-2/3 h-3 rounded bg-white/10" />
                      <div className="flex gap-2 pt-1">
                        <div className="w-28 h-8 rounded-lg bg-cyan-400/50" />
                        <div className="w-24 h-8 rounded-lg border border-white/20" />
                      </div>
                    </div>
                    <div className="sm:col-span-5 h-32 rounded-xl border border-cyan-400/30 bg-cyan-500/10 flex items-center justify-center text-[11px] font-mono text-cyan-300">
                      Hero Illustration
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="h-20 rounded-xl border border-white/10 bg-white/[0.03] p-3 space-y-2">
                        <div className="w-6 h-6 rounded bg-violet-400/30" />
                        <div className="w-3/4 h-2.5 rounded bg-white/20" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {wireframePreset === 'dashboard' && (
                <div className="grid grid-cols-12 gap-3 h-56">
                  <div className="col-span-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 space-y-2">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className={`h-6 rounded-lg ${n === 1 ? 'bg-cyan-400/30' : 'bg-white/[0.05]'}`} />
                    ))}
                  </div>
                  <div className="col-span-9 space-y-3">
                    <div className="grid grid-cols-3 gap-2.5">
                      {[1, 2, 3].map((n) => (
                        <div key={n} className="h-16 rounded-xl border border-white/10 bg-white/[0.04]" />
                      ))}
                    </div>
                    <div className="h-36 rounded-xl border border-cyan-400/25 bg-white/[0.02] flex items-center justify-center text-[11px] font-mono text-slate-400">
                      Primary Interactive Workspace
                    </div>
                  </div>
                </div>
              )}

              {wireframePreset === 'split' && (
                <div className="grid grid-cols-12 gap-3 h-56">
                  <div className="col-span-5 rounded-xl border border-white/15 bg-white/[0.03] p-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="w-1/2 h-3 rounded bg-white/25" />
                      <div className="h-28 rounded-lg border border-white/10 bg-white/[0.02]" />
                    </div>
                    <div className="h-8 rounded-lg bg-cyan-400/50" />
                  </div>
                  <div className="col-span-7 rounded-xl border border-emerald-400/30 bg-emerald-500/5 p-3 flex flex-col justify-center items-center text-[11px] font-mono text-emerald-300">
                    Instant AI / Live Preview Output Panel
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Topic 3: Design Systems */}
      {topic === 'design-system' && (
        <div className="glass-panel-elevated rounded-3xl p-6 space-y-6">
          <div className="max-w-2xl space-y-1">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Reusable Design System Rules
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Consistent spacing (8px scale), clear button hierarchy (one primary CTA per card), and clean rounded cards make any student project feel cohesive.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-3">
              <div className="text-xs font-mono text-cyan-500 font-bold">Button Hierarchy</div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => onNavigateTab('playground')}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 text-xs font-extrabold cursor-pointer"
                >
                  Primary Action (1 per view)
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('idea-lab')}
                  className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-white/15 text-xs font-semibold text-slate-800 dark:text-white cursor-pointer"
                >
                  Secondary Action
                </button>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-3">
              <div className="text-xs font-mono text-violet-500 font-bold">Accessible Form Inputs</div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                Always pair inputs with clear labels
              </label>
              <input
                type="text"
                readOnly
                value="Accessible focus ring + 14px text"
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#060919] border border-cyan-400/50 text-xs text-slate-800 dark:text-slate-200"
              />
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-2.5">
              <div className="text-xs font-mono text-emerald-500 font-bold">Card Rhythm</div>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Max 3 distinct data points per card</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Consistent 16px–24px inner padding</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>1px hairline border instead of heavy glow</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Topic 4: Color Palettes */}
      {topic === 'colors' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-3">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Click a Curated Color System
            </h2>
            {PALETTES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPalette(p)}
                className={`w-full text-left p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                  selectedPalette.id === p.id
                    ? 'border-cyan-400 bg-cyan-500/10'
                    : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03]'
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{p.name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{p.note}</div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <span className="w-4 h-4 rounded-full border border-white/20" style={{ background: p.bg }} />
                  <span className="w-4 h-4 rounded-full" style={{ background: p.accent }} />
                  <span className="w-4 h-4 rounded-full" style={{ background: p.secondary }} />
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 glass-panel-elevated rounded-3xl p-6 space-y-4">
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Live Mini-UI Contrast Preview ({selectedPalette.name})
            </div>
            <div
              className="rounded-2xl p-6 border border-white/15 space-y-4 transition-colors"
              style={{ backgroundColor: selectedPalette.bg, color: selectedPalette.text }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold" style={{ color: selectedPalette.accent }}>
                  60% Base · 30% Surface · 10% Accent
                </span>
              </div>
              <div
                className="p-5 rounded-2xl border border-white/15 space-y-3"
                style={{ backgroundColor: selectedPalette.card }}
              >
                <h3 className="text-lg font-extrabold">Campus Study Companion</h3>
                <p className="text-xs opacity-80">
                  Notice how readable body copy sits cleanly on the surface color while only primary actions carry bright accent fill.
                </p>
                <button
                  type="button"
                  style={{ backgroundColor: selectedPalette.accent, color: '#060919' }}
                  className="px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer"
                >
                  Primary CTA Button
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Topic 5: Typography */}
      {topic === 'typography' && (
        <div className="glass-panel-elevated rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Visual Typographic Hierarchy
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pair Space Grotesk headings with clean Inter body copy and JetBrains Mono for code/metrics.
              </p>
            </div>
            <div className="flex gap-2">
              {(['editorial', 'bold', 'compact'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFontScale(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                    fontScale === s
                      ? 'bg-cyan-500 text-slate-950'
                      : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#060919] border border-white/10 text-white space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-widest text-cyan-400">
              EYEBROW · JETBRAINS MONO 11PX
            </div>
            <div
              className={`font-extrabold tracking-tight ${
                fontScale === 'bold' ? 'text-4xl' : fontScale === 'compact' ? 'text-2xl' : 'text-3xl'
              }`}
            >
              Heading Scale Creates Instant Clarity
            </div>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Body copy uses Inter at 14px–16px with generous 1.6 line-height and 60ch–70ch line length so hackathon judges scan your story effortlessly.
            </p>
          </div>
        </div>
      )}

      {/* Topic 6: Responsive Design */}
      {topic === 'responsive' && (
        <div className="glass-panel-elevated rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Responsive Breakpoint Simulator
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Toggle Desktop, Tablet, and Mobile to watch grid columns stack gracefully without horizontal scrolling.
              </p>
            </div>
            <div className="flex gap-2">
              {[
                { id: 'desktop', label: 'Desktop', icon: Monitor },
                { id: 'tablet', label: 'Tablet', icon: Tablet },
                { id: 'mobile', label: 'Mobile', icon: Smartphone },
              ].map((vp) => {
                const Icon = vp.icon;
                return (
                  <button
                    key={vp.id}
                    type="button"
                    onClick={() => setViewportMode(vp.id as 'desktop' | 'tablet' | 'mobile')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                      viewportMode === vp.id
                        ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950'
                        : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{vp.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-center bg-slate-100 dark:bg-[#050816] rounded-2xl p-5 border border-slate-200 dark:border-white/10">
            <motion.div
              layout
              className={`rounded-2xl bg-[#0b1124] border border-cyan-400/35 p-4 text-white space-y-3 transition-all ${
                viewportMode === 'desktop'
                  ? 'w-full'
                  : viewportMode === 'tablet'
                  ? 'w-full max-w-md'
                  : 'w-full max-w-[290px]'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>My Hackathon App</span>
                <span className="font-mono text-[10px] text-cyan-400 uppercase">{viewportMode}</span>
              </div>
              <div
                className={`grid gap-2.5 ${
                  viewportMode === 'desktop'
                    ? 'grid-cols-3'
                    : viewportMode === 'tablet'
                    ? 'grid-cols-2'
                    : 'grid-cols-1'
                }`}
              >
                {['Problem Summary', 'Live AI Action', 'Export Result'].map((cardTitle) => (
                  <div
                    key={cardTitle}
                    className="p-3 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-semibold"
                  >
                    {cardTitle}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      )}

      {/* Topic 7: User Journeys */}
      {topic === 'journeys' && (
        <div className="glass-panel-elevated rounded-3xl p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              4-Step Hackathon User Journey Flow
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Map the exact path you will click through during your 2-minute live judge demo.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            {JOURNEY_STEPS.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                onClick={() => setActiveJourneyIdx(idx)}
                className={`p-4 rounded-2xl border text-left cursor-pointer transition-all space-y-1.5 ${
                  activeJourneyIdx === idx
                    ? 'bg-gradient-to-br from-violet-600/20 to-cyan-500/20 border-cyan-400'
                    : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10'
                }`}
              >
                <div className="text-xs font-mono font-bold text-cyan-500">STEP {st.step}</div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{st.screen}</div>
              </button>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 space-y-2 text-xs">
            <div className="font-bold text-slate-900 dark:text-white">
              Goal: {JOURNEY_STEPS[activeJourneyIdx].goal}
            </div>
            <div className="font-mono text-cyan-600 dark:text-cyan-300">
              Demo Example: {JOURNEY_STEPS[activeJourneyIdx].example}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
