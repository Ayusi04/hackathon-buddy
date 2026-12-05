import { useState, useEffect, useMemo } from 'react';
import {
  Rocket,
  Trophy,
  Code2,
  Sparkles,
  Terminal,
  Globe,
  Cpu,
  ArrowRight,
  Users,
  ChevronRight,
  Heart,
  Layout,
  Smartphone,
  Palette,
  BookOpen,
  Calendar,
  CheckCircle2,
  Award,
  Flame,
  Play,
  FolderGit2,
  Lightbulb,
  Wrench,
} from 'lucide-react';
import { HACKATHONS } from '../data/hackathons';
import { DEV_TOOLS } from '../data/devTools';
import { SHOWCASE_PROJECTS } from '../data/showcaseProjects';
import { formatDateString } from '../utils/dateUtils';
import { useAuth } from '../context/AuthContext';
import {
  loadUserConversations,
  loadUserProjectIdeas,
  loadUserRoadmaps,
  loadUserSandboxProjects,
  loadWorkspaceState,
  ProjectIdeaRecord,
  WorkspaceState,
} from '../services/userDataService';
import {
  getAutoCompletedStageIds,
  getDailyChallengeForToday,
  HACKATHON_STAGES,
  loadManualStageIds,
} from '../data/hackathonJourney';
import {
  GlowingOrb,
  StaggerContainer,
  StaggerItem,
  TiltCard,
} from './ui/MotionPrimitives';

interface HeroSectionProps {
  onStartLearning: () => void;
  onExploreHackathons: () => void;
  onOpenPath: (pathId: string) => void;
  onOpenAiBuddy: () => void;
  onOpenStudyPlan: () => void;
  onNavigateTab: (tabId: string) => void;
}

interface SavedRoadmapSummary {
  id: string;
  subject: string;
  level: string;
  status: string;
  totalWeeks?: number;
}

interface SavedSandboxSummary {
  id: string;
  name: string;
  projectType: string;
  updatedAt?: number;
}

