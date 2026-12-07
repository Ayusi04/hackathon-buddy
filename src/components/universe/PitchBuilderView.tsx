import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Presentation,
  Sparkles,
  Award,
  Download,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Eye,
  Edit3,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authFetch } from '../../utils/authFetch';
import { MarkdownMessage } from '../ai-buddy/MarkdownMessage';

interface PitchBuilderViewProps {
  onOpenAiBuddyWithContext: (context: string) => void;
}

interface PitchSections {
  projectName: string;
  targetAudience: string;
  problemStatement: string;
  proposedSolution: string;
  innovation: string;
  techStack: string;
  architecture: string;
  feasibility: string;
  impact: string;
  futureScope: string;
}

const DEFAULT_PITCH: PitchSections = {
  projectName: 'Campus Study Match',
  targetAudience: 'First-year engineering & college students',
  problemStatement:
    'Beginners struggle to find reliable peer study groups and end up learning confusing technical concepts alone.',
  proposedSolution:
    'A smart web companion that matches students by current course topic, runs 25-minute guided study sprints, and offers AI explanations.',
  innovation:
    'Combines micro-goal sprint matching with beginner-level Gemini tutoring instead of noisy chat rooms.',
  techStack: 'React, Tailwind CSS, Node.js / Express, Firebase Firestore, Gemini API',
  architecture:
    'React UI -> Express Verified REST API -> Firestore User Profiles & Gemini 2.5 Flash Mentor.',
  feasibility:
    'Scoped to 2 core screens and real Firebase persistence so the entire flow runs smoothly within a 24-hour hackathon.',
  impact:
    'Reduces drop-out frustration for first-year students and makes collaborative coding approachable.',
  futureScope:
    'College LMS calendar sync, voice study rooms, and regional multi-language explanations.',
};

const SLIDE_FIELDS: Array<{
  key: keyof Omit<PitchSections, 'projectName' | 'targetAudience'>;
  num: string;
  title: string;
  hint: string;
}> = [
  { key: 'problemStatement', num: '01', title: 'Problem Statement', hint: 'Who suffers from this pain point and why does it matter today?' },
  { key: 'proposedSolution', num: '02', title: 'Proposed Solution', hint: 'What does your MVP actually do in 2 clear sentences?' },
  { key: 'innovation', num: '03', title: 'Innovation', hint: 'What makes your approach simpler, smarter, or fresher than existing apps?' },
  { key: 'techStack', num: '04', title: 'Technology Stack', hint: 'List your Frontend, Backend, Database, and AI/API tools.' },
  { key: 'architecture', num: '05', title: 'Architecture', hint: 'Describe how data flows from User UI -> Server -> Database -> AI.' },
  { key: 'feasibility', num: '06', title: 'Feasibility', hint: 'Why is this realistically buildable and demo-ready in 24–36 hours?' },
  { key: 'impact', num: '07', title: 'Impact', hint: 'How many people benefit and what measurable difference does it create?' },
  { key: 'futureScope', num: '08', title: 'Future Scope', hint: 'What are 2 smart upgrades you would build next month?' },
];

