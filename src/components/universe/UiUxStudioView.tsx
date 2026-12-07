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
    id: 'creative-universe',
    name: 'Creative Universe (Recommended)',
    bg: '#211A29',
    card: '#30253A',
    accent: '#D5FF72',
    secondary: '#B9A1E8',
    text: '#F8F5F0',
    note: 'Deep plum canvas with soft lavender glow and crisp acid lime primary actions.',
  },
  {
    id: 'velvet-plum',
    name: 'Velvet Lilac Studio',
    bg: '#1A1322',
    card: '#2A1F36',
    accent: '#B9A1E8',
    secondary: '#8E7AAE',
    text: '#F8F5F0',
    note: 'Great for Climate, Wellness, and Student Community projects.',
  },
  {
    id: 'midnight-violet',
    name: 'Midnight Orchid',
    bg: '#251933',
    card: '#36264A',
    accent: '#D5FF72',
    secondary: '#F8F5F0',
    text: '#F8F5F0',
    note: 'Clean EdTech & AI productivity aesthetic with high contrast.',
  },
  {
    id: 'daylight-paper',
    name: 'Warm Daylight Canvas',
    bg: '#F8F5F0',
    card: '#FFFFFF',
    accent: '#D5FF72',
    secondary: '#6D4DA8',
    text: '#211A29',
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
      <div className="border-b border-[#B9A1E8]/25 dark:border-[#B9A1E8]/15 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#6D4DA8] dark:text-[#D5FF72]">
            <Palette className="w-3.5 h-3.5" />
            <span>Mission 04 · UI/UX Studio</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#211A29] dark:text-[#F8F5F0] tracking-tight">
            Design Screens Judges Love Using
          </h1>
          <p className="text-sm text-[#6E5C8A] dark:text-[#B9A1E8]/85 max-w-2xl">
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
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D5FF72] to-[#B9A1E8] text-[#211A29] text-xs font-extrabold flex items-center gap-2 cursor-pointer shrink-0 shadow-md"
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
                  ? 'bg-[#D5FF72] text-[#211A29] shadow-md'
                  : 'glass-panel text-[#30253A] dark:text-[#B9A1E8] hover:border-[#D5FF72]/50'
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
            <h2 className="text-base font-extrabold text-[#211A29] dark:text-[#F8F5F0]">
              {topic === 'wireframes' ? 'Low-Fidelity Wireframe Presets' : 'Winning Website Layout Grids'}
            </h2>
            <p className="text-xs text-[#6E5C8A] dark:text-[#8E7AAE] leading-relaxed">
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
                      ? 'bg-[#D5FF72]/15 border-[#D5FF72] text-[#211A29] dark:text-[#F8F5F0]'
                      : 'bg-[#F8F5F0] dark:bg-[#211A29]/60 border-[#B9A1E8]/25 dark:border-[#B9A1E8]/15 text-[#30253A] dark:text-[#B9A1E8]'
                  }`}
                >
                  <div className="text-xs font-bold">{preset.label}</div>
                  <div className="text-[11px] opacity-80 mt-0.5">{preset.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 glass-panel-elevated rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono text-[#6E5C8A] dark:text-[#8E7AAE]">
              <span>Interactive Wireframe Preview</span>
              <span>12-Column Responsive Grid</span>
            </div>

            <div className="rounded-2xl border border-dashed border-[#D5FF72]/45 bg-[#211A29] p-5 space-y-4 min-h-[300px]">
              {/* Top Nav Wireframe */}
              <div className="h-9 rounded-xl border border-[#B9A1E8]/20 bg-[#30253A]/70 px-3 flex items-center justify-between">
                <div className="w-24 h-3 rounded bg-[#D5FF72]/60" />
                <div className="flex gap-2">
                  <div className="w-12 h-2.5 rounded bg-[#B9A1E8]/25" />
                  <div className="w-12 h-2.5 rounded bg-[#B9A1E8]/25" />
                  <div className="w-16 h-5 rounded-lg bg-[#B9A1E8]/45" />
                </div>
              </div>

              {wireframePreset === 'hero' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center p-4 rounded-xl border border-[#B9A1E8]/15 bg-[#30253A]/40">
                    <div className="sm:col-span-7 space-y-2.5">
                      <div className="w-3/4 h-5 rounded bg-[#F8F5F0]/25" />
                      <div className="w-full h-3 rounded bg-[#B9A1E8]/15" />
                      <div className="w-2/3 h-3 rounded bg-[#B9A1E8]/15" />
                      <div className="flex gap-2 pt-1">
                        <div className="w-28 h-8 rounded-lg bg-[#D5FF72]/70" />
                        <div className="w-24 h-8 rounded-lg border border-[#B9A1E8]/30" />
                      </div>
                    </div>
                    <div className="sm:col-span-5 h-32 rounded-xl border border-[#D5FF72]/35 bg-[#D5FF72]/10 flex items-center justify-center text-[11px] font-mono text-[#D5FF72]">
                      Hero Illustration
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="h-20 rounded-xl border border-[#B9A1E8]/15 bg-[#30253A]/50 p-3 space-y-2">
                        <div className="w-6 h-6 rounded bg-[#B9A1E8]/35" />
                        <div className="w-3/4 h-2.5 rounded bg-[#F8F5F0]/25" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {wireframePreset === 'dashboard' && (
                <div className="grid grid-cols-12 gap-3 h-56">
                  <div className="col-span-3 rounded-xl border border-[#B9A1E8]/15 bg-[#30253A]/50 p-3 space-y-2">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className={`h-6 rounded-lg ${n === 1 ? 'bg-[#D5FF72]/45' : 'bg-[#B9A1E8]/10'}`} />
                    ))}
                  </div>
                  <div className="col-span-9 space-y-3">
                    <div className="grid grid-cols-3 gap-2.5">
                      {[1, 2, 3].map((n) => (
                        <div key={n} className="h-16 rounded-xl border border-[#B9A1E8]/15 bg-[#30253A]/50" />
                      ))}
                    </div>
                    <div className="h-36 rounded-xl border border-[#D5FF72]/30 bg-[#30253A]/35 flex items-center justify-center text-[11px] font-mono text-[#B9A1E8]">
                      Primary Interactive Workspace
                    </div>
                  </div>
                </div>
              )}

              {wireframePreset === 'split' && (
                <div className="grid grid-cols-12 gap-3 h-56">
                  <div className="col-span-5 rounded-xl border border-[#B9A1E8]/20 bg-[#30253A]/50 p-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="w-1/2 h-3 rounded bg-[#F8F5F0]/25" />
                      <div className="h-28 rounded-lg border border-[#B9A1E8]/15 bg-[#211A29]/60" />
                    </div>
                    <div className="h-8 rounded-lg bg-[#D5FF72]/65" />
                  </div>
                  <div className="col-span-7 rounded-xl border border-[#D5FF72]/35 bg-[#D5FF72]/8 p-3 flex flex-col justify-center items-center text-[11px] font-mono text-[#D5FF72]">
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
            <h2 className="text-lg font-extrabold text-[#211A29] dark:text-[#F8F5F0]">
              Reusable Design System Rules
            </h2>
            <p className="text-xs text-[#6E5C8A] dark:text-[#8E7AAE]">
              Consistent spacing (8px scale), clear button hierarchy (one primary CTA per card), and clean rounded cards make any student project feel cohesive.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-2xl bg-[#F8F5F0] dark:bg-[#211A29]/65 border border-[#B9A1E8]/25 dark:border-[#B9A1E8]/15 space-y-3">
              <div className="text-xs font-mono text-[#6D4DA8] dark:text-[#D5FF72] font-bold">Button Hierarchy</div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => onNavigateTab('playground')}
                  className="w-full py-2.5 rounded-xl bg-[#D5FF72] text-[#211A29] text-xs font-extrabold cursor-pointer"
                >
                  Primary Action (1 per view)
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('idea-lab')}
                  className="w-full py-2.5 rounded-xl border border-[#B9A1E8]/40 text-xs font-semibold text-[#211A29] dark:text-[#F8F5F0] cursor-pointer"
                >
                  Secondary Action
                </button>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#F8F5F0] dark:bg-[#211A29]/65 border border-[#B9A1E8]/25 dark:border-[#B9A1E8]/15 space-y-3">
              <div className="text-xs font-mono text-[#6D4DA8] dark:text-[#B9A1E8] font-bold">Accessible Form Inputs</div>
              <label className="block text-[11px] font-semibold text-[#30253A] dark:text-[#B9A1E8]">
                Always pair inputs with clear labels
              </label>
              <input
                type="text"
                readOnly
                value="Accessible focus ring + 14px text"
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#30253A] border border-[#D5FF72]/55 text-xs text-[#211A29] dark:text-[#F8F5F0]"
              />
            </div>

            <div className="p-5 rounded-2xl bg-[#F8F5F0] dark:bg-[#211A29]/65 border border-[#B9A1E8]/25 dark:border-[#B9A1E8]/15 space-y-2.5">
              <div className="text-xs font-mono text-[#4A6B11] dark:text-[#D5FF72] font-bold">Card Rhythm</div>
              <ul className="space-y-1.5 text-xs text-[#30253A] dark:text-[#B9A1E8]/90">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#6D4DA8] dark:text-[#D5FF72]" />
                  <span>Max 3 distinct data points per card</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#6D4DA8] dark:text-[#D5FF72]" />
                  <span>Consistent 16px–24px inner padding</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#6D4DA8] dark:text-[#D5FF72]" />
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
            <h2 className="text-base font-extrabold text-[#211A29] dark:text-[#F8F5F0]">
              Click a Curated Color System
            </h2>
            {PALETTES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPalette(p)}
                className={`w-full text-left p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                  selectedPalette.id === p.id
                    ? 'border-[#D5FF72] bg-[#D5FF72]/15'
                    : 'border-[#B9A1E8]/25 dark:border-[#B9A1E8]/15 bg-[#F8F5F0] dark:bg-[#211A29]/60'
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-[#211A29] dark:text-[#F8F5F0]">{p.name}</div>
                  <div className="text-[11px] text-[#6E5C8A] dark:text-[#8E7AAE]">{p.note}</div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <span className="w-4 h-4 rounded-full border border-[#B9A1E8]/35" style={{ background: p.bg }} />
                  <span className="w-4 h-4 rounded-full" style={{ background: p.accent }} />
                  <span className="w-4 h-4 rounded-full" style={{ background: p.secondary }} />
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 glass-panel-elevated rounded-3xl p-6 space-y-4">
            <div className="text-xs font-mono text-[#6E5C8A] dark:text-[#8E7AAE]">
              Live Mini-UI Contrast Preview ({selectedPalette.name})
            </div>
            <div
              className="rounded-2xl p-6 border border-[#B9A1E8]/20 space-y-4 transition-colors"
              style={{ backgroundColor: selectedPalette.bg, color: selectedPalette.text }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold" style={{ color: selectedPalette.secondary }}>
                  60% Base · 30% Surface · 10% Accent
                </span>
              </div>
              <div
                className="p-5 rounded-2xl border border-[#B9A1E8]/20 space-y-3"
                style={{ backgroundColor: selectedPalette.card }}
              >
                <h3 className="text-lg font-extrabold">Campus Study Companion</h3>
                <p className="text-xs opacity-80">
                  Notice how readable body copy sits cleanly on the surface color while only primary actions carry bright accent fill.
                </p>
                <button
                  type="button"
                  style={{ backgroundColor: selectedPalette.accent, color: '#211A29' }}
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
              <h2 className="text-lg font-extrabold text-[#211A29] dark:text-[#F8F5F0]">
                Visual Typographic Hierarchy
              </h2>
              <p className="text-xs text-[#6E5C8A] dark:text-[#8E7AAE]">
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
                      ? 'bg-[#D5FF72] text-[#211A29]'
                      : 'bg-[#F8F5F0] dark:bg-[#211A29] text-[#30253A] dark:text-[#B9A1E8]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#211A29] border border-[#B9A1E8]/20 text-[#F8F5F0] space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#D5FF72]">
              EYEBROW · JETBRAINS MONO 11PX
            </div>
            <div
              className={`font-extrabold tracking-tight ${
                fontScale === 'bold' ? 'text-4xl' : fontScale === 'compact' ? 'text-2xl' : 'text-3xl'
              }`}
            >
              Heading Scale Creates Instant Clarity
            </div>
            <p className="text-sm text-[#B9A1E8] max-w-2xl leading-relaxed">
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
              <h2 className="text-lg font-extrabold text-[#211A29] dark:text-[#F8F5F0]">
                Responsive Breakpoint Simulator
              </h2>
              <p className="text-xs text-[#6E5C8A] dark:text-[#8E7AAE]">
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
                        ? 'bg-[#D5FF72] text-[#211A29]'
                        : 'bg-[#F8F5F0] dark:bg-[#211A29] text-[#30253A] dark:text-[#B9A1E8]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{vp.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-center bg-[#F8F5F0] dark:bg-[#191221] rounded-2xl p-5 border border-[#B9A1E8]/25 dark:border-[#B9A1E8]/15">
            <motion.div
              layout
              className={`rounded-2xl bg-[#30253A] border border-[#D5FF72]/40 p-4 text-[#F8F5F0] space-y-3 transition-all ${
                viewportMode === 'desktop'
                  ? 'w-full'
                  : viewportMode === 'tablet'
                  ? 'w-full max-w-md'
                  : 'w-full max-w-[290px]'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>My Hackathon App</span>
                <span className="font-mono text-[10px] text-[#D5FF72] uppercase">{viewportMode}</span>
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
                    className="p-3 rounded-xl bg-[#211A29]/75 border border-[#B9A1E8]/20 text-xs font-semibold"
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
            <h2 className="text-lg font-extrabold text-[#211A29] dark:text-[#F8F5F0]">
              4-Step Hackathon User Journey Flow
            </h2>
            <p className="text-xs text-[#6E5C8A] dark:text-[#8E7AAE]">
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
                    ? 'bg-gradient-to-br from-[#B9A1E8]/25 to-[#D5FF72]/20 border-[#D5FF72]'
                    : 'bg-[#F8F5F0] dark:bg-[#211A29]/60 border-[#B9A1E8]/25 dark:border-[#B9A1E8]/15'
                }`}
              >
                <div className="text-xs font-mono font-bold text-[#6D4DA8] dark:text-[#D5FF72]">STEP {st.step}</div>
                <div className="text-sm font-bold text-[#211A29] dark:text-[#F8F5F0]">{st.screen}</div>
              </button>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-[#F8F5F0] dark:bg-[#211A29]/75 border border-[#B9A1E8]/25 dark:border-[#B9A1E8]/15 space-y-2 text-xs">
            <div className="font-bold text-[#211A29] dark:text-[#F8F5F0]">
              Goal: {JOURNEY_STEPS[activeJourneyIdx].goal}
            </div>
            <div className="font-mono text-[#6D4DA8] dark:text-[#D5FF72]">
              Demo Example: {JOURNEY_STEPS[activeJourneyIdx].example}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
