import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Lightbulb,
  Sparkles,
  Bookmark,
  Trash2,
  Loader2,
  Target,
  Globe,
  Cpu,
  Layers,
  Presentation,
  ArrowRight,
  Compass,
  Wand2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authFetch } from '../../utils/authFetch';
import {
  deleteUserProjectIdeaDoc,
  loadUserProjectIdeas,
  ProjectIdeaRecord,
  saveUserProjectIdea,
} from '../../services/userDataService';
import { BuddyMascot } from '../ui/BuddyMascot';
import { Lightbulb3D, GlossyStar } from '../ui/Y2K3DObjects';

interface IdeaLabViewProps {
  onOpenAiBuddyWithContext: (context: string) => void;
  onNavigateTab: (tab: string) => void;
}

interface GeneratedIdea {
  title: string;
  problemStatement: string;
  solution: string;
  targetAudience: string;
  realWorldImpact: string;
  aiApplications: string;
  recommendedStack: string;
  difficulty: string;
}

interface RefinedIdea {
  title: string;
  problemStatement: string;
  targetAudience: string;
  mvpScope: string[];
  realWorldImpact: string;
  aiApplications: string;
  recommendedStack: string;
  judgeHook: string;
}

const DOMAINS = [
  'Student Productivity',
  'EdTech & Learning',
  'Health & Wellness',
  'Sustainability & Climate',
  'Campus Safety & Transit',
  'FinTech for Beginners',
  'Accessibility & Inclusion',
];

const SKILL_LEVELS = [
  'Absolute Beginner (HTML/CSS/JS)',
  'React + Node/Firebase',
  'Python + AI/ML',
];

const PROBLEM_BANK = [
  {
    id: 'pb-1',
    domain: 'EdTech & Learning',
    title: 'First-Year Hostel & Campus Onboarding Confusion',
    problem:
      'New college students miss scholarship deadlines, lab schedules, and club auditions scattered across WhatsApp groups and PDF notices.',
    audience: 'Incoming 1st-year engineering & university students',
    impact: 'Saves hours weekly and ensures no student misses financial aid or club opportunities.',
    aiAngle: 'Turn uploaded noticeboard photos or PDF text into personalized calendar checklists.',
  },
  {
    id: 'pb-2',
    domain: 'Accessibility & Inclusion',
    title: 'Dense Technical Textbooks for Dyslexic or ESL Learners',
    problem:
      'Students struggle when lecture slides pack complex jargon without visual analogies or plain-English step-by-step summaries.',
    audience: 'College students, visual learners, and non-native English speakers',
    impact: 'Makes STEM concepts immediately approachable without requiring private tutoring.',
    aiAngle: 'Rewrite pasted syllabus paragraphs into 3 reading levels plus flashcard questions.',
  },
  {
    id: 'pb-3',
    domain: 'Sustainability & Climate',
    title: 'Unclear Campus E-Waste & Plastic Recycling Rules',
    problem:
      'Most hostel residents throw batteries, chargers, and takeout containers in general trash because local sorting rules are confusing.',
    audience: 'Hostel residents, campus clubs, and municipal recycling drives',
    impact: 'Boosts proper campus waste sorting and tracks collective carbon savings per dorm.',
    aiAngle: 'Classify everyday items and show exact campus drop-off points with reuse tips.',
  },
  {
    id: 'pb-4',
    domain: 'Health & Wellness',
    title: 'Exam-Week Burnout & Irregular Sleep Routines',
    problem:
      'Students cram blindly before midterms, skipping breaks and hydration without noticing declining focus until exhaustion hits.',
    audience: 'College students preparing for semester exams and coding contests',
    impact: 'Promotes sustainable focus sprints paired with balanced rest reminders.',
    aiAngle: 'Adapt study block intervals and suggest light revision drills based on fatigue check-ins.',
  },
];