export function PitchBuilderView({ onOpenAiBuddyWithContext }: PitchBuilderViewProps) {
  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid || 'guest';

  const [pitch, setPitch] = useState<PitchSections>(() => {
    try {
      const prefillRaw = localStorage.getItem('hb_pitch_draft_prefill');
      if (prefillRaw) {
        localStorage.removeItem('hb_pitch_draft_prefill');
        const prefill = JSON.parse(prefillRaw);
        return {
          ...DEFAULT_PITCH,
          projectName: prefill.title || DEFAULT_PITCH.projectName,
          problemStatement: prefill.problem || DEFAULT_PITCH.problemStatement,
          proposedSolution: prefill.solution || DEFAULT_PITCH.proposedSolution,
          techStack: prefill.stack || DEFAULT_PITCH.techStack,
          impact: prefill.impact || DEFAULT_PITCH.impact,
        };
      }
      const saved = localStorage.getItem(`hb_pitch_deck_${uid}`);
      return saved ? { ...DEFAULT_PITCH, ...JSON.parse(saved) } : DEFAULT_PITCH;
    } catch {
      return DEFAULT_PITCH;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(`hb_pitch_deck_${uid}`, JSON.stringify(pitch));
    } catch {
      // ignore
    }
  }, [pitch, uid]);

  const [previewMode, setPreviewMode] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  const [polishing, setPolishing] = useState(false);
  const [polishedScript, setPolishedScript] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<{ score: number; questions: string[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handlePolishPitch = async () => {
    setPolishing(true);
    setError(null);
    try {
      const res = await authFetch('/api/gemini/generate-pitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: `${pitch.projectName}: ${pitch.problemStatement} Solution: ${pitch.proposedSolution}`,
          targetAudience: pitch.targetAudience,
          techStack: pitch.techStack.split(',').map((s) => s.trim()),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not polish pitch.');
      setPolishedScript(data.pitch || '');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to generate AI pitch script.');
    } finally {
      setPolishing(false);
    }
  };

  const handleEvaluateReadiness = async () => {
    setEvaluating(true);
    setError(null);
    try {
      const res = await authFetch('/api/ai/project-evaluator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: pitch.projectName,
          description: `${pitch.problemStatement} ${pitch.proposedSolution} Innovation: ${pitch.innovation}. Impact: ${pitch.impact}`,
          techStack: pitch.techStack,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Evaluation failed.');
      setEvalResult({
        score: Number(data.overallScore || 85),
        questions: Array.isArray(data.judgeQuestions) ? data.judgeQuestions : [],
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not run Judge Evaluator.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleExportMarkdown = () => {
    const md = [
      `# ${pitch.projectName} — Hackathon Pitch Deck`,
      `**Target Audience:** ${pitch.targetAudience}`,
      '',
      ...SLIDE_FIELDS.map((f) => `## ${f.num}. ${f.title}\n${pitch[f.key]}\n`),
      polishedScript ? `---\n## AI Demo Script\n${polishedScript}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pitch.projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-pitch.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeSlide = SLIDE_FIELDS[slideIdx];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* Header */}
      <div className="glass-panel-elevated rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-rounded font-bold uppercase tracking-widest text-[#44315F] dark:text-[#FFF0A8]">
            <Presentation className="w-3.5 h-3.5 text-[#44315F] dark:text-[#B8DFFF]" />
            <span>Mission 09 · Hackathon Pitch Builder</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-rounded text-[#44315F] dark:text-[#FCFAFF] tracking-tight">
            8-Slide Winning Presentation Studio
          </h1>
          <p className="text-sm text-[#6A528C] dark:text-[#DCD2FF]/85 max-w-2xl">
            Structure every judge rubric section, preview your presentation deck interactively, polish your 60-second demo script, and anticipate tough judge questions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setPreviewMode((p) => !p)}
            className="px-4 py-2.5 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            {previewMode ? <Edit3 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{previewMode ? 'Edit Sections' : 'Preview Slides'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportMarkdown}
            className="px-4 py-2.5 rounded-xl y2k-chrome-surface text-xs font-bold text-[#44315F] flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#44315F]" />
            <span>Export Deck</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/35 text-xs text-rose-700 dark:text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Presentation Slide Preview Mode */}
      {previewMode ? (
        <div className="glass-panel-elevated rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center justify-between text-xs font-mono text-[#6A528C] dark:text-[#DCD2FF]/80">
            <span>{pitch.projectName}</span>
            <span>
              Slide {slideIdx + 1} / {SLIDE_FIELDS.length}
            </span>
          </div>

          <motion.div
            key={activeSlide.key}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-3xl bg-[#291B3E] border-2 border-[#B8DFFF]/40 p-8 sm:p-12 min-h-[280px] flex flex-col justify-between gap-6 text-[#FCFAFF] shadow-xl"
          >
            <div className="space-y-2">
              <div className="text-xs font-rounded font-bold uppercase tracking-widest text-[#FFF0A8]">
                SLIDE {activeSlide.num} · {pitch.targetAudience}
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold font-rounded tracking-tight text-[#FCFAFF]">
                {activeSlide.title}
              </h2>
            </div>

            <p className="text-base sm:text-xl text-[#FCFAFF]/90 leading-relaxed max-w-3xl">
              {pitch[activeSlide.key]}
            </p>

            <div className="flex items-center justify-between pt-4 border-t border-[#DCD2FF]/20">
              <div className="flex gap-1.5">
                {SLIDE_FIELDS.map((s, idx) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === slideIdx ? 'w-8 bg-[#B8DFFF]' : 'w-2 bg-[#DCD2FF]/35'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                  disabled={slideIdx === 0}
                  className="p-2 rounded-xl bg-[#44315F] hover:bg-[#533D73] text-[#FCFAFF] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => Math.min(SLIDE_FIELDS.length - 1, i + 1))}
                  disabled={slideIdx === SLIDE_FIELDS.length - 1}
                  className="p-2 rounded-xl y2k-holographic-btn text-[#44315F] font-bold disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      ) : (
        /* Editor Grid */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="glass-panel-elevated rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-rounded font-bold uppercase tracking-wider text-[#6A528C] dark:text-[#DCD2FF]/80">
                  Project Name
                </label>
                <input
                  type="text"
                  value={pitch.projectName}
                  onChange={(e) => setPitch({ ...pitch, projectName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/20 text-xs font-bold text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-rounded font-bold uppercase tracking-wider text-[#6A528C] dark:text-[#DCD2FF]/80">
                  Target Audience
                </label>
                <input
                  type="text"
                  value={pitch.targetAudience}
                  onChange={(e) => setPitch({ ...pitch, targetAudience: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/20 text-xs font-semibold text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SLIDE_FIELDS.map((field) => (
                <div key={field.key} className="glass-panel creative-card-border rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold font-rounded text-[#44315F] dark:text-[#FCFAFF]">
                      <span className="font-mono text-[#6A528C] dark:text-[#B8DFFF] mr-1.5">{field.num}</span>
                      {field.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF]/80">{field.hint}</p>
                  <textarea
                    rows={3}
                    value={pitch[field.key]}
                    onChange={(e) => setPitch({ ...pitch, [field.key]: e.target.value })}
                    className="w-full p-3 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/20 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF] leading-relaxed"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Right AI Pitch Coach & Judge Evaluator */}
          <div className="lg:col-span-4 space-y-5 sticky top-24">
            <div className="glass-panel-elevated rounded-3xl p-6 space-y-4">
              <h2 className="text-base font-extrabold font-rounded text-[#44315F] dark:text-[#FCFAFF]">
                AI Pitch Coach &amp; Judge Prep
              </h2>
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
                Let Gemini write your crisp 60-second spoken demo script and simulate likely judge Q&amp;A questions.
              </p>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => void handlePolishPitch()}
                  disabled={polishing}
                  className="w-full py-2.5 px-4 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {polishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>{polishing ? 'Polishing Script...' : 'Generate 60s Pitch Script'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleEvaluateReadiness()}
                  disabled={evaluating}
                  className="w-full py-2.5 px-4 rounded-xl y2k-chrome-surface text-xs font-bold text-[#44315F] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {evaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Award className="w-4 h-4 text-[#44315F]" />}
                  <span>{evaluating ? 'Scoring Deck...' : 'Score & Predict Judge Q&A'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onOpenAiBuddyWithContext(
                      `Rehearse Q&A with me for my hackathon project "${pitch.projectName}". Problem: ${pitch.problemStatement}. Solution: ${pitch.proposedSolution}`
                    )
                  }
                  className="w-full py-2 text-xs font-bold text-[#44315F] dark:text-[#B8DFFF] hover:underline cursor-pointer"
                >
                  Rehearse Live With Buddy →
                </button>
              </div>
            </div>

            {evalResult && (
              <div className="glass-panel rounded-3xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#44315F] dark:text-[#FCFAFF]">
                    Judge Readiness Score
                  </span>
                  <span className="text-lg font-extrabold font-mono text-[#44315F] dark:text-[#FFF0A8]">
                    {evalResult.score}/100
                  </span>
                </div>
                <div className="space-y-1.5">
                  <div className="text-[11px] font-rounded font-bold uppercase text-[#6A528C] dark:text-[#DCD2FF]/80">
                    Likely Judge Questions
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#44315F] dark:text-[#FCFAFF]/90">
                    {evalResult.questions.map((q) => (
                      <li key={q} className="p-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E]/70 border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                        {q}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {polishedScript && (
              <div className="glass-panel rounded-3xl p-5 space-y-2 max-h-96 overflow-y-auto">
                <div className="text-xs font-rounded uppercase text-[#44315F] dark:text-[#FFF0A8] font-bold">
                  AI Pitch Script &amp; Tips
                </div>
                <MarkdownMessage content={polishedScript} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