export function HeroSection({
  onStartLearning,
  onExploreHackathons,
  onOpenPath,
  onOpenAiBuddy,
  onOpenStudyPlan,
  onNavigateTab,
}: HeroSectionProps) {
  const { profile, firebaseUser } = useAuth();
  const uid = firebaseUser?.uid;

  const [workspace, setWorkspace] = useState<WorkspaceState | null>(null);
  const [roadmaps, setRoadmaps] = useState<SavedRoadmapSummary[]>([]);
  const [sandboxProjects, setSandboxProjects] = useState<SavedSandboxSummary[]>([]);
  const [projectIdeas, setProjectIdeas] = useState<ProjectIdeaRecord[]>([]);
  const [conversationsCount, setConversationsCount] = useState(0);
  const [manualStageIds, setManualStageIds] = useState<string[]>([]);
  const [dailyDone, setDailyDone] = useState(false);
  const [showChallengeHint, setShowChallengeHint] = useState(false);

  const dailyChallenge = useMemo(() => getDailyChallengeForToday(), []);
  const todayKey = useMemo(() => new Date().toISOString().slice(0, 10), []);

  useEffect(() => {
    if (!uid) return;
    let active = true;

    setManualStageIds(loadManualStageIds(uid));
    try {
      const doneKey = localStorage.getItem(`hb_daily_challenge_${uid}_${todayKey}`);
      setDailyDone(doneKey === 'done');
    } catch {
      setDailyDone(false);
    }

    (async () => {
      try {
        const [ws, rm, sb, ideas, convs] = await Promise.all([
          loadWorkspaceState(uid),
          loadUserRoadmaps<SavedRoadmapSummary>(uid),
          loadUserSandboxProjects<SavedSandboxSummary>(uid),
          loadUserProjectIdeas(uid),
          loadUserConversations<{ id: string }>(uid),
        ]);
        if (!active) return;
        setWorkspace(ws);
        setRoadmaps(rm);
        setSandboxProjects(sb);
        setProjectIdeas(ideas);
        setConversationsCount(convs.length);
      } catch (err) {
        console.error('Failed to hydrate dashboard metrics:', err);
      }
    })();

    return () => {
      active = false;
    };
  }, [uid, todayKey]);

  const toggleDailyChallenge = () => {
    if (!uid) return;
    const next = !dailyDone;
    setDailyDone(next);
    try {
      localStorage.setItem(`hb_daily_challenge_${uid}_${todayKey}`, next ? 'done' : 'pending');
    } catch {
      // ignore
    }
  };

  const completedStagesSet = useMemo(() => {
    const auto = getAutoCompletedStageIds({
      completedLessonsCount: workspace?.completedLessons.length || 0,
      watchedVideosCount: workspace?.watchedVideos.length || 0,
      roadmapsCount: roadmaps.length,
      sandboxCount: sandboxProjects.length,
      projectIdeasCount: projectIdeas.length,
      conversationsCount,
      savedEventsCount: workspace?.savedEventIds.length || 0,
    });
    return new Set([...auto, ...manualStageIds]);
  }, [workspace, roadmaps.length, sandboxProjects.length, projectIdeas.length, conversationsCount, manualStageIds]);

  const stageProgressPercent = Math.round(
    (completedStagesSet.size / HACKATHON_STAGES.length) * 100
  );

  const nextRecommendedStage =
    HACKATHON_STAGES.find((st) => !completedStagesSet.has(st.id)) || HACKATHON_STAGES[0];

  // Dynamic Continue Card target from real workspace
  const continueTarget = useMemo(() => {
    if (sandboxProjects.length > 0) {
      const latest = sandboxProjects[0];
      return {
        eyebrow: 'ACTIVE SANDBOX PROJECT',
        title: latest.name,
        subtitle: `Continue editing your ${latest.projectType.toUpperCase()} workspace with live preview & AI debugger.`,
        cta: 'Open Project Workspace',
        onClick: () => onNavigateTab('playground'),
      };
    }
    if (roadmaps.length > 0) {
      const activePlan = roadmaps.find((r) => r.status === 'active') || roadmaps[0];
      return {
        eyebrow: 'ACTIVE STUDY ROADMAP',
        title: activePlan.subject,
        subtitle: `${activePlan.level} · Pick up your weekly milestones and exercises.`,
        cta: 'Resume Study Plan',
        onClick: onOpenStudyPlan,
      };
    }
    if (projectIdeas.length > 0) {
      const idea = projectIdeas[0];
      return {
        eyebrow: 'SAVED PROJECT IDEA',
        title: idea.title,
        subtitle: idea.techStack
          ? `Stack: ${idea.techStack} · Turn this idea into a live code prototype.`
          : 'Turn your saved hackathon idea into a live code prototype.',
        cta: 'Build in Workspace',
        onClick: () => onNavigateTab('playground'),
      };
    }
    return {
      eyebrow: 'NEXT MISSION STAGE',
      title: `Stage ${nextRecommendedStage.order}: ${nextRecommendedStage.title}`,
      subtitle: nextRecommendedStage.beginnerSummary,
      cta: 'Open Learning Roadmap',
      onClick: onStartLearning,
    };
  }, [sandboxProjects, roadmaps, projectIdeas, nextRecommendedStage, onNavigateTab, onOpenStudyPlan, onStartLearning]);

  const milestones = useMemo(
    () => [
      {
        id: 'm-lesson',
        title: 'First Lesson',
        detail: `${workspace?.completedLessons.length || 0} completed`,
        unlocked: (workspace?.completedLessons.length || 0) >= 1,
        icon: BookOpen,
      },
      {
        id: 'm-sandbox',
        title: 'Code Builder',
        detail: `${sandboxProjects.length} sandbox project${sandboxProjects.length === 1 ? '' : 's'}`,
        unlocked: sandboxProjects.length >= 1,
        icon: Code2,
      },
      {
        id: 'm-idea',
        title: 'Idea Architect',
        detail: `${projectIdeas.length} saved idea${projectIdeas.length === 1 ? '' : 's'}`,
        unlocked: projectIdeas.length >= 1,
        icon: Lightbulb,
      },
      {
        id: 'm-ai',
        title: 'AI Collaborator',
        detail: `${conversationsCount} AI chat${conversationsCount === 1 ? '' : 's'}`,
        unlocked: conversationsCount >= 1,
        icon: Sparkles,
      },
    ],
    [workspace, sandboxProjects.length, projectIdeas.length, conversationsCount]
  );

  const featuredHackathon = HACKATHONS[0];
  const heroToolsGrid = DEV_TOOLS.slice(0, 6);

  const heroCategoryGrid = [
    { id: 'web-dev', title: 'Web Dev', icon: Globe, color: 'text-cyan-400 bg-cyan-500/10' },
    { id: 'python-dev', title: 'Python', icon: Code2, color: 'text-amber-400 bg-amber-500/10' },
    { id: 'ai-ml', title: 'AI & ML', icon: Cpu, color: 'text-purple-400 bg-purple-500/10' },
    { id: 'app-dev', title: 'Apps', icon: Smartphone, color: 'text-emerald-400 bg-emerald-500/10' },
    { id: 'game-dev', title: 'Games', icon: Layout, color: 'text-pink-400 bg-pink-500/10' },
    { id: 'ui-ux', title: 'UI / UX', icon: Palette, color: 'text-blue-400 bg-blue-500/10' },
  ];

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (stageProgressPercent / 100) * circumference;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* 1. Personalized Mission Control Header */}
      <section className="glass-panel-elevated rounded-3xl p-5 sm:p-7 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-16 w-80 h-80 rounded-full bg-gradient-to-br from-cyan-500/15 via-purple-600/20 to-transparent blur-3xl pointer-events-none"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.fullName}
                className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-white/20 shadow-lg"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-400 via-purple-600 to-pink-500 text-white font-extrabold text-lg flex items-center justify-center shrink-0 shadow-lg shadow-purple-500/25">
                {(profile?.fullName || firebaseUser?.displayName || 'HB').slice(0, 2).toUpperCase()}
              </div>
            )}

            <div className="min-w-0 space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                Mission Control · {profile?.academicYear || 'Student Developer'}
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
                Welcome back, {profile?.fullName || firebaseUser?.displayName || 'Developer'}
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                {profile?.college || 'Set your college'} · {profile?.course || 'Computer Science'}
                {(profile?.skills?.length || 0) > 0 && ` · ${profile!.skills.slice(0, 3).join(', ')}`}
              </p>
            </div>
          </div>

          {/* Real Progress Ring & Quick Controls */}
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-slate-100/90 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/10">
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  className="text-slate-200 dark:text-white/10"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="url(#missionProgressGrad)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
                <defs>
                  <linearGradient id="missionProgressGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#22d3ee" />
                    <stop offset="100%" stopColor="#a855f7" />
                  </linearGradient>
                </defs>
              </svg>
              <div>
                <div className="text-lg font-extrabold font-mono text-slate-900 dark:text-white">
                  {stageProgressPercent}%
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {completedStagesSet.size}/{HACKATHON_STAGES.length} Stages Done
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('playground')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-purple-600 to-pink-500 text-white text-xs font-bold shadow-lg shadow-purple-500/20 hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap flex items-center gap-2"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Open Workspace</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Continue Where You Left Off + Daily Micro-Challenge */}
      <StaggerContainer className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <StaggerItem className="lg:col-span-7">
          <TiltCard maxTilt={4} className="h-full">
            <div className="h-full glass-panel rounded-3xl p-6 flex flex-col justify-between gap-5 relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-br from-purple-600/10 via-transparent to-cyan-500/10 pointer-events-none"
              />
              <div className="relative space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-600 dark:text-cyan-400 font-semibold">
                    {continueTarget.eyebrow}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Continue where you left off
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {continueTarget.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  {continueTarget.subtitle}
                </p>
              </div>

              <div className="relative flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={continueTarget.onClick}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs hover:opacity-90 transition-opacity cursor-pointer flex items-center gap-2 whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{continueTarget.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onOpenStudyPlan}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 hover:border-purple-400/50 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
                >
                  Generate AI Study Plan
                </button>
              </div>
            </div>
          </TiltCard>
        </StaggerItem>

        <StaggerItem className="lg:col-span-5">
          <div className="h-full glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                  <Flame className="w-4 h-4 text-orange-400" />
                  <span>Daily Builder Challenge</span>
                </div>
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  {dailyChallenge.track} · {dailyChallenge.duration}
                </span>
              </div>

              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {dailyChallenge.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {dailyChallenge.prompt}
              </p>

              {showChallengeHint && (
                <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-400/25 text-[11px] text-cyan-800 dark:text-cyan-200">
                  Hint: {dailyChallenge.hint}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateTab(dailyChallenge.actionTab)}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white text-xs font-bold hover:opacity-95 cursor-pointer whitespace-nowrap"
                >
                  Try Now
                </button>
                <button
                  type="button"
                  onClick={() => setShowChallengeHint((h) => !h)}
                  className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-white/10 cursor-pointer whitespace-nowrap"
                >
                  {showChallengeHint ? 'Hide Hint' : 'Hint'}
                </button>
              </div>

              <button
                type="button"
                onClick={toggleDailyChallenge}
                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                  dailyDone
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30'
                    : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 border border-transparent hover:border-slate-300 dark:hover:border-white/15'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{dailyDone ? 'Completed' : 'Mark Done'}</span>
              </button>
            </div>
          </div>
        </StaggerItem>
      </StaggerContainer>

      {/* 3. 9-Stage Hackathon Learning Roadmap Summary */}
      <section className="glass-panel rounded-3xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-purple-600 dark:text-purple-400">
              9-Stage Hackathon Blueprint
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Learning Roadmap Summary
            </h2>
          </div>
          <button
            type="button"
            onClick={onStartLearning}
            className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            <span>Open Interactive Roadmap</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5">
          {HACKATHON_STAGES.map((stage) => {
            const done = completedStagesSet.has(stage.id);
            const isNext = nextRecommendedStage.id === stage.id && !done;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={onStartLearning}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                  done
                    ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                    : isNext
                    ? 'bg-purple-500/10 border-cyan-400/50 text-slate-900 dark:text-white ring-1 ring-cyan-400/30'
                    : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:border-purple-400/40'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold">
                    0{stage.order}
                  </span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <div className="text-xs font-bold truncate">{stage.shortTitle}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Active Projects, Achievements & AI Buddy Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Projects & Ideas */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
                <FolderGit2 className="w-4 h-4 text-cyan-500" />
                <span>Active Projects &amp; Ideas</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('playground')}
                className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
              >
                Workspace
              </button>
            </div>

            {sandboxProjects.length === 0 && projectIdeas.length === 0 ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-dashed border-slate-300 dark:border-white/15 text-xs text-slate-500 dark:text-slate-400 space-y-2">
                <p>No saved sandbox projects or hackathon ideas yet.</p>
                <button
                  type="button"
                  onClick={() => onNavigateTab('playground')}
                  className="text-cyan-600 dark:text-cyan-400 font-semibold hover:underline cursor-pointer"
                >
                  Start your first project in Sandbox →
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {sandboxProjects.slice(0, 2).map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => onNavigateTab('playground')}
                    className="w-full text-left p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 hover:border-cyan-400/40 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {proj.name}
                      </div>
                      <div className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400 uppercase">
                        {proj.projectType} Sandbox
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))}
                {projectIdeas.slice(0, 2).map((idea) => (
                  <button
                    key={idea.id}
                    type="button"
                    onClick={() => onNavigateTab('profile')}
                    className="w-full text-left p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 hover:border-purple-400/40 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {idea.title}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {idea.techStack || 'Saved Hackathon Idea'}
                      </div>
                    </div>
                    <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('ai-features')}
            className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>Open AI Project Evaluator</span>
          </button>
        </div>

        {/* Achievements & Milestones */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Achievements &amp; Milestones</span>
            </div>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {milestones.filter((m) => m.unlocked).length}/{milestones.length}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {milestones.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.id}
                  className={`p-3 rounded-2xl border transition-colors ${
                    m.unlocked
                      ? 'bg-gradient-to-br from-purple-500/10 to-cyan-500/10 border-cyan-400/35'
                      : 'bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/10 opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <Icon
                      className={`w-4 h-4 ${
                        m.unlocked ? 'text-cyan-400' : 'text-slate-400'
                      }`}
                    />
                    {m.unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {m.title}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {m.detail}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Buddy Quick Card */}
        <TiltCard maxTilt={5} className="lg:col-span-4">
          <div className="h-full rounded-3xl p-6 bg-gradient-to-br from-[#161242] via-[#1c113a] to-[#0b1533] border border-purple-400/30 text-white flex flex-col justify-between gap-4 shadow-xl relative overflow-hidden">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <GlowingOrb size="sm" active={false} />
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-300">
                    AI Developer Companion
                  </div>
                  <h3 className="text-base font-extrabold">Ask AI Buddy Anything</h3>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Generate project architectures, debug tricky errors, or practice your hackathon demo pitch interactively.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onOpenAiBuddy}
                className="py-2.5 px-3 text-xs font-bold text-slate-950 bg-white hover:bg-slate-100 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                <span>Chat Now</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('ai-features')}
                className="py-2.5 px-3 text-xs font-bold text-white bg-white/10 hover:bg-white/15 border border-white/15 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Rocket className="w-3.5 h-3.5 text-cyan-300" />
                <span>AI Suite</span>
              </button>
            </div>
          </div>
        </TiltCard>
      </div>

      {/* 5. Quick-Access Tracks, Hackathons & Tools */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
        {/* Upcoming Hackathons */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>Featured Hackathon</span>
              </div>
              <button
                type="button"
                onClick={onExploreHackathons}
                className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 space-y-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {featuredHackathon.title}
                </h4>
                <span className="text-[10px] font-mono text-purple-600 dark:text-cyan-300 mt-1 inline-block">
                  {featuredHackathon.mode} · {featuredHackathon.prizePool}
                </span>
              </div>

              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 space-y-1">
                <div>
                  Starts: {formatDateString(featuredHackathon.startDate)} – {formatDateString(featuredHackathon.endDate)}
                </div>
                <div className="text-rose-500 dark:text-rose-400 font-semibold">
                  Reg Closes: {formatDateString(featuredHackathon.registrationDeadline)}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onExploreHackathons}
                  className="py-2 text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-cyan-500 hover:opacity-95 rounded-xl cursor-pointer whitespace-nowrap"
                >
                  Open Radar
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('calendar')}
                  className="py-2 text-xs font-semibold text-cyan-700 dark:text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 rounded-xl cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Calendar</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Learning Tracks Quick Access */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
              <BookOpen className="w-4 h-4 text-cyan-500" />
              <span>Skill Tracks</span>
            </div>
            <button
              type="button"
              onClick={onStartLearning}
              className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>All Tracks</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {heroCategoryGrid.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onOpenPath(cat.id)}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 hover:border-cyan-400/50 flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer group"
                >
                  <div className={`p-2 rounded-xl ${cat.color} group-hover:scale-110 transition-transform`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate w-full">
                    {cat.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dev Tools + Team Finder + Showcase Quick Links */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
              <Wrench className="w-4 h-4 text-purple-400" />
              <span>Quick Access Tools</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('tools')}
              className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Explorer</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {heroToolsGrid.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => onNavigateTab('tools')}
                className="p-2.5 rounded-2xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 hover:border-purple-400/50 text-center flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-purple-500/15 text-purple-500 dark:text-purple-300 flex items-center justify-center font-bold text-xs">
                  {tool.name[0]}
                </div>
                <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 truncate w-full">
                  {tool.name.split(' ')[0]}
                </span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => onNavigateTab('community')}
              className="py-2 px-3 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-cyan-400" />
              <span>Team Finder</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('showcase')}
              className="py-2 px-3 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 text-pink-400" />
              <span>{SHOWCASE_PROJECTS.length}+ Showcases</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
