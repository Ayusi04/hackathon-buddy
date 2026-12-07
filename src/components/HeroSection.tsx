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
  ChevronRight,
  Layout,
  Smartphone,
  Palette,
  BookOpen,
  CheckCircle2,
  Award,
  Flame,
  Play,
  FolderGit2,
  Lightbulb,
  Layers,
  GitBranch,
  Presentation,
  Clock,
} from 'lucide-react';
import { HACKATHONS } from '../data/hackathons';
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
  MagneticButton,
  StaggerContainer,
  StaggerItem,
  TiltCard,
} from './ui/MotionPrimitives';
import { BuddyMascot } from './ui/BuddyMascot';
import {
  ChromeButterfly,
  GlossyStar,
  Lightbulb3D,
  PastelPlanet,
  PuffyCloud3D,
} from './ui/Y2K3DObjects';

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

interface RecentConversationSummary {
  id: string;
  title?: string;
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
  const [conversations, setConversations] = useState<RecentConversationSummary[]>([]);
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
          loadUserConversations<RecentConversationSummary>(uid),
        ]);
        if (!active) return;
        setWorkspace(ws);
        setRoadmaps(rm);
        setSandboxProjects(sb);
        setProjectIdeas(ideas);
        setConversations(convs);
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
      conversationsCount: conversations.length,
      savedEventsCount: workspace?.savedEventIds.length || 0,
    });
    return new Set([...auto, ...manualStageIds]);
  }, [workspace, roadmaps.length, sandboxProjects.length, projectIdeas.length, conversations.length, manualStageIds]);

  const stageProgressPercent = Math.round(
    (completedStagesSet.size / HACKATHON_STAGES.length) * 100
  );

  const nextRecommendedStage =
    HACKATHON_STAGES.find((st) => !completedStagesSet.has(st.id)) || HACKATHON_STAGES[0];

  const firstName = useMemo(() => {
    const raw = profile?.fullName || firebaseUser?.displayName || '';
    const first = raw.trim().split(/\s+/)[0];
    return first || 'Builder';
  }, [profile?.fullName, firebaseUser?.displayName]);

  const continueTarget = useMemo(() => {
    if (sandboxProjects.length > 0) {
      const latest = sandboxProjects[0];
      return {
        eyebrow: 'ACTIVE SANDBOX PROJECT',
        title: latest.name,
        subtitle: `Resume building your ${latest.projectType.toUpperCase()} project inside My Projects with live preview and AI debugging.`,
        cta: 'Continue Building',
        onClick: () => onNavigateTab('playground'),
      };
    }
    if (projectIdeas.length > 0) {
      const idea = projectIdeas[0];
      return {
        eyebrow: 'SAVED IDEA FROM IDEA LAB',
        title: idea.title,
        subtitle: idea.techStack
          ? `Recommended stack: ${idea.techStack} · Open your workspace to bring this idea to life.`
          : 'Turn your saved hackathon idea into a working interactive prototype.',
        cta: 'Continue Building',
        onClick: () => onNavigateTab('playground'),
      };
    }
    if (roadmaps.length > 0) {
      const activePlan = roadmaps.find((r) => r.status === 'active') || roadmaps[0];
      return {
        eyebrow: 'ACTIVE STUDY ROADMAP',
        title: activePlan.subject,
        subtitle: `${activePlan.level} · Continue your personalized milestones and exercises.`,
        cta: 'Continue Building',
        onClick: onOpenStudyPlan,
      };
    }
    return {
      eyebrow: `NEXT MISSION · 0${nextRecommendedStage.order}`,
      title: `${nextRecommendedStage.title}`,
      subtitle: nextRecommendedStage.beginnerSummary,
      cta: 'Continue Building',
      onClick: () => onNavigateTab(nextRecommendedStage.recommendedTab),
    };
  }, [sandboxProjects, roadmaps, projectIdeas, nextRecommendedStage, onNavigateTab, onOpenStudyPlan]);

  const recentActivities = useMemo(() => {
    const items: Array<{ id: string; label: string; meta: string; tab: string; icon: typeof Code2 }> = [];
    sandboxProjects.slice(0, 2).forEach((sb) => {
      items.push({
        id: `act-sb-${sb.id}`,
        label: `Edited project "${sb.name}"`,
        meta: `${sb.projectType.toUpperCase()} · My Projects`,
        tab: 'playground',
        icon: Code2,
      });
    });
    projectIdeas.slice(0, 2).forEach((idea) => {
      items.push({
        id: `act-idea-${idea.id}`,
        label: `Saved idea "${idea.title}"`,
        meta: idea.techStack || 'Idea Lab',
        tab: 'idea-lab',
        icon: Lightbulb,
      });
    });
    conversations.slice(0, 2).forEach((conv) => {
      items.push({
        id: `act-conv-${conv.id}`,
        label: conv.title ? `Chatted with Buddy: "${conv.title}"` : 'Consulted AI Buddy Mentor',
        meta: 'AI Buddy',
        tab: 'ai-buddy',
        icon: Sparkles,
      });
    });
    if ((workspace?.completedLessons.length || 0) > 0) {
      items.push({
        id: 'act-lessons',
        label: `Completed ${workspace!.completedLessons.length} interactive lesson${workspace!.completedLessons.length === 1 ? '' : 's'}`,
        meta: 'Learning Roadmap',
        tab: 'academy',
        icon: BookOpen,
      });
    }
    return items.slice(0, 4);
  }, [sandboxProjects, projectIdeas, conversations, workspace]);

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
        detail: `${sandboxProjects.length} active project${sandboxProjects.length === 1 ? '' : 's'}`,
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
        title: 'Buddy Collaborator',
        detail: `${conversations.length} AI chat${conversations.length === 1 ? '' : 's'}`,
        unlocked: conversations.length >= 1,
        icon: Sparkles,
      },
    ],
    [workspace, sandboxProjects.length, projectIdeas.length, conversations.length]
  );

  const quickUniverseModules = [
    { id: 'idea-lab', label: 'Idea Lab', desc: 'Generate & refine MVPs', icon: Lightbulb, badgeClass: 'bg-gradient-to-br from-[#FFF0A8] via-[#FCFAFF] to-[#F6C5E8] text-[#44315F]' },
    { id: 'tech-explorer', label: 'Tech Stack Explorer', desc: 'Visual stack & diagrams', icon: Layers, badgeClass: 'bg-gradient-to-br from-[#B8DFFF] via-[#FCFAFF] to-[#DCD2FF] text-[#44315F]' },
    { id: 'uiux-studio', label: 'UI/UX Studio', desc: 'Layouts, colors & flows', icon: Palette, badgeClass: 'bg-gradient-to-br from-[#F6C5E8] via-[#FCFAFF] to-[#DCD2FF] text-[#44315F]' },
    { id: 'code-companion', label: 'Code Companion', desc: 'Explain, code & debug', icon: Terminal, badgeClass: 'bg-gradient-to-br from-[#DDE0EB] via-[#FCFAFF] to-[#B8DFFF] text-[#44315F]' },
    { id: 'api-playground', label: 'API Playground', desc: 'Live GET/POST tester', icon: Globe, badgeClass: 'bg-gradient-to-br from-[#B8DFFF] via-[#DDE0EB] to-[#FFF0A8] text-[#44315F]' },
    { id: 'github-guide', label: 'GitHub Guide', desc: 'Commits, branches & PRs', icon: GitBranch, badgeClass: 'bg-gradient-to-br from-[#DCD2FF] via-[#FCFAFF] to-[#F6C5E8] text-[#44315F]' },
    { id: 'pitch-builder', label: 'Pitch Builder', desc: '8-slide judge deck', icon: Presentation, badgeClass: 'bg-gradient-to-br from-[#FFF0A8] via-[#F6C5E8] to-[#DCD2FF] text-[#44315F]' },
    { id: 'playground', label: 'My Projects', desc: 'Multi-file code sandbox', icon: Code2, badgeClass: 'bg-gradient-to-br from-[#FCFAFF] via-[#DCD2FF] to-[#B8DFFF] text-[#44315F]' },
  ];

  const featuredHackathon = HACKATHONS[0];

  const heroCategoryGrid = [
    { id: 'web-dev', title: 'Web Dev', icon: Globe, badgeClass: 'bg-gradient-to-br from-[#B8DFFF] via-[#FCFAFF] to-[#DCD2FF] text-[#44315F]' },
    { id: 'python-dev', title: 'Python', icon: Code2, badgeClass: 'bg-gradient-to-br from-[#FFF0A8] via-[#FCFAFF] to-[#B8DFFF] text-[#44315F]' },
    { id: 'ai-ml', title: 'AI & ML', icon: Cpu, badgeClass: 'bg-gradient-to-br from-[#F6C5E8] via-[#FCFAFF] to-[#DCD2FF] text-[#44315F]' },
    { id: 'app-dev', title: 'Apps', icon: Smartphone, badgeClass: 'bg-gradient-to-br from-[#DCD2FF] via-[#FCFAFF] to-[#B8DFFF] text-[#44315F]' },
    { id: 'game-dev', title: 'Games', icon: Layout, badgeClass: 'bg-gradient-to-br from-[#FFF0A8] via-[#F6C5E8] to-[#DCD2FF] text-[#44315F]' },
    { id: 'ui-ux', title: 'UI / UX', icon: Palette, badgeClass: 'bg-gradient-to-br from-[#F6C5E8] via-[#FCFAFF] to-[#FFF0A8] text-[#44315F]' },
  ];

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (stageProgressPercent / 100) * circumference;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* 1. Personalized Y2K 3D Wonderland Welcome Header */}
      <section className="glass-panel-elevated rounded-3xl p-5 sm:p-7 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-16 w-80 h-80 rounded-full bg-gradient-to-br from-[#DCD2FF]/45 via-[#F6C5E8]/35 to-[#B8DFFF]/35 blur-3xl pointer-events-none"
        />
        <div aria-hidden="true" className="hidden lg:block absolute top-2 right-44 opacity-85 pointer-events-none">
          <PuffyCloud3D className="w-16 h-10" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <BuddyMascot size="md" mood="friendly" onClick={onOpenAiBuddy} />

            <div className="min-w-0 space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-rounded font-bold uppercase tracking-wider text-[#6A528C] dark:text-[#FFF0A8]">
                <GlossyStar tone="pink" className="w-3.5 h-3.5" />
                <span>Y2K 3D Wonderland · {firstName}</span>
              </div>
              <h1 className="text-xl sm:text-3xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] tracking-tight font-display">
                Hey, {firstName}! Ready to build something dreamy?
              </h1>
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF] truncate">
                {profile?.college || 'Set your college in Profile'} · {sandboxProjects.length} active project{sandboxProjects.length === 1 ? '' : 's'} · {completedStagesSet.size}/{HACKATHON_STAGES.length} missions completed
              </p>
            </div>
          </div>

          {/* Progress Ring & Primary Continue Building Button */}
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#FCFAFF]/90 dark:bg-[#2D1E45]/85 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 shadow-sm">
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 64 64">
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  className="text-[#DCD2FF]/55 dark:text-[#DCD2FF]/15"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="url(#missionProgressY2K)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
                <defs>
                  <linearGradient id="missionProgressY2K" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#B8DFFF" />
                    <stop offset="50%" stopColor="#F6C5E8" />
                    <stop offset="100%" stopColor="#FFF0A8" />
                  </linearGradient>
                </defs>
              </svg>
              <div>
                <div className="text-lg font-extrabold font-mono text-[#44315F] dark:text-[#FCFAFF] tabular-nums">
                  {stageProgressPercent}%
                </div>
                <div className="text-[11px] font-rounded text-[#6A528C] dark:text-[#DCD2FF]">
                  {completedStagesSet.size}/{HACKATHON_STAGES.length} Missions
                </div>
              </div>
            </div>

            <MagneticButton
              onClick={continueTarget.onClick}
              className="y2k-holographic-btn px-5 py-3 rounded-xl text-[#44315F] text-xs font-extrabold font-rounded cursor-pointer whitespace-nowrap flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Continue Building</span>
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* 2. Continue Building Card + Daily Micro-Challenge */}
      <StaggerContainer className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <StaggerItem className="lg:col-span-7">
          <TiltCard maxTilt={4} className="h-full rounded-3xl">
            <div className="h-full glass-panel rounded-3xl p-6 flex flex-col justify-between gap-5 relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-br from-[#B8DFFF]/25 via-transparent to-[#F6C5E8]/20 pointer-events-none"
              />
              <div aria-hidden="true" className="hidden sm:block absolute top-4 right-5 pointer-events-none">
                <ChromeButterfly className="w-10 h-10 opacity-85" />
              </div>

              <div className="relative space-y-3 pr-10">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10px] font-rounded font-bold uppercase tracking-widest text-[#44315F] dark:text-[#B8DFFF]">
                    {continueTarget.eyebrow}
                  </span>
                  <span className="text-[11px] font-mono text-[#6A528C] dark:text-[#DCD2FF] tabular-nums">
                    Progress: {stageProgressPercent}%
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] tracking-tight font-display">
                  {continueTarget.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#6A528C] dark:text-[#DCD2FF] leading-relaxed max-w-2xl">
                  {continueTarget.subtitle}
                </p>
              </div>

              <div className="relative flex flex-wrap items-center gap-3">
                <MagneticButton
                  onClick={continueTarget.onClick}
                  className="px-5 py-2.5 rounded-xl bg-[#44315F] dark:bg-gradient-to-r dark:from-[#DCD2FF] dark:via-[#B8DFFF] dark:to-[#F6C5E8] text-[#FCFAFF] dark:text-[#44315F] font-extrabold font-rounded text-xs hover:opacity-95 transition-opacity cursor-pointer flex items-center gap-2 whitespace-nowrap shadow-md"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{continueTarget.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </MagneticButton>
                <button
                  type="button"
                  onClick={() => onNavigateTab('idea-lab')}
                  className="px-4 py-2.5 rounded-xl bg-[#FCFAFF]/90 dark:bg-[#2D1E45]/80 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 hover:border-[#F6C5E8] text-xs font-semibold text-[#44315F] dark:text-[#FCFAFF] cursor-pointer whitespace-nowrap"
                >
                  Open Idea Lab
                </button>
                <button
                  type="button"
                  onClick={onOpenStudyPlan}
                  className="px-4 py-2.5 rounded-xl bg-[#FCFAFF]/90 dark:bg-[#2D1E45]/80 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 hover:border-[#B8DFFF] text-xs font-semibold text-[#44315F] dark:text-[#FCFAFF] cursor-pointer whitespace-nowrap"
                >
                  AI Study Plan
                </button>
              </div>
            </div>
          </TiltCard>
        </StaggerItem>

        <StaggerItem className="lg:col-span-5">
          <TiltCard maxTilt={4} className="h-full rounded-3xl">
            <div className="h-full glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4 relative overflow-hidden">
              <div aria-hidden="true" className="hidden sm:block absolute bottom-3 right-3 opacity-75 pointer-events-none">
                <Lightbulb3D className="w-8 h-8" />
              </div>

              <div className="space-y-2.5 relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold font-rounded text-[#44315F] dark:text-[#FCFAFF]">
                    <Flame className="w-4 h-4 text-[#44315F] dark:text-[#FFF0A8]" />
                    <span>Daily Builder Challenge</span>
                  </div>
                  <span className="text-[10px] font-mono text-[#6A528C] dark:text-[#DCD2FF]">
                    {dailyChallenge.track} · {dailyChallenge.duration}
                  </span>
                </div>

                <h3 className="text-base font-extrabold text-[#44315F] dark:text-[#FCFAFF] font-display">
                  {dailyChallenge.title}
                </h3>
                <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF] leading-relaxed">
                  {dailyChallenge.prompt}
                </p>

                {showChallengeHint && (
                  <div className="p-3 rounded-xl bg-[#FFF0A8]/30 dark:bg-[#FFF0A8]/15 border border-[#FFF0A8]/60 text-[11px] text-[#44315F] dark:text-[#FCFAFF]">
                    Hint: {dailyChallenge.hint}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 relative z-10">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigateTab(dailyChallenge.actionTab)}
                    className="y2k-holographic-btn px-3.5 py-2 rounded-xl text-[#44315F] text-xs font-extrabold font-rounded cursor-pointer whitespace-nowrap"
                  >
                    Try Now
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowChallengeHint((h) => !h)}
                    className="px-3 py-2 rounded-xl bg-[#FCFAFF]/90 dark:bg-[#2D1E45]/80 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[#44315F] dark:text-[#DCD2FF] text-xs font-semibold hover:border-[#F6C5E8] cursor-pointer whitespace-nowrap"
                  >
                    {showChallengeHint ? 'Hide Hint' : 'Hint'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={toggleDailyChallenge}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                    dailyDone
                      ? 'bg-[#FFF0A8]/45 dark:bg-[#FFF0A8]/25 text-[#44315F] dark:text-[#FFF0A8] border border-[#FFF0A8]'
                      : 'bg-[#FCFAFF]/90 dark:bg-[#2D1E45]/80 text-[#6A528C] dark:text-[#DCD2FF] border border-[#DCD2FF] dark:border-[#DCD2FF]/25'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{dailyDone ? 'Completed' : 'Mark Done'}</span>
                </button>
              </div>
            </div>
          </TiltCard>
        </StaggerItem>
      </StaggerContainer>

      {/* 3. Your Hackathon Journey (9 Visual Missions Showcase) */}
      <section className="glass-panel rounded-3xl p-6 space-y-4 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PastelPlanet className="w-9 h-9 hidden sm:block shrink-0" />
            <div>
              <div className="text-[10px] font-rounded font-bold uppercase tracking-widest text-[#6A528C] dark:text-[#FFF0A8]">
                9-Mission 3D Adventure
              </div>
              <h2 className="text-lg font-extrabold text-[#44315F] dark:text-[#FCFAFF] font-display">
                Your Hackathon Journey
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onStartLearning}
            className="text-xs font-bold font-rounded text-[#44315F] dark:text-[#B8DFFF] hover:underline flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            <span>Open Full Adventure Map</span>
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
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 hover:-translate-y-1 ${
                  done
                    ? 'bg-gradient-to-br from-[#FFF0A8]/55 via-[#FCFAFF]/90 to-[#F6C5E8]/45 dark:from-[#FFF0A8]/20 dark:to-[#F6C5E8]/20 border-[#FFF0A8] text-[#44315F] dark:text-[#FFF0A8]'
                    : isNext
                    ? 'bg-gradient-to-br from-[#B8DFFF]/45 to-[#DCD2FF]/50 dark:from-[#B8DFFF]/25 dark:to-[#DCD2FF]/25 border-[#B8DFFF] text-[#44315F] dark:text-[#FCFAFF] ring-2 ring-[#B8DFFF]/45 shadow-md'
                    : 'bg-[#FCFAFF]/80 dark:bg-[#2D1E45]/70 border-[#DCD2FF] dark:border-[#DCD2FF]/20 text-[#6A528C] dark:text-[#DCD2FF] hover:border-[#F6C5E8]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold">
                    0{stage.order}
                  </span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5 text-[#44315F] dark:text-[#FFF0A8]" />}
                </div>
                <div className="text-xs font-bold truncate font-rounded">{stage.shortTitle}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Interactive Playground Modules Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold uppercase tracking-wider font-rounded text-[#44315F] dark:text-[#DCD2FF]">
            Interactive Builder Workspaces
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('ai-features')}
            className="text-xs font-bold font-rounded text-[#44315F] dark:text-[#FFF0A8] hover:underline cursor-pointer"
          >
            Open AI Suite →
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {quickUniverseModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <TiltCard key={mod.id} maxTilt={4} className="rounded-2xl">
                <button
                  type="button"
                  onClick={() => onNavigateTab(mod.id)}
                  className="w-full p-4 rounded-2xl glass-panel hover:border-[#B8DFFF] text-left transition-all cursor-pointer flex items-start gap-3 group"
                >
                  <div className={`y2k-3d-badge p-2.5 rounded-xl shrink-0 border border-[#FCFAFF]/80 ${mod.badgeClass} group-hover:scale-110 transition-transform`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#44315F] dark:text-[#FCFAFF] truncate group-hover:text-[#6D4DA8] dark:group-hover:text-[#FFF0A8] transition-colors font-rounded">
                      {mod.label}
                    </div>
                    <div className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF]/80 truncate mt-0.5">
                      {mod.desc}
                    </div>
                  </div>
                </button>
              </TiltCard>
            );
          })}
        </div>
      </section>

      {/* 5. Active Projects, Recent Activities & AI Buddy Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Projects & Ideas */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-[#44315F] dark:text-[#FCFAFF] text-sm font-rounded">
                <FolderGit2 className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF]" />
                <span>Active Projects &amp; Ideas</span>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('playground')}
                className="text-xs font-semibold text-[#44315F] dark:text-[#FFF0A8] hover:underline cursor-pointer"
              >
                My Projects
              </button>
            </div>

            {sandboxProjects.length === 0 && projectIdeas.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#FCFAFF]/80 dark:bg-[#2D1E45]/60 border border-dashed border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs text-[#6A528C] dark:text-[#DCD2FF] space-y-2">
                <p>No saved sandbox projects or ideas yet.</p>
                <button
                  type="button"
                  onClick={() => onNavigateTab('idea-lab')}
                  className="text-[#44315F] dark:text-[#FFF0A8] font-bold hover:underline cursor-pointer"
                >
                  Generate your first idea in Idea Lab →
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {sandboxProjects.slice(0, 2).map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => onNavigateTab('playground')}
                    className="w-full text-left p-3 rounded-2xl bg-[#FCFAFF]/85 dark:bg-[#2D1E45]/70 border border-[#DCD2FF] dark:border-[#DCD2FF]/20 hover:border-[#B8DFFF] flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#44315F] dark:text-[#FCFAFF] truncate">
                        {proj.name}
                      </div>
                      <div className="text-[10px] font-mono text-[#6A528C] dark:text-[#B8DFFF] uppercase">
                        {proj.projectType} Sandbox
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#6A528C] dark:text-[#DCD2FF] shrink-0" />
                  </button>
                ))}
                {projectIdeas.slice(0, 2).map((idea) => (
                  <button
                    key={idea.id}
                    type="button"
                    onClick={() => onNavigateTab('idea-lab')}
                    className="w-full text-left p-3 rounded-2xl bg-[#FCFAFF]/85 dark:bg-[#2D1E45]/70 border border-[#DCD2FF] dark:border-[#DCD2FF]/20 hover:border-[#F6C5E8] flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#44315F] dark:text-[#FCFAFF] truncate">
                        {idea.title}
                      </div>
                      <div className="text-[10px] text-[#6A528C] dark:text-[#DCD2FF] truncate">
                        {idea.techStack || 'Saved Idea'}
                      </div>
                    </div>
                    <Lightbulb className="w-3.5 h-3.5 text-[#44315F] dark:text-[#FFF0A8] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('pitch-builder')}
            className="w-full py-2.5 rounded-xl bg-[#FCFAFF]/90 dark:bg-[#2D1E45]/80 hover:bg-[#DCD2FF]/35 dark:hover:bg-[#44315F] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs font-semibold text-[#44315F] dark:text-[#FCFAFF] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Presentation className="w-3.5 h-3.5 text-[#44315F] dark:text-[#F6C5E8]" />
            <span>Open Pitch Builder</span>
          </button>
        </div>

        {/* Recent Activities & Milestones */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-[#44315F] dark:text-[#FCFAFF] text-sm font-rounded">
                <Clock className="w-4 h-4 text-[#44315F] dark:text-[#F6C5E8]" />
                <span>Recent Activity</span>
              </div>
              <span className="text-[11px] font-mono text-[#6A528C] dark:text-[#DCD2FF] tabular-nums">
                {milestones.filter((m) => m.unlocked).length}/{milestones.length} badges
              </span>
            </div>

            {recentActivities.length > 0 ? (
              <div className="space-y-2">
                {recentActivities.map((act) => {
                  const Icon = act.icon;
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => (act.tab === 'ai-buddy' ? onOpenAiBuddy() : onNavigateTab(act.tab))}
                      className="w-full text-left p-2.5 rounded-xl bg-[#FCFAFF]/85 dark:bg-[#2D1E45]/70 border border-[#DCD2FF] dark:border-[#DCD2FF]/20 hover:border-[#B8DFFF] flex items-center gap-2.5 cursor-pointer"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#44315F] dark:text-[#FFF0A8] shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[#44315F] dark:text-[#FCFAFF] truncate">
                          {act.label}
                        </div>
                        <div className="text-[10px] font-mono text-[#6A528C] dark:text-[#DCD2FF]">
                          {act.meta}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {milestones.map((m) => {
                  const Icon = m.icon;
                  return (
                    <div
                      key={m.id}
                      className={`p-3 rounded-2xl border ${
                        m.unlocked
                          ? 'bg-gradient-to-br from-[#DCD2FF]/35 via-[#F6C5E8]/25 to-[#FFF0A8]/25 border-[#FFF0A8]'
                          : 'bg-[#FCFAFF]/75 dark:bg-[#2D1E45]/60 border-[#DCD2FF] dark:border-[#DCD2FF]/20 opacity-80'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <Icon className={`w-4 h-4 ${m.unlocked ? 'text-[#44315F] dark:text-[#FFF0A8]' : 'text-[#6A528C] dark:text-[#DCD2FF]'}`} />
                        {m.unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-[#44315F] dark:text-[#FFF0A8]" />}
                      </div>
                      <div className="text-xs font-bold text-[#44315F] dark:text-[#FCFAFF]">{m.title}</div>
                      <div className="text-[10px] text-[#6A528C] dark:text-[#DCD2FF]">{m.detail}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-[#6A528C] dark:text-[#DCD2FF] pt-1">
            <span className="flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-[#44315F] dark:text-[#FFF0A8]" />
              {milestones.filter((m) => m.unlocked).length} Builder Milestones
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('profile')}
              className="text-[#44315F] dark:text-[#B8DFFF] font-bold hover:underline cursor-pointer"
            >
              View Profile
            </button>
          </div>
        </div>

        {/* AI Buddy Quick Card with Glossy 3D Animated Mascot */}
        <TiltCard maxTilt={5} className="lg:col-span-4 rounded-3xl">
          <div className="h-full rounded-3xl p-6 bg-gradient-to-br from-[#44315F] via-[#533B74] to-[#32224B] border border-[#DCD2FF]/45 text-[#FCFAFF] flex flex-col justify-between gap-4 shadow-xl relative overflow-hidden">
            <div aria-hidden="true" className="absolute -top-3 -right-3 opacity-80 pointer-events-none">
              <GlossyStar tone="pink" className="w-10 h-10" />
            </div>

            <div className="space-y-3 relative z-10">
              <div className="flex items-center gap-3.5">
                <BuddyMascot
                  size="md"
                  mood="friendly"
                  speechText="Ask me anything!"
                  onClick={onOpenAiBuddy}
                />
                <div>
                  <div className="text-[10px] font-rounded font-bold uppercase tracking-widest text-[#FFF0A8]">
                    Your 3D AI Hackathon Mentor
                  </div>
                  <h3 className="text-base font-extrabold font-display">Ask Buddy Anything</h3>
                </div>
              </div>
              <p className="text-xs text-[#DCD2FF] leading-relaxed">
                Stuck on a concept, weird console error, or pitch slide? Chat with Buddy for friendly step-by-step guidance.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 relative z-10">
              <MagneticButton
                onClick={onOpenAiBuddy}
                className="y2k-holographic-btn py-2.5 px-3 text-xs font-extrabold font-rounded text-[#44315F] rounded-xl cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Chat With Buddy</span>
              </MagneticButton>
              <button
                type="button"
                onClick={() => onNavigateTab('code-companion')}
                className="py-2.5 px-3 text-xs font-bold text-[#FCFAFF] bg-[#2D1E45]/75 hover:bg-[#2D1E45] border border-[#DCD2FF]/35 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Terminal className="w-3.5 h-3.5 text-[#B8DFFF]" />
                <span>Code Companion</span>
              </button>
            </div>
          </div>
        </TiltCard>
      </div>

      {/* 6. Featured Hackathon & Learning Skill Tracks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-[#44315F] dark:text-[#FCFAFF] text-sm font-rounded">
              <Trophy className="w-4 h-4 text-[#44315F] dark:text-[#FFF0A8]" />
              <span>Featured Hackathon</span>
            </div>
            <button
              type="button"
              onClick={onExploreHackathons}
              className="text-xs font-semibold text-[#44315F] dark:text-[#B8DFFF] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Hackathon Radar</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-[#FCFAFF]/85 dark:bg-[#2D1E45]/70 border border-[#DCD2FF] dark:border-[#DCD2FF]/20 space-y-2.5">
            <h4 className="text-sm font-bold text-[#44315F] dark:text-[#FCFAFF]">
              {featuredHackathon.title}
            </h4>
            <div className="text-[11px] font-mono text-[#6A528C] dark:text-[#FFF0A8]">
              {featuredHackathon.mode} · {featuredHackathon.prizePool}
            </div>
            <div className="text-[11px] font-mono text-[#6A528C] dark:text-[#DCD2FF]">
              {formatDateString(featuredHackathon.startDate)} – {formatDateString(featuredHackathon.endDate)} · Reg closes {formatDateString(featuredHackathon.registrationDeadline)}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={onExploreHackathons}
                className="y2k-holographic-btn px-4 py-2 text-xs font-extrabold font-rounded text-[#44315F] rounded-xl cursor-pointer"
              >
                Explore Events
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('community')}
                className="px-4 py-2 text-xs font-semibold text-[#44315F] dark:text-[#FCFAFF] bg-[#DCD2FF]/45 dark:bg-[#44315F] rounded-xl cursor-pointer"
              >
                Find Teammates
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-[#44315F] dark:text-[#FCFAFF] text-sm font-rounded">
              <Rocket className="w-4 h-4 text-[#44315F] dark:text-[#F6C5E8]" />
              <span>Skill Learning Tracks</span>
            </div>
            <button
              type="button"
              onClick={onStartLearning}
              className="text-xs font-semibold text-[#44315F] dark:text-[#B8DFFF] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>All 9 Tracks</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {heroCategoryGrid.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onOpenPath(cat.id)}
                  className="p-3.5 rounded-2xl bg-[#FCFAFF]/85 dark:bg-[#2D1E45]/70 border border-[#DCD2FF] dark:border-[#DCD2FF]/20 hover:border-[#B8DFFF] flex flex-col items-center justify-center text-center gap-2 transition-all cursor-pointer group hover:-translate-y-1"
                >
                  <div className={`y2k-3d-badge p-2.5 rounded-xl border border-[#FCFAFF]/80 ${cat.badgeClass} group-hover:scale-110 transition-transform`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold font-rounded text-[#44315F] dark:text-[#FCFAFF] truncate w-full">
                    {cat.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