export function IdeaLabView({ onOpenAiBuddyWithContext, onNavigateTab }: IdeaLabViewProps) {
  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid || '';

  const [mode, setMode] = useState<'generate' | 'refine' | 'problems'>('generate');
  const [domain, setDomain] = useState(DOMAINS[0]);
  const [skillLevel, setSkillLevel] = useState(SKILL_LEVELS[0]);
  const [problemFocus, setProblemFocus] = useState('');
  const [existingIdeaInput, setExistingIdeaInput] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedIdeas, setGeneratedIdeas] = useState<GeneratedIdea[]>([]);
  const [refinedIdea, setRefinedIdea] = useState<RefinedIdea | null>(null);

  const [savedIdeas, setSavedIdeas] = useState<ProjectIdeaRecord[]>([]);
  const [savedSuccessTitle, setSavedSuccessTitle] = useState<string | null>(null);

  useEffect(() => {
    if (!uid) return;
    loadUserProjectIdeas(uid)
      .then(setSavedIdeas)
      .catch(() => {});
  }, [uid]);

  const handleGenerateIdeas = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/gemini/idea-lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'generate',
          domain,
          skillLevel,
          problemFocus,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate ideas.');
      setGeneratedIdeas(Array.isArray(data.ideas) ? data.ideas : []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to connect to Idea Lab AI.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefineIdea = async () => {
    if (existingIdeaInput.trim().length < 5) {
      setError('Describe your rough hackathon idea in at least a sentence first.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/gemini/idea-lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'refine',
          domain,
          skillLevel,
          existingIdea: existingIdeaInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not refine idea.');
      setRefinedIdea(data.refined || null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to refine idea.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveIdea = async (title: string, description: string, techStack: string) => {
    if (!uid) return;
    const id = `idea-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    try {
      await saveUserProjectIdea(uid, { id, title, description, techStack });
      const refreshed = await loadUserProjectIdeas(uid);
      setSavedIdeas(refreshed);
      setSavedSuccessTitle(title);
      window.setTimeout(() => setSavedSuccessTitle(null), 2600);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not save idea.');
    }
  };

  const handleDeleteSaved = async (ideaId: string) => {
    if (!uid) return;
    try {
      await deleteUserProjectIdeaDoc(uid, ideaId);
      setSavedIdeas((prev) => prev.filter((item) => item.id !== ideaId));
    } catch {
      // ignore
    }
  };

  const sendToPitchBuilder = (payload: {
    title: string;
    problem: string;
    solution: string;
    stack: string;
    impact: string;
  }) => {
    try {
      localStorage.setItem('hb_pitch_draft_prefill', JSON.stringify(payload));
    } catch {
      // ignore
    }
    onNavigateTab('pitch-builder');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* Header */}
      <div className="border-b border-[#DCD2FF] dark:border-[#DCD2FF]/20 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-rounded uppercase tracking-widest text-[#44315F] dark:text-[#FFF0A8]">
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Mission 01 &amp; 02 · Idea Lab</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] tracking-tight flex items-center gap-3">
            <span>Turn Rough Thoughts Into Buildable MVPs</span>
            <Lightbulb3D className="hidden sm:inline-block shrink-0 w-9 h-9" />
          </h1>
          <p className="text-sm text-[#6A528C] dark:text-[#DCD2FF]/85 max-w-2xl">
            Generate beginner-friendly hackathon concepts, explore real problem statements, clarify target audiences &amp; AI angles, and save your winning ideas.
          </p>
        </div>

        <div className="flex items-center gap-3 glass-panel px-4 py-2.5 rounded-2xl shrink-0 relative">
          <GlossyStar className="absolute -top-2 -right-2 w-5 h-5" />
          <BuddyMascot size="xs" mood={loading ? 'thinking' : 'friendly'} />
          <div className="text-xs">
            <div className="font-bold text-[#44315F] dark:text-[#FCFAFF]">
              {savedIdeas.length} Saved Idea{savedIdeas.length === 1 ? '' : 's'}
            </div>
            <div className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF]/80">
              Synced to your profile
            </div>
          </div>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'generate', label: 'Generate AI Ideas', icon: Sparkles },
          { id: 'refine', label: 'Refine Existing Idea', icon: Wand2 },
          { id: 'problems', label: `Problem Explorer & Saved (${savedIdeas.length})`, icon: Compass },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMode(tab.id as 'generate' | 'refine' | 'problems');
                setError(null);
              }}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
                active
                  ? 'y2k-holographic-btn text-[#44315F]'
                  : 'glass-panel text-[#44315F] dark:text-[#DCD2FF] hover:border-[#B8DFFF]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {savedSuccessTitle && (
        <div className="p-3.5 rounded-2xl bg-[#FFF0A8]/35 dark:bg-[#FFF0A8]/15 border border-[#FFF0A8] dark:border-[#FFF0A8]/45 text-xs font-semibold text-[#44315F] dark:text-[#FFF0A8] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#44315F] dark:text-[#FFF0A8] shrink-0" />
          <span>Saved &quot;{savedSuccessTitle}&quot; to your personal Idea Vault!</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/35 text-xs font-semibold text-rose-700 dark:text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* TAB 1: Generate Project Ideas */}
      {mode === 'generate' && (
        <div className="space-y-6">
          <div className="glass-panel-elevated rounded-3xl p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-rounded uppercase tracking-wider text-[#6A528C] dark:text-[#DCD2FF]/80">
                  1. Pick a Domain
                </label>
                <select
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs font-semibold text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                >
                  {DOMAINS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-rounded uppercase tracking-wider text-[#6A528C] dark:text-[#DCD2FF]/80">
                  2. Current Comfort Level
                </label>
                <select
                  value={skillLevel}
                  onChange={(e) => setSkillLevel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs font-semibold text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                >
                  {SKILL_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-rounded uppercase tracking-wider text-[#6A528C] dark:text-[#DCD2FF]/80">
                  3. Optional Focus / Interest
                </label>
                <input
                  type="text"
                  value={problemFocus}
                  onChange={(e) => setProblemFocus(e.target.value)}
                  placeholder="e.g. hostel food waste, group projects, rural health..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs text-[#44315F] dark:text-[#FCFAFF] placeholder:text-[#6A528C]/60 dark:placeholder:text-[#DCD2FF]/50 focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
                Buddy scopes ideas specifically so beginners can demo them within 24 hours.
              </p>
              <button
                type="button"
                onClick={() => void handleGenerateIdeas()}
                disabled={loading}
                className="px-6 py-3 rounded-2xl y2k-holographic-btn text-[#44315F] font-extrabold text-xs hover:brightness-105 disabled:opacity-60 cursor-pointer flex items-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{loading ? 'Brainstorming with Gemini...' : 'Generate 3 MVP Ideas'}</span>
              </button>
            </div>
          </div>

          {generatedIdeas.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {generatedIdeas.map((idea, idx) => (
                <motion.div
                  key={`${idea.title}-${idx}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  whileHover={{ y: -4 }}
                  className="glass-panel creative-card-border rounded-3xl p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[#44315F] dark:text-[#FFF0A8] font-bold">CONCEPT 0{idx + 1}</span>
                      <span className="text-[#6A528C] dark:text-[#DCD2FF]/75">{idea.difficulty}</span>
                    </div>

                    <h3 className="text-lg font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
                      {idea.title}
                    </h3>

                    <div className="space-y-2.5 text-xs text-[#44315F]/90 dark:text-[#FCFAFF]/90 leading-relaxed">
                      <div>
                        <span className="font-bold text-[#44315F] dark:text-[#FCFAFF]">Problem: </span>
                        {idea.problemStatement}
                      </div>
                      <div>
                        <span className="font-bold text-[#44315F] dark:text-[#FCFAFF]">Solution: </span>
                        {idea.solution}
                      </div>
                      <div className="p-3 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E]/85 border border-[#DCD2FF] dark:border-[#DCD2FF]/20 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#44315F] dark:text-[#B8DFFF]">
                          <Target className="w-3.5 h-3.5" />
                          <span>Audience: {idea.targetAudience}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#44315F] dark:text-[#FFF0A8]">
                          <Globe className="w-3.5 h-3.5" />
                          <span>Impact: {idea.realWorldImpact}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6A528C] dark:text-[#F6C5E8]">
                          <Cpu className="w-3.5 h-3.5" />
                          <span>AI/ML: {idea.aiApplications}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#6A528C] dark:text-[#DCD2FF]/80">
                        <Layers className="w-3.5 h-3.5 text-[#44315F] dark:text-[#B8DFFF] shrink-0" />
                        <span>{idea.recommendedStack}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                    <button
                      type="button"
                      onClick={() =>
                        void handleSaveIdea(
                          idea.title,
                          `Problem: ${idea.problemStatement}\n\nSolution: ${idea.solution}\n\nTarget Audience: ${idea.targetAudience}\nReal-World Impact: ${idea.realWorldImpact}\nAI/ML Role: ${idea.aiApplications}`,
                          idea.recommendedStack
                        )
                      }
                      className="flex-1 py-2 px-3 rounded-xl y2k-chrome-surface text-[#44315F] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>Save Idea</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        sendToPitchBuilder({
                          title: idea.title,
                          problem: idea.problemStatement,
                          solution: idea.solution,
                          stack: idea.recommendedStack,
                          impact: idea.realWorldImpact,
                        })
                      }
                      className="py-2 px-3 rounded-xl bg-[#DCD2FF]/45 dark:bg-[#44315F] hover:bg-[#DCD2FF]/70 text-xs font-semibold text-[#44315F] dark:text-[#FCFAFF] flex items-center gap-1 cursor-pointer"
                    >
                      <Presentation className="w-3.5 h-3.5 text-[#44315F] dark:text-[#B8DFFF]" />
                      <span>Pitch</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Refine Existing Idea */}
      {mode === 'refine' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 glass-panel-elevated rounded-3xl p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
              Refine Your Rough Concept
            </h2>
            <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
              Even a half-baked 1-sentence idea works. Buddy will clarify the target audience, narrow a realistic 3-feature MVP, and show where AI adds value.
            </p>
            <textarea
              rows={6}
              value={existingIdeaInput}
              onChange={(e) => setExistingIdeaInput(e.target.value)}
              placeholder="Example: I want to build an app that helps students share leftover hostel textbooks and study notes before exams..."
              className="w-full p-4 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs text-[#44315F] dark:text-[#FCFAFF] placeholder:text-[#6A528C]/60 dark:placeholder:text-[#DCD2FF]/50 focus:outline-none focus:border-[#B8DFFF] leading-relaxed"
            />
            <button
              type="button"
              onClick={() => void handleRefineIdea()}
              disabled={loading}
              className="w-full py-3 rounded-2xl y2k-holographic-btn text-[#44315F] font-extrabold text-xs hover:brightness-105 disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
              <span>{loading ? 'Structuring MVP...' : 'Refine Into Hackathon Blueprint'}</span>
            </button>
          </div>

          <div className="lg:col-span-7 glass-panel rounded-3xl p-6">
            {refinedIdea ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-rounded uppercase tracking-widest text-[#6A528C] dark:text-[#FFF0A8]">
                      Refined MVP Blueprint
                    </span>
                    <h3 className="text-xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] mt-0.5">
                      {refinedIdea.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void handleSaveIdea(
                        refinedIdea.title,
                        `Problem: ${refinedIdea.problemStatement}\nAudience: ${refinedIdea.targetAudience}\nMVP: ${refinedIdea.mvpScope.join('; ')}\nImpact: ${refinedIdea.realWorldImpact}\nAI Role: ${refinedIdea.aiApplications}`,
                        refinedIdea.recommendedStack
                      )
                    }
                    className="px-4 py-2 rounded-xl y2k-chrome-surface text-[#44315F] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Save Idea</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-4 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E]/80 border border-[#DCD2FF] dark:border-[#DCD2FF]/20 space-y-1">
                    <div className="font-rounded text-[10px] uppercase text-[#6A528C] dark:text-[#B8DFFF] font-bold">
                      Problem Statement
                    </div>
                    <p className="text-[#44315F] dark:text-[#FCFAFF]/90 leading-relaxed">
                      {refinedIdea.problemStatement}
                    </p>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E]/80 border border-[#DCD2FF] dark:border-[#DCD2FF]/20 space-y-1">
                    <div className="font-rounded text-[10px] uppercase text-[#6A528C] dark:text-[#FFF0A8] font-bold">
                      Target Audience
                    </div>
                    <p className="text-[#44315F] dark:text-[#FCFAFF]/90 leading-relaxed">
                      {refinedIdea.targetAudience}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E]/80 border border-[#DCD2FF] dark:border-[#DCD2FF]/20 space-y-2">
                  <div className="font-rounded text-[10px] uppercase text-[#6A528C] dark:text-[#F6C5E8] font-bold">
                    Scoped 24-Hour MVP Features
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#44315F] dark:text-[#FCFAFF]/90">
                    {refinedIdea.mvpScope?.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#44315F] dark:text-[#B8DFFF] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E]/80 border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                    <span className="font-bold text-[#44315F] dark:text-[#FCFAFF]">Real-World Impact: </span>
                    <span className="text-[#6A528C] dark:text-[#DCD2FF]/90">{refinedIdea.realWorldImpact}</span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E]/80 border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                    <span className="font-bold text-[#44315F] dark:text-[#FCFAFF]">AI/ML Application: </span>
                    <span className="text-[#6A528C] dark:text-[#DCD2FF]/90">{refinedIdea.aiApplications}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                  <div className="text-xs font-mono text-[#44315F] dark:text-[#FFF0A8]">
                    Stack: {refinedIdea.recommendedStack}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      sendToPitchBuilder({
                        title: refinedIdea.title,
                        problem: refinedIdea.problemStatement,
                        solution: refinedIdea.mvpScope.join('. '),
                        stack: refinedIdea.recommendedStack,
                        impact: refinedIdea.realWorldImpact,
                      })
                    }
                    className="px-4 py-2 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Send to Pitch Builder</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center p-6 space-y-3">
                <BuddyMascot size="md" mood="friendly" />
                <h3 className="text-base font-bold text-[#44315F] dark:text-[#FCFAFF]">
                  Paste your idea on the left
                </h3>
                <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80 max-w-md">
                  Buddy will organize it into a judge-ready Problem Statement, Target Audience, 3-item MVP list, Real-World Impact, and Tech Stack.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Curated Problem Explorer & Saved Vault */}
      {mode === 'problems' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-base font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
              Real-World Problem Statements Bank
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {PROBLEM_BANK.map((item) => (
                <div key={item.id} className="glass-panel creative-card-border rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-rounded uppercase tracking-wider text-[#44315F] dark:text-[#FFF0A8] font-bold">
                      {item.domain}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setExistingIdeaInput(`${item.title}: ${item.problem}`);
                        setMode('refine');
                      }}
                      className="text-xs font-bold text-[#44315F] dark:text-[#B8DFFF] hover:underline cursor-pointer"
                    >
                      Refine This Problem →
                    </button>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#44315F]/85 dark:text-[#FCFAFF]/85 leading-relaxed">
                    {item.problem}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px]">
                    <div className="p-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E]/75 border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                      <span className="font-bold text-[#44315F] dark:text-[#FCFAFF] block">Audience</span>
                      <span className="text-[#6A528C] dark:text-[#DCD2FF]/80">{item.audience}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E]/75 border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                      <span className="font-bold text-[#44315F] dark:text-[#FCFAFF] block">Impact</span>
                      <span className="text-[#6A528C] dark:text-[#DCD2FF]/80">{item.impact}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E]/75 border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                      <span className="font-bold text-[#44315F] dark:text-[#FCFAFF] block">AI Angle</span>
                      <span className="text-[#6A528C] dark:text-[#DCD2FF]/80">{item.aiAngle}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-base font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
              Your Saved Ideas ({savedIdeas.length})
            </h2>
            {savedIdeas.length === 0 ? (
              <div className="glass-panel rounded-2xl p-6 text-center space-y-2 text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
                <p>You haven&apos;t saved any ideas yet.</p>
                <button
                  type="button"
                  onClick={() => setMode('generate')}
                  className="text-[#44315F] dark:text-[#FFF0A8] font-bold hover:underline cursor-pointer"
                >
                  Generate 3 AI MVP Ideas →
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {savedIdeas.map((idea) => (
                  <div key={idea.id} className="glass-panel creative-card-border rounded-2xl p-5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#44315F] dark:text-[#FCFAFF]">
                        {idea.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => void handleDeleteSaved(idea.id)}
                        title="Delete idea"
                        className="p-1.5 rounded-lg text-[#6A528C] dark:text-[#DCD2FF] hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {idea.techStack && (
                      <div className="text-[11px] font-mono text-[#44315F] dark:text-[#B8DFFF]">
                        {idea.techStack}
                      </div>
                    )}
                    <p className="text-xs text-[#44315F]/85 dark:text-[#FCFAFF]/85 whitespace-pre-line leading-relaxed line-clamp-5">
                      {idea.description}
                    </p>
                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenAiBuddyWithContext(
                            `Help me plan the architecture and first 24-hour steps for my saved idea "${idea.title}": ${idea.description}`
                          )
                        }
                        className="text-[11px] font-bold text-[#44315F] dark:text-[#FFF0A8] hover:underline cursor-pointer"
                      >
                        Ask Buddy Next Steps
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          sendToPitchBuilder({
                            title: idea.title,
                            problem: idea.description,
                            solution: idea.description,
                            stack: idea.techStack || 'React + Node.js + Gemini API',
                            impact: 'Helps beginners solve this everyday workflow quickly.',
                          })
                        }
                        className="text-[11px] font-bold text-[#6A528C] dark:text-[#B8DFFF] hover:underline cursor-pointer"
                      >
                        Open in Pitch Builder
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
