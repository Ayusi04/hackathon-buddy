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
    id: 'y2k-wonderland',
    name: 'Y2K 3D Wonderland (Recommended)',
    bg: '#291B3E',
    card: '#44315F',
    accent: '#B8DFFF',
    secondary: '#F6C5E8',
    text: '#FCFAFF',
    note: 'Deep violet cosmos with baby blue, bubblegum pink, and icy lavender glow.',
  },
  {
    id: 'pastel-cloud',
    name: 'Cloud White Wonderland',
    bg: '#FCFAFF',
    card: '#FFFFFF',
    accent: '#DCD2FF',
    secondary: '#44315F',
    text: '#44315F',
    note: 'Dreamy light editorial canvas with glossy lavender & baby blue contrast.',
  },
  {
    id: 'chrome-cyber',
    name: 'Chrome Cyber Orbit',
    bg: '#2D1E45',
    card: '#44315F',
    accent: '#FFF0A8',
    secondary: '#DDE0EB',
    text: '#FCFAFF',
    note: 'Soft lemon accents paired with chrome silver highlights on violet.',
  },
  {
    id: 'bubblegum-dream',
    name: 'Bubblegum Sky Lab',
    bg: '#34224F',
    card: '#4D3670',
    accent: '#F6C5E8',
    secondary: '#B8DFFF',
    text: '#FCFAFF',
    note: 'Playful early-2000s creative studio palette ideal for student demos.',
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
      <div className="border-b border-[#DCD2FF] dark:border-[#DCD2FF]/20 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-rounded uppercase tracking-widest text-[#44315F] dark:text-[#FFF0A8]">
            <Palette className="w-3.5 h-3.5" />
            <span>Mission 04 · UI/UX Studio</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] tracking-tight">
            Design Screens Judges Love Using
          </h1>
          <p className="text-sm text-[#6A528C] dark:text-[#DCD2FF]/85 max-w-2xl">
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
          className="px-4 py-2.5 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-extrabold flex items-center gap-2 cursor-pointer shrink-0"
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
                  ? 'y2k-holographic-btn text-[#44315F]'
                  : 'glass-panel text-[#44315F] dark:text-[#DCD2FF] hover:border-[#B8DFFF]'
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
            <h2 className="text-base font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
              {topic === 'wireframes' ? 'Low-Fidelity Wireframe Presets' : 'Winning Website Layout Grids'}
            </h2>
            <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80 leading-relaxed">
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
                      ? 'bg-gradient-to-r from-[#DCD2FF]/45 to-[#B8DFFF]/35 border-[#B8DFFF] text-[#44315F] dark:text-[#FCFAFF]'
                      : 'bg-[#FCFAFF] dark:bg-[#291B3E]/70 border-[#DCD2FF] dark:border-[#DCD2FF]/20 text-[#44315F] dark:text-[#DCD2FF]'
                  }`}
                >
                  <div className="text-xs font-bold">{preset.label}</div>
                  <div className="text-[11px] opacity-80 mt-0.5">{preset.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 glass-panel-elevated rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between text-xs font-rounded text-[#6A528C] dark:text-[#DCD2FF]/80">
              <span>Interactive Wireframe Preview</span>
              <span>12-Column Responsive Grid</span>
            </div>

            <div className="rounded-2xl border border-dashed border-[#B8DFFF]/65 bg-[#291B3E] p-5 space-y-4 min-h-[300px]">
              {/* Top Nav Wireframe */}
              <div className="h-9 rounded-xl border border-[#DCD2FF]/25 bg-[#44315F]/75 px-3 flex items-center justify-between">
                <div className="w-24 h-3 rounded bg-[#FFF0A8]/75" />
                <div className="flex gap-2">
                  <div className="w-12 h-2.5 rounded bg-[#DCD2FF]/30" />
                  <div className="w-12 h-2.5 rounded bg-[#DCD2FF]/30" />
                  <div className="w-16 h-5 rounded-lg bg-[#B8DFFF]/65" />
                </div>
              </div>

              {wireframePreset === 'hero' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center p-4 rounded-xl border border-[#DCD2FF]/20 bg-[#44315F]/45">
                    <div className="sm:col-span-7 space-y-2.5">
                      <div className="w-3/4 h-5 rounded bg-[#FCFAFF]/30" />
                      <div className="w-full h-3 rounded bg-[#DCD2FF]/20" />
                      <div className="w-2/3 h-3 rounded bg-[#DCD2FF]/20" />
                      <div className="flex gap-2 pt-1">
                        <div className="w-28 h-8 rounded-lg bg-[#B8DFFF]/75" />
                        <div className="w-24 h-8 rounded-lg border border-[#F6C5E8]/45" />
                      </div>
                    </div>
                    <div className="sm:col-span-5 h-32 rounded-xl border border-[#F6C5E8]/45 bg-[#F6C5E8]/15 flex items-center justify-center text-[11px] font-rounded text-[#F6C5E8]">
                      Hero Illustration
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="h-20 rounded-xl border border-[#DCD2FF]/20 bg-[#44315F]/55 p-3 space-y-2">
                        <div className="w-6 h-6 rounded bg-[#B8DFFF]/40" />
                        <div className="w-3/4 h-2.5 rounded bg-[#FCFAFF]/30" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {wireframePreset === 'dashboard' && (
                <div className="grid grid-cols-12 gap-3 h-56">
                  <div className="col-span-3 rounded-xl border border-[#DCD2FF]/20 bg-[#44315F]/55 p-3 space-y-2">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className={`h-6 rounded-lg ${n === 1 ? 'bg-[#B8DFFF]/60' : 'bg-[#DCD2FF]/15'}`} />
                    ))}
                  </div>
                  <div className="col-span-9 space-y-3">
                    <div className="grid grid-cols-3 gap-2.5">
                      {[1, 2, 3].map((n) => (
                        <div key={n} className="h-16 rounded-xl border border-[#DCD2FF]/20 bg-[#44315F]/55" />
                      ))}
                    </div>
                    <div className="h-36 rounded-xl border border-[#FFF0A8]/40 bg-[#44315F]/40 flex items-center justify-center text-[11px] font-rounded text-[#FFF0A8]">
                      Primary Interactive Workspace
                    </div>
                  </div>
                </div>
              )}

              {wireframePreset === 'split' && (
                <div className="grid grid-cols-12 gap-3 h-56">
                  <div className="col-span-5 rounded-xl border border-[#DCD2FF]/25 bg-[#44315F]/55 p-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="w-1/2 h-3 rounded bg-[#FCFAFF]/30" />
                      <div className="h-28 rounded-lg border border-[#DCD2FF]/20 bg-[#291B3E]/70" />
                    </div>
                    <div className="h-8 rounded-lg bg-[#B8DFFF]/75" />
                  </div>
                  <div className="col-span-7 rounded-xl border border-[#F6C5E8]/45 bg-[#F6C5E8]/10 p-3 flex flex-col justify-center items-center text-[11px] font-rounded text-[#F6C5E8]">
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
            <h2 className="text-lg font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
              Reusable Design System Rules
            </h2>
            <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
              Consistent spacing (8px scale), clear button hierarchy (one primary CTA per card), and clean rounded cards make any student project feel cohesive.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E]/75 border border-[#DCD2FF] dark:border-[#DCD2FF]/20 space-y-3">
              <div className="text-xs font-rounded text-[#44315F] dark:text-[#FFF0A8] font-bold">Button Hierarchy</div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => onNavigateTab('playground')}
                  className="w-full py-2.5 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-extrabold cursor-pointer"
                >
                  Primary Action (1 per view)
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('idea-lab')}
                  className="w-full py-2.5 rounded-xl border border-[#DCD2FF] dark:border-[#DCD2FF]/35 text-xs font-semibold text-[#44315F] dark:text-[#FCFAFF] cursor-pointer"
                >
                  Secondary Action
                </button>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E]/75 border border-[#DCD2FF] dark:border-[#DCD2FF]/20 space-y-3">
              <div className="text-xs font-rounded text-[#44315F] dark:text-[#B8DFFF] font-bold">Accessible Form Inputs</div>
              <label className="block text-[11px] font-semibold text-[#6A528C] dark:text-[#DCD2FF]">
                Always pair inputs with clear labels
              </label>
              <input
                type="text"
                readOnly
                value="Accessible focus ring + 14px text"
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#44315F] border border-[#B8DFFF] text-xs text-[#44315F] dark:text-[#FCFAFF]"
              />
            </div>

            <div className="p-5 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E]/75 border border-[#DCD2FF] dark:border-[#DCD2FF]/20 space-y-2.5">
              <div className="text-xs font-rounded text-[#44315F] dark:text-[#F6C5E8] font-bold">Card Rhythm</div>
              <ul className="space-y-1.5 text-xs text-[#44315F]/85 dark:text-[#DCD2FF]/90">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#44315F] dark:text-[#B8DFFF]" />
                  <span>Max 3 distinct data points per card</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#44315F] dark:text-[#B8DFFF]" />
                  <span>Consistent 16px–24px inner padding</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#44315F] dark:text-[#B8DFFF]" />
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
            <h2 className="text-base font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
              Click a Curated Color System
            </h2>
            {PALETTES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPalette(p)}
                className={`w-full text-left p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                  selectedPalette.id === p.id
                    ? 'border-[#B8DFFF] bg-gradient-to-r from-[#DCD2FF]/40 to-[#B8DFFF]/30'
                    : 'border-[#DCD2FF] dark:border-[#DCD2FF]/20 bg-[#FCFAFF] dark:bg-[#291B3E]/65'
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-[#44315F] dark:text-[#FCFAFF]">{p.name}</div>
                  <div className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF]/80">{p.note}</div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <span className="w-4 h-4 rounded-full border border-[#DCD2FF]/50" style={{ background: p.bg }} />
                  <span className="w-4 h-4 rounded-full" style={{ background: p.accent }} />
                  <span className="w-4 h-4 rounded-full" style={{ background: p.secondary }} />
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 glass-panel-elevated rounded-3xl p-6 space-y-4">
            <div className="text-xs font-rounded text-[#6A528C] dark:text-[#DCD2FF]/80">
              Live Mini-UI Contrast Preview ({selectedPalette.name})
            </div>
            <div
              className="rounded-2xl p-6 border border-[#DCD2FF]/25 space-y-4 transition-colors"
              style={{ backgroundColor: selectedPalette.bg, color: selectedPalette.text }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold" style={{ color: selectedPalette.secondary }}>
                  60% Base · 30% Surface · 10% Accent
                </span>
              </div>
              <div
                className="p-5 rounded-2xl border border-[#DCD2FF]/25 space-y-3"
                style={{ backgroundColor: selectedPalette.card }}
              >
                <h3 className="text-lg font-extrabold">Campus Study Companion</h3>
                <p className="text-xs opacity-85">
                  Notice how readable body copy sits cleanly on the surface color while only primary actions carry bright accent fill.
                </p>
                <button
                  type="button"
                  style={{ backgroundColor: selectedPalette.accent, color: '#44315F' }}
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
              <h2 className="text-lg font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
                Visual Typographic Hierarchy
              </h2>
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
                Pair Space Grotesk headings with clean Inter body copy and JetBrains Mono for code/metrics.
              </p>
            </div>
            <div className="flex gap-2">
              {(['editorial', 'bold', 'compact'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFontScale(s)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                    fontScale === s
                      ? 'y2k-holographic-btn text-[#44315F]'
                      : 'bg-[#FCFAFF] dark:bg-[#291B3E] text-[#44315F] dark:text-[#DCD2FF]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#291B3E] border border-[#DCD2FF]/25 text-[#FCFAFF] space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#FFF0A8]">
              EYEBROW · JETBRAINS MONO 11PX
            </div>
            <div
              className={`font-extrabold tracking-tight ${
                fontScale === 'bold' ? 'text-4xl' : fontScale === 'compact' ? 'text-2xl' : 'text-3xl'
              }`}
            >
              Heading Scale Creates Instant Clarity
            </div>
            <p className="text-sm text-[#DCD2FF] max-w-2xl leading-relaxed">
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
              <h2 className="text-lg font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
                Responsive Breakpoint Simulator
              </h2>
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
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
                        ? 'y2k-holographic-btn text-[#44315F]'
                        : 'bg-[#FCFAFF] dark:bg-[#291B3E] text-[#44315F] dark:text-[#DCD2FF]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{vp.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-center bg-[#FCFAFF] dark:bg-[#1E1330] rounded-2xl p-5 border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
            <motion.div
              layout
              className={`rounded-2xl bg-[#44315F] border border-[#B8DFFF]/50 p-4 text-[#FCFAFF] space-y-3 transition-all ${
                viewportMode === 'desktop'
                  ? 'w-full'
                  : viewportMode === 'tablet'
                  ? 'w-full max-w-md'
                  : 'w-full max-w-[290px]'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>My Hackathon App</span>
                <span className="font-mono text-[10px] text-[#FFF0A8] uppercase">{viewportMode}</span>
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
                    className="p-3 rounded-xl bg-[#291B3E]/80 border border-[#DCD2FF]/25 text-xs font-semibold"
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
            <h2 className="text-lg font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
              4-Step Hackathon User Journey Flow
            </h2>
            <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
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
                    ? 'bg-gradient-to-br from-[#DCD2FF]/45 to-[#B8DFFF]/35 border-[#B8DFFF]'
                    : 'bg-[#FCFAFF] dark:bg-[#291B3E]/70 border-[#DCD2FF] dark:border-[#DCD2FF]/20'
                }`}
              >
                <div className="text-xs font-rounded font-bold text-[#44315F] dark:text-[#FFF0A8]">STEP {st.step}</div>
                <div className="text-sm font-bold text-[#44315F] dark:text-[#FCFAFF]">{st.screen}</div>
              </button>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E]/80 border border-[#DCD2FF] dark:border-[#DCD2FF]/20 space-y-2 text-xs">
            <div className="font-bold text-[#44315F] dark:text-[#FCFAFF]">
              Goal: {JOURNEY_STEPS[activeJourneyIdx].goal}
            </div>
            <div className="font-mono text-[#44315F] dark:text-[#B8DFFF]">
              Demo Example: {JOURNEY_STEPS[activeJourneyIdx].example}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
