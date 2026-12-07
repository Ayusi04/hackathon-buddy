import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  CheckCircle, Play, Code2, AlertTriangle, BookOpen,
  Terminal, ExternalLink, CheckCircle2, RotateCcw, Sparkles,
  Zap, Copy, Check, ShieldAlert, Lightbulb, FileText, Video, Search, X, Lock, Unlock, Award, ArrowRight, Wrench, CheckSquare, Square, Star,
  Compass, Layers, Palette, Globe
} from 'lucide-react';
import { LEARNING_PATHS } from '../data/learningPaths';
import { LearningPath, Lesson, Level, VideoLecture } from '../types';
import { useAuth } from '../context/AuthContext';
import { loadWorkspaceState, saveWorkspaceStatePatch } from '../services/userDataService';
import {
  getAutoCompletedStageIds,
  HACKATHON_STAGES,
  loadCompletedMissionTasks,
  loadManualStageIds,
  saveCompletedMissionTasks,
  saveManualStageIds,
} from '../data/hackathonJourney';
import { MagneticButton } from './ui/MotionPrimitives';
import { ChromeButterfly, GlossyStar, MiniRocket3D, PastelPlanet } from './ui/Y2K3DObjects';

const MISSION_NODE_ICONS = [
  Lightbulb,
  Compass,
  Layers,
  Palette,
  Code2,
  Terminal,
  Globe,
  Zap,
  Award,
];

const CELEBRATION_SPARKS = [
  { x: -75, y: -42, color: '#FFF0A8', size: 'w-2.5 h-2.5' },
  { x: 68, y: -48, color: '#F6C5E8', size: 'w-2.5 h-2.5' },
  { x: -38, y: -68, color: '#FCFAFF', size: 'w-2 h-2' },
  { x: 34, y: -64, color: '#B8DFFF', size: 'w-3 h-3' },
  { x: 96, y: -18, color: '#DCD2FF', size: 'w-2 h-2' },
  { x: -95, y: -12, color: '#FFF0A8', size: 'w-2 h-2' },
  { x: 0, y: -74, color: '#F6C5E8', size: 'w-2.5 h-2.5' },
  { x: 54, y: -22, color: '#B8DFFF', size: 'w-2 h-2' },
];

interface AcademyViewProps {
  initialPathId?: string;
  onOpenAiBuddyWithContext: (context: string) => void;
  onNavigateTab?: (tab: string) => void;
}

export function AcademyView({ initialPathId, onOpenAiBuddyWithContext, onNavigateTab }: AcademyViewProps) {
  const prefersReduced = useReducedMotion();
  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid || '';
  const [selectedPath, setSelectedPath] = useState<LearningPath>(
    LEARNING_PATHS.find((p) => p.id === initialPathId) || LEARNING_PATHS[0]
  );
  const [selectedLesson, setSelectedLesson] = useState<Lesson>(selectedPath.lessons[0]);
  const [activeTab, setActiveTab] = useState<'lessons' | 'youtube' | 'notes' | 'projects' | 'errors' | 'installation' | 'resources'>('lessons');
  const [levelFilter, setLevelFilter] = useState<Level | 'All'>('All');
  const [selectedStageId, setSelectedStageId] = useState<string>(HACKATHON_STAGES[0].id);
  const [manualStageIds, setManualStageIds] = useState<string[]>([]);
  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>([]);
  const [justCompletedStageId, setJustCompletedStageId] = useState<string | null>(null);
  const [savedEventsCount, setSavedEventsCount] = useState(0);
  
  // YouTube Video State
  const [activeVideo, setActiveVideo] = useState<VideoLecture | null>(null);
  const [videoSearchQuery, setVideoSearchQuery] = useState('');
  const [videoLevelFilter, setVideoLevelFilter] = useState<Level | 'All'>('All');
  const [watchedVideos, setWatchedVideos] = useState<string[]>([]);

  const toggleVideoWatched = (videoId: string) => {
    setWatchedVideos((prev) => {
      const next = prev.includes(videoId)
        ? prev.filter((id) => id !== videoId)
        : [...prev, videoId];
      if (uid) {
        void saveWorkspaceStatePatch(uid, { watchedVideos: next }).catch(() => {});
      }
      return next;
    });
  };
  
  // Interactive Exercise State
  const [userCode, setUserCode] = useState('');
  const [exerciseOutput, setExerciseOutput] = useState<string | null>(null);
  const [exerciseError, setExerciseError] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [copiedNoteIndex, setCopiedNoteIndex] = useState<number | null>(null);

  // Persistent user progress
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);

  useEffect(() => {
    if (!uid) {
      setWatchedVideos([]);
      setCompletedLessons([]);
      setManualStageIds([]);
      setCompletedTaskIds([]);
      setSavedEventsCount(0);
      return;
    }
    setManualStageIds(loadManualStageIds(uid));
    setCompletedTaskIds(loadCompletedMissionTasks(uid));
    loadWorkspaceState(uid)
      .then((ws) => {
        setWatchedVideos(ws.watchedVideos || []);
        setCompletedLessons(ws.completedLessons || []);
        setSavedEventsCount((ws.savedEventIds || []).length);
      })
      .catch(() => {});
  }, [uid]);

  useEffect(() => {
    if (initialPathId) {
      const found = LEARNING_PATHS.find((p) => p.id === initialPathId);
      if (found) {
        setSelectedPath(found);
        setSelectedLesson(found.lessons[0]);
      }
    }
  }, [initialPathId]);

  useEffect(() => {
    if (selectedLesson.exercise) {
      setUserCode(selectedLesson.exercise.initialCode);
      setExerciseOutput(null);
      setExerciseError(null);
      setShowHint(false);
    }
  }, [selectedLesson]);

  const toggleLessonComplete = (lessonId: string) => {
    setCompletedLessons((prev) => {
      const next = prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId];
      if (uid) {
        void saveWorkspaceStatePatch(uid, { completedLessons: next }).catch(() => {});
      }
      return next;
    });
  };

  const runCodeExercise = () => {
    setExerciseOutput(null);
    setExerciseError(null);
    try {
      let logs: string[] = [];
      const customConsole = {
        log: (...args: any[]) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
        error: (...args: any[]) => logs.push('ERROR: ' + args.join(' ')),
        warn: (...args: any[]) => logs.push('WARN: ' + args.join(' '))
      };

      const runFn = new Function('console', userCode);
      runFn(customConsole);

      if (logs.length > 0) {
        setExerciseOutput(logs.join('\n'));
      } else {
        setExerciseOutput('✓ Code executed successfully with zero errors!');
      }
    } catch (err: any) {
      setExerciseError(err.message || 'Execution error');
    }
  };

  const handleCopyNoteCode = (code: string, idx: number) => {
    navigator.clipboard.writeText(code);
    setCopiedNoteIndex(idx);
    setTimeout(() => setCopiedNoteIndex(null), 2000);
  };

  const filteredLessons = selectedPath.lessons.filter((l) =>
    levelFilter === 'All' ? true : l.level === levelFilter
  );

  const autoStageIds = useMemo(
    () =>
      getAutoCompletedStageIds({
        completedLessonsCount: completedLessons.length,
        watchedVideosCount: watchedVideos.length,
        roadmapsCount: 0,
        sandboxCount: 0,
        projectIdeasCount: 0,
        conversationsCount: 0,
        savedEventsCount,
      }),
    [completedLessons.length, watchedVideos.length, savedEventsCount]
  );

  const completedStagesSet = useMemo(
    () => new Set([...autoStageIds, ...manualStageIds]),
    [autoStageIds, manualStageIds]
  );

  const toggleStageComplete = (stageId: string) => {
    if (!uid) return;
    const isAlreadyDone = completedStagesSet.has(stageId);
    setManualStageIds((prev) => {
      const next = prev.includes(stageId)
        ? prev.filter((id) => id !== stageId)
        : [...prev, stageId];
      saveManualStageIds(uid, next);
      return next;
    });
    if (!isAlreadyDone) {
      setJustCompletedStageId(stageId);
      window.setTimeout(() => {
        setJustCompletedStageId((curr) => (curr === stageId ? null : curr));
      }, 2400);
    }
  };

  const toggleTaskComplete = (taskId: string) => {
    if (!uid) return;
    setCompletedTaskIds((prev) => {
      const next = prev.includes(taskId)
        ? prev.filter((id) => id !== taskId)
        : [...prev, taskId];
      saveCompletedMissionTasks(uid, next);
      return next;
    });
  };

  const selectedStage =
    HACKATHON_STAGES.find((s) => s.id === selectedStageId) || HACKATHON_STAGES[0];
  const selectedStageIdx = HACKATHON_STAGES.findIndex((s) => s.id === selectedStage.id);
  const selectedStageDone = completedStagesSet.has(selectedStage.id);
  const selectedStageUnlocked =
    selectedStageDone ||
    selectedStageIdx <= 2 ||
    completedStagesSet.has(HACKATHON_STAGES[selectedStageIdx - 1]?.id);

  const totalXp = HACKATHON_STAGES.filter((s) => completedStagesSet.has(s.id)).reduce(
    (sum, s) => sum + s.xp,
    0
  );
  const journeyPercent = Math.round(
    (completedStagesSet.size / HACKATHON_STAGES.length) * 100
  );

  const pathProgressPercent = Math.round(
    (selectedPath.lessons.filter((l) => completedLessons.includes(l.id)).length /
      selectedPath.lessons.length) *
      100
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* Academy Header */}
      <div className="border-b border-[#DCD2FF] dark:border-[#DCD2FF]/20 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-rounded font-bold uppercase tracking-widest text-[#6A528C] dark:text-[#FFF0A8]">
            <MiniRocket3D className="w-5 h-5" />
            <span>3D Adventure Map &amp; Learning Roadmap</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] tracking-tight font-display">
            From Zero Experience to Hackathon Launch
          </h1>
          <p className="text-sm text-[#6A528C] dark:text-[#DCD2FF] max-w-2xl">
            Complete the 9 step-by-step Missions on your Y2K 3D adventure map to earn XP and build your hackathon project, then explore interactive technology tracks.
          </p>
        </div>

        <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl glass-panel shrink-0">
          <GlossyStar tone="lemon" className="w-7 h-7" />
          <div>
            <div className="text-sm font-extrabold font-mono text-[#44315F] dark:text-[#FCFAFF] tabular-nums">
              {totalXp} XP · {journeyPercent}%
            </div>
            <div className="text-[11px] font-rounded text-[#6A528C] dark:text-[#DCD2FF]">
              {completedStagesSet.size}/{HACKATHON_STAGES.length} Missions Completed
            </div>
          </div>
        </div>
      </div>

      {/* Y2K 3D 9-Mission Hackathon Adventure Map */}
      <section className="glass-panel-elevated rounded-3xl p-5 sm:p-7 space-y-6 relative overflow-hidden">
        <div aria-hidden="true" className="hidden md:block absolute top-2 right-64 opacity-80 pointer-events-none">
          <ChromeButterfly className="w-10 h-10" />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
          <div className="flex items-center gap-3">
            <PastelPlanet className="w-9 h-9 hidden sm:block shrink-0" />
            <div>
              <h2 className="text-lg font-extrabold text-[#44315F] dark:text-[#FCFAFF] font-display">
                9-Mission 3D Adventure Map
              </h2>
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]">
                Tap any floating mission badge to inspect its beginner guide, recommended tools, practical checklist, and matching workspace.
              </p>
            </div>
          </div>
          <div className="w-full sm:w-56 bg-[#DCD2FF]/45 dark:bg-[#2D1E45] h-3.5 rounded-full overflow-hidden border border-[#FCFAFF]/70 dark:border-[#DCD2FF]/25 p-0.5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${journeyPercent}%` }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="h-full bg-gradient-to-r from-[#B8DFFF] via-[#F6C5E8] to-[#FFF0A8] rounded-full"
            />
          </div>
        </div>

        {/* Connected 9-Mission Adventure Node Rail with Animated Curved Iridescent SVG Path */}
        <div className="relative pt-2">
          <svg
            aria-hidden="true"
            viewBox="0 0 900 56"
            preserveAspectRatio="none"
            className="hidden lg:block absolute top-1/2 -translate-y-1/2 left-4 right-4 w-[calc(100%-2rem)] h-12 pointer-events-none z-0"
          >
            <defs>
              <linearGradient id="y2kAdventureLine" x1="0" y1="0" x2="900" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#B8DFFF" />
                <stop offset="50%" stopColor="#F6C5E8" />
                <stop offset="100%" stopColor="#FFF0A8" />
              </linearGradient>
            </defs>
            <path
              d="M 20 28 C 110 8, 160 48, 250 28 C 340 8, 390 48, 480 28 C 570 8, 620 48, 710 28 C 780 12, 835 36, 880 28"
              fill="none"
              stroke="#DCD2FF"
              strokeOpacity="0.45"
              strokeWidth="3"
              strokeDasharray="6 6"
            />
            <motion.path
              d="M 20 28 C 110 8, 160 48, 250 28 C 340 8, 390 48, 480 28 C 570 8, 620 48, 710 28 C 780 12, 835 36, 880 28"
              fill="none"
              stroke="url(#y2kAdventureLine)"
              strokeWidth="4"
              strokeLinecap="round"
              initial={prefersReduced ? false : { pathLength: 0 }}
              animate={{ pathLength: Math.max(0.08, journeyPercent / 100) }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>

          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5 relative z-10">
            {HACKATHON_STAGES.map((stage, idx) => {
              const isDone = completedStagesSet.has(stage.id);
              const isSelected = stage.id === selectedStage.id;
              const prevDone = idx === 0 || completedStagesSet.has(HACKATHON_STAGES[idx - 1].id);
              const isUnlocked = isDone || prevDone || idx <= 2;
              const NodeIcon = MISSION_NODE_ICONS[idx % MISSION_NODE_ICONS.length];

              return (
                <motion.button
                  key={stage.id}
                  type="button"
                  whileHover={prefersReduced ? undefined : { y: -4, scale: 1.03 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                  onClick={() => setSelectedStageId(stage.id)}
                  className={`relative p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 backdrop-blur-md ${
                    isSelected
                      ? 'bg-[#44315F] text-[#FCFAFF] border-[#FFF0A8] shadow-xl shadow-[#44315F]/35 ring-2 ring-[#B8DFFF]/60'
                      : isDone
                      ? 'bg-gradient-to-br from-[#FFF0A8]/55 via-[#FCFAFF]/90 to-[#F6C5E8]/45 dark:from-[#FFF0A8]/20 dark:to-[#F6C5E8]/20 border-[#FFF0A8] text-[#44315F] dark:text-[#FFF0A8]'
                      : isUnlocked
                      ? 'bg-[#FCFAFF]/90 dark:bg-[#2D1E45]/85 border-[#DCD2FF] dark:border-[#DCD2FF]/25 hover:border-[#B8DFFF] text-[#44315F] dark:text-[#FCFAFF]'
                      : 'bg-[#FCFAFF]/55 dark:bg-[#2D1E45]/45 border-[#DCD2FF]/50 dark:border-[#DCD2FF]/10 opacity-65 text-[#6A528C] dark:text-[#DCD2FF]/70'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <motion.span
                      animate={
                        (isSelected || isDone) && !prefersReduced
                          ? { y: [0, -2.5, 0] }
                          : undefined
                      }
                      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                      className={`y2k-3d-badge w-6 h-6 rounded-lg flex items-center justify-center border border-[#FCFAFF]/80 ${
                        isSelected
                          ? 'bg-gradient-to-br from-[#FFF0A8] to-[#F6C5E8] text-[#44315F]'
                          : isDone
                          ? 'bg-gradient-to-br from-[#B8DFFF] to-[#DCD2FF] text-[#44315F]'
                          : 'bg-[#FCFAFF] dark:bg-[#44315F] text-[#44315F] dark:text-[#DCD2FF]'
                      }`}
                    >
                      <NodeIcon className="w-3.5 h-3.5" />
                    </motion.span>
                    <span>
                      {isDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#44315F] dark:text-[#FFF0A8]" />
                      ) : isUnlocked ? (
                        <Unlock className={`w-3 h-3 ${isSelected ? 'text-[#FFF0A8]' : 'text-[#6A528C] dark:text-[#B8DFFF]'}`} />
                      ) : (
                        <Lock className="w-3 h-3 text-[#6A528C] dark:text-[#DCD2FF]/60" />
                      )}
                    </span>
                  </div>
                  <div>
                    <div
                      className={`text-[10px] font-mono font-bold ${
                        isSelected ? 'text-[#FFF0A8]' : 'text-[#6A528C] dark:text-[#B8DFFF]'
                      }`}
                    >
                      0{stage.order}
                    </div>
                    <div className="text-xs font-bold truncate font-rounded">{stage.shortTitle}</div>
                  </div>
                  <div
                    className={`text-[10px] font-mono ${
                      isSelected ? 'text-[#DCD2FF]' : 'text-[#6A528C] dark:text-[#DCD2FF]/80'
                    }`}
                  >
                    {isDone ? 'Badge Earned' : isUnlocked ? `+${stage.xp} XP` : 'Locked'}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Rich Mission Inspector Card */}
        <motion.div
          key={selectedStage.id}
          initial={prefersReduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl bg-[#FCFAFF]/90 dark:bg-[#2D1E45]/90 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 p-6 space-y-6 relative overflow-hidden"
        >
          <AnimatePresence>
            {justCompletedStageId === selectedStage.id && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                className="relative p-4 rounded-2xl bg-gradient-to-r from-[#FFF0A8]/45 via-[#F6C5E8]/35 to-[#B8DFFF]/40 border border-[#FFF0A8] flex items-center justify-between gap-3 overflow-visible"
              >
                {/* Pastel & Chrome Celebration Particle Burst */}
                {!prefersReduced && (
                  <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2">
                    {CELEBRATION_SPARKS.map((spark, i) => (
                      <motion.span
                        key={i}
                        initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                        animate={{ x: spark.x, y: spark.y, scale: [0, 1.35, 0], opacity: [1, 1, 0] }}
                        transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1], delay: i * 0.03 }}
                        style={{ backgroundColor: spark.color }}
                        className={`absolute rounded-full ${spark.size}`}
                      />
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2.5 text-xs font-bold text-[#44315F] dark:text-[#FCFAFF]">
                  <Star className="w-4 h-4 fill-current text-[#44315F] dark:text-[#FFF0A8] shrink-0" />
                  <span>
                    Mission 0{selectedStage.order} completed! +{selectedStage.xp} XP &amp; badge unlocked.
                  </span>
                </div>
                {selectedStageIdx < HACKATHON_STAGES.length - 1 && (
                  <button
                    type="button"
                    onClick={() => setSelectedStageId(HACKATHON_STAGES[selectedStageIdx + 1].id)}
                    className="y2k-holographic-btn px-3.5 py-1.5 rounded-xl text-[#44315F] text-[11px] font-extrabold font-rounded cursor-pointer whitespace-nowrap"
                  >
                    Next Mission →
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
                <span className="text-[#44315F] dark:text-[#FFF0A8] font-bold">
                  MISSION 0{selectedStage.order}
                </span>
                <span className="text-[#F6C5E8]">✦</span>
                <span className="text-[#6A528C] dark:text-[#B8DFFF]">
                  +{selectedStage.xp} XP
                </span>
                <span className="text-[#F6C5E8]">✦</span>
                <span className={selectedStageDone ? 'text-[#44315F] dark:text-[#FFF0A8] font-bold' : selectedStageUnlocked ? 'text-[#6A528C] dark:text-[#DCD2FF] font-semibold' : 'text-[#6A528C]'}>
                  {selectedStageDone ? 'Badge Unlocked' : selectedStageUnlocked ? 'Active / Unlocked' : 'Upcoming (Complete earlier mission to unlock)'}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] tracking-tight font-display">
                {selectedStage.order.toString().padStart(2, '0')}. {selectedStage.title}{' '}
                <span className="text-base font-semibold text-[#6A528C] dark:text-[#DCD2FF]">
                  — {selectedStage.subtitle}
                </span>
              </h3>

              <p className="text-sm text-[#44315F]/90 dark:text-[#FCFAFF]/90 leading-relaxed">
                {selectedStage.intro}
              </p>

              <div className="p-4 rounded-2xl bg-white/90 dark:bg-[#44315F]/65 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 space-y-1">
                <div className="text-[10px] font-rounded font-bold uppercase tracking-wider text-[#6A528C] dark:text-[#FFF0A8]">
                  Beginner Explanation
                </div>
                <p className="text-xs sm:text-sm text-[#44315F] dark:text-[#DCD2FF] leading-relaxed">
                  {selectedStage.beginnerExplanation}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap lg:flex-col items-stretch gap-2.5 shrink-0 lg:w-56">
              <MagneticButton
                onClick={() => toggleStageComplete(selectedStage.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-extrabold font-rounded flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                  selectedStageDone
                    ? 'bg-[#FFF0A8]/55 dark:bg-[#FFF0A8]/25 text-[#44315F] dark:text-[#FFF0A8] border border-[#FFF0A8]'
                    : 'y2k-holographic-btn text-[#44315F]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{selectedStageDone ? 'Mission Completed' : 'Mark as Complete'}</span>
              </MagneticButton>

              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab(selectedStage.recommendedTab)}
                  className="px-4 py-2.5 rounded-xl bg-[#44315F] hover:bg-[#533B74] border border-[#DCD2FF]/40 text-[#FCFAFF] text-xs font-bold font-rounded flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#FFF0A8]" />
                </button>
              )}

              <button
                type="button"
                onClick={() => onOpenAiBuddyWithContext(selectedStage.aiPrompt)}
                className="px-4 py-2.5 rounded-xl bg-[#DCD2FF]/45 dark:bg-[#44315F]/65 border border-[#DCD2FF] dark:border-[#DCD2FF]/35 text-[#44315F] dark:text-[#DCD2FF] text-xs font-semibold hover:bg-[#F6C5E8]/35 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ask AI Buddy</span>
              </button>
            </div>
          </div>

          {/* Step-by-step instructions, Interactive Tasks, Tools & Resources */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-[#DCD2FF] dark:border-[#DCD2FF]/20">
            {/* Step-by-Step Instructions */}
            <div className="lg:col-span-5 space-y-2.5">
              <div className="text-[11px] font-rounded font-bold uppercase tracking-wider text-[#6A528C] dark:text-[#B8DFFF]">
                Step-by-Step Instructions
              </div>
              <ol className="space-y-2">
                {selectedStage.steps.map((stepText, idx) => (
                  <li
                    key={stepText}
                    className="flex items-start gap-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF]/90 leading-relaxed"
                  >
                    <span className="w-5 h-5 rounded-lg bg-[#DCD2FF]/70 dark:bg-[#44315F] text-[#44315F] dark:text-[#FFF0A8] font-mono font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5 border border-[#FCFAFF]/60 dark:border-[#DCD2FF]/25">
                      {idx + 1}
                    </span>
                    <span>{stepText}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Interactive Practical Tasks */}
            <div className="lg:col-span-4 space-y-2.5">
              <div className="text-[11px] font-rounded font-bold uppercase tracking-wider text-[#6A528C] dark:text-[#F6C5E8]">
                Practical Tasks Checklist
              </div>
              <div className="space-y-2">
                {selectedStage.tasks.map((task) => {
                  const checked = completedTaskIds.includes(task.id);
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => toggleTaskComplete(task.id)}
                      className={`w-full text-left p-3 rounded-xl border text-xs flex items-start gap-2.5 cursor-pointer transition-colors ${
                        checked
                          ? 'bg-[#FFF0A8]/35 dark:bg-[#FFF0A8]/15 border-[#FFF0A8] text-[#44315F] dark:text-[#FFF0A8]'
                          : 'bg-white/90 dark:bg-[#44315F]/55 border-[#DCD2FF] dark:border-[#DCD2FF]/20 text-[#44315F] dark:text-[#DCD2FF] hover:border-[#B8DFFF]'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-[#44315F] dark:text-[#FFF0A8] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-[#6A528C] dark:text-[#B8DFFF] shrink-0 mt-0.5" />
                      )}
                      <span className={checked ? 'line-through opacity-85' : ''}>{task.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recommended Tools & Learning Resources */}
            <div className="lg:col-span-3 space-y-3">
              <div>
                <div className="text-[11px] font-rounded font-bold uppercase tracking-wider text-[#6A528C] dark:text-[#FFF0A8] mb-2">
                  Recommended Tools
                </div>
                <div className="flex flex-wrap gap-1.5 text-[11px] font-medium text-[#44315F] dark:text-[#FCFAFF]">
                  {selectedStage.recommendedTools.map((tool) => (
                    <span
                      key={tool}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/90 dark:bg-[#44315F] border border-[#DCD2FF] dark:border-[#DCD2FF]/25"
                    >
                      <Wrench className="w-3 h-3 text-[#44315F] dark:text-[#FFF0A8]" />
                      {tool}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-rounded font-bold uppercase tracking-wider text-[#6A528C] dark:text-[#B8DFFF] mb-2">
                  Learning Resources
                </div>
                <div className="space-y-1.5">
                  {selectedStage.learningResources.map((res) => (
                    <button
                      key={res.label}
                      type="button"
                      onClick={() => {
                        if (res.pathId) {
                          const found = LEARNING_PATHS.find((p) => p.id === res.pathId);
                          if (found) {
                            setSelectedPath(found);
                            setSelectedLesson(found.lessons[0]);
                          }
                        } else if (res.tab && onNavigateTab) {
                          onNavigateTab(res.tab);
                        }
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl bg-white/90 dark:bg-[#44315F]/75 hover:border-[#B8DFFF] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs font-semibold text-[#44315F] dark:text-[#B8DFFF] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="truncate">{res.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Path Selector Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2 pb-2 overflow-x-auto">
        {LEARNING_PATHS.map((path) => {
          const isSelected = path.id === selectedPath.id;
          return (
            <button
              key={path.id}
              onClick={() => {
                setSelectedPath(path);
                setSelectedLesson(path.lessons[0]);
              }}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'y2k-holographic-btn text-[#44315F] border-[#FCFAFF]'
                  : 'glass-panel text-[#44315F] dark:text-[#FCFAFF] hover:border-[#B8DFFF]'
              }`}
            >
              <span className="text-xs font-bold line-clamp-1 font-rounded">{path.title}</span>
              <span className={`text-[10px] font-mono mt-1 ${isSelected ? 'text-[#44315F]/80 font-bold' : 'text-[#6A528C] dark:text-[#DCD2FF]'}`}>
                {path.lessons.length} Lessons
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Path Header Card */}
      <div className="glass-panel rounded-3xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-[#44315F] dark:text-[#FCFAFF] font-display">{selectedPath.title}</h2>
              <span className="text-xs font-rounded font-bold text-[#44315F] bg-gradient-to-r from-[#DCD2FF] via-[#B8DFFF] to-[#F6C5E8] border border-[#FCFAFF] px-2.5 py-0.5 rounded-lg">
                Path Track
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#6A528C] dark:text-[#DCD2FF] max-w-3xl leading-relaxed">
              {selectedPath.fullIntro}
            </p>
          </div>

          {/* Progress gauge */}
          <div className="bg-[#FCFAFF]/90 dark:bg-[#2D1E45]/80 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 p-4 rounded-2xl min-w-[200px] space-y-2 text-right">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#6A528C] dark:text-[#DCD2FF]">Path Progress</span>
              <span className="font-mono text-[#44315F] dark:text-[#FFF0A8] font-bold">{pathProgressPercent}%</span>
            </div>
            <div className="w-full bg-[#DCD2FF]/45 dark:bg-[#44315F] h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#B8DFFF] via-[#F6C5E8] to-[#FFF0A8] h-full transition-all duration-500 rounded-full"
                style={{ width: `${pathProgressPercent}%` }}
              />
            </div>
            <div className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF] font-mono">
              {selectedPath.lessons.filter((l) => completedLessons.includes(l.id)).length} / {selectedPath.lessons.length} Lessons Finished
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-[#DCD2FF] dark:border-[#DCD2FF]/20 pb-2 overflow-x-auto">
          {[
            { id: 'lessons', label: 'Lessons & Exercises' },
            { id: 'youtube', label: '🎥 YouTube Video Lectures' },
            { id: 'notes', label: '⚡ Quick Revision Short Notes' },
            { id: 'installation', label: 'Tools & Installation' },
            { id: 'projects', label: 'Mini & Capstone Projects' },
            { id: 'errors', label: 'Common Errors & Solutions' },
            { id: 'resources', label: 'Recommended Resources' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'y2k-holographic-btn text-[#44315F] font-extrabold'
                  : 'text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] hover:bg-[#DCD2FF]/35 dark:hover:bg-[#44315F]/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content 1: Lessons & Interactive Coding */}
        {activeTab === 'lessons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2">
            {/* Sidebar Lesson List */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center justify-between text-xs text-[#6A528C] dark:text-[#DCD2FF]">
                <span>Modules</span>
                <div className="flex items-center gap-1 bg-[#FCFAFF] dark:bg-[#2D1E45] p-1 rounded-lg border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                  {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setLevelFilter(lvl as any)}
                      className={`px-2 py-0.5 text-[10px] rounded transition-colors ${
                        levelFilter === lvl
                          ? 'bg-[#DCD2FF] dark:bg-[#B8DFFF] text-[#44315F] font-bold'
                          : 'text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                {filteredLessons.map((lesson) => {
                  const isSelected = selectedLesson.id === lesson.id;
                  const isDone = completedLessons.includes(lesson.id);

                  return (
                    <div
                      key={lesson.id}
                      onClick={() => setSelectedLesson(lesson)}
                      className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex items-start gap-3 ${
                        isSelected
                          ? 'bg-[#DCD2FF]/45 dark:bg-[#44315F] border-[#B8DFFF] text-[#44315F] dark:text-[#FCFAFF] shadow-sm'
                          : 'bg-[#FCFAFF]/85 dark:bg-[#2D1E45]/60 border-[#DCD2FF] dark:border-[#DCD2FF]/20 text-[#44315F] dark:text-[#DCD2FF] hover:border-[#B8DFFF]'
                      }`}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLessonComplete(lesson.id);
                        }}
                        className={`mt-0.5 shrink-0 ${
                          isDone ? 'text-[#44315F] dark:text-[#FFF0A8]' : 'text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FFF0A8]'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>

                      <div className="space-y-1 flex-1">
                        <div className="flex items-center justify-between text-[11px] text-[#6A528C] dark:text-[#B8DFFF]">
                          <span>{lesson.level}</span>
                          <span className="font-mono">{lesson.duration}</span>
                        </div>
                        <h4 className="text-xs font-bold text-[#44315F] dark:text-[#FCFAFF] line-clamp-1">{lesson.title}</h4>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Main Lesson Viewer */}
            <div className="lg:col-span-8 space-y-6 bg-[#FCFAFF]/90 dark:bg-[#2D1E45]/85 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-2xl p-6">
              <div className="flex items-center justify-between border-b border-[#DCD2FF] dark:border-[#DCD2FF]/20 pb-4">
                <div>
                  <div className="text-xs text-[#6A528C] dark:text-[#FFF0A8] font-mono">
                    {selectedLesson.level} Level · {selectedLesson.duration}
                  </div>
                  <h3 className="text-xl font-bold text-[#44315F] dark:text-[#FCFAFF] mt-1 font-display">{selectedLesson.title}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveTab('youtube')}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#DCD2FF]/50 dark:bg-[#44315F] text-[#44315F] dark:text-[#B8DFFF] border border-[#DCD2FF] dark:border-[#DCD2FF]/30 hover:bg-[#F6C5E8]/40 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Watch Video Lectures</span>
                  </button>

                  <button
                    onClick={() => toggleLessonComplete(selectedLesson.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${
                      completedLessons.includes(selectedLesson.id)
                        ? 'bg-[#FFF0A8]/55 dark:bg-[#FFF0A8]/25 text-[#44315F] dark:text-[#FFF0A8] border-[#FFF0A8]'
                        : 'bg-white dark:bg-[#44315F] text-[#44315F] dark:text-[#FCFAFF] border-[#DCD2FF] dark:border-[#DCD2FF]/25'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {completedLessons.includes(selectedLesson.id) ? 'Completed' : 'Mark as Complete'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="prose prose-xs sm:prose-sm max-w-none text-[#44315F] dark:text-[#FCFAFF]/90 leading-relaxed whitespace-pre-line font-sans">
                {selectedLesson.contentMarkdown}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white dark:bg-[#44315F]/70 border border-[#DCD2FF] dark:border-[#DCD2FF]/20 p-4 rounded-xl text-xs">
                <div>
                  <span className="text-[#6A528C] dark:text-[#B8DFFF] font-semibold">Prerequisites:</span>
                  <ul className="list-disc list-inside text-[#44315F] dark:text-[#FCFAFF] mt-1 space-y-0.5">
                    {selectedLesson.prerequisites.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="text-[#6A528C] dark:text-[#F6C5E8] font-semibold">Required Tools:</span>
                  <ul className="list-disc list-inside text-[#44315F] dark:text-[#FCFAFF] mt-1 space-y-0.5">
                    {selectedLesson.requiredTools.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {selectedLesson.exercise && (
                <div className="border border-[#DCD2FF] dark:border-[#DCD2FF]/35 rounded-2xl p-5 bg-white dark:bg-[#44315F]/75 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Code2 className="w-4 h-4 text-[#44315F] dark:text-[#FFF0A8]" />
                      <h4 className="text-sm font-bold text-[#44315F] dark:text-[#FCFAFF]">
                        Practical Exercise: {selectedLesson.exercise.title}
                      </h4>
                    </div>
                    <button
                      onClick={() => onOpenAiBuddyWithContext(`Lesson: ${selectedLesson.title}, Exercise: ${selectedLesson.exercise?.title}`)}
                      className="text-xs text-[#44315F] dark:text-[#FFF0A8] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ask AI for Help</span>
                    </button>
                  </div>

                  <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]">{selectedLesson.exercise.description}</p>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#6A528C] dark:text-[#DCD2FF] bg-[#FCFAFF] dark:bg-[#2D1E45] px-3 py-1.5 rounded-t-lg border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                      <span>Interactive Code Sandbox</span>
                      <button
                        onClick={() => setUserCode(selectedLesson.exercise?.initialCode || '')}
                        className="hover:text-[#44315F] dark:hover:text-[#FFF0A8] flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    </div>
                    <textarea
                      value={userCode}
                      onChange={(e) => setUserCode(e.target.value)}
                      rows={6}
                      className="w-full font-mono text-xs p-3 bg-[#2D1E45] text-[#FFF0A8] border border-[#DCD2FF]/35 rounded-b-lg focus:outline-none focus:border-[#B8DFFF] resize-y"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => setShowHint(!showHint)}
                      className="text-xs text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF]"
                    >
                      {showHint ? 'Hide Hint' : '💡 Show Hint'}
                    </button>

                    <button
                      onClick={runCodeExercise}
                      className="y2k-holographic-btn px-4 py-2 text-xs font-extrabold font-rounded text-[#44315F] rounded-xl flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Run & Test Code</span>
                    </button>
                  </div>

                  {showHint && (
                    <div className="p-3.5 rounded-2xl bg-[#FFF0A8]/35 dark:bg-[#FFF0A8]/12 border border-[#DCD2FF] dark:border-[#FFF0A8]/30 text-xs text-[#44315F] dark:text-[#FFF0A8] font-medium">
                      Hint: {selectedLesson.exercise.hint}
                    </div>
                  )}

                  {exerciseOutput && (
                    <div className="p-3.5 rounded-2xl bg-[#1E1330] border border-[#B8DFFF]/45 text-xs font-mono text-[#B8DFFF] space-y-1 shadow-inner">
                      <div className="text-[10px] text-[#DCD2FF]/75 uppercase font-bold tracking-wider">Console Output</div>
                      <pre className="whitespace-pre-wrap">{exerciseOutput}</pre>
                    </div>
                  )}

                  {exerciseError && (
                    <div className="p-3.5 rounded-2xl bg-[#2D1E45] border border-[#F6C5E8]/55 text-xs font-mono text-[#F6C5E8] space-y-1 shadow-inner">
                      <div className="text-[10px] text-[#F6C5E8]/80 uppercase font-bold tracking-wider">Error Output</div>
                      <pre className="whitespace-pre-wrap">{exerciseError}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab Content: YouTube Video Lectures */}
        {activeTab === 'youtube' && (
          <div className="space-y-6 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-4 rounded-2xl border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-xl bg-gradient-to-br from-[#F6C5E8] to-[#FFF0A8] border border-white/70 shadow-sm">
                    <Video className="w-4 h-4 text-[#44315F]" />
                  </div>
                  <h3 className="text-lg font-bold font-display text-[#44315F] dark:text-[#FCFAFF]">
                    YouTube Video Lectures — {selectedPath.title}
                  </h3>
                </div>
                <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
                  Watch curated full-length video courses, crash courses, and hands-on coding tutorials embedded directly in Hackathon Buddy.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#6A528C] dark:text-[#DCD2FF]/70" />
                  <input
                    type="text"
                    placeholder="Search lectures..."
                    value={videoSearchQuery}
                    onChange={(e) => setVideoSearchQuery(e.target.value)}
                    className="pl-8 pr-3 py-1.5 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl text-xs text-[#44315F] dark:text-[#FCFAFF] placeholder-[#6A528C]/60 dark:placeholder-[#DCD2FF]/50 focus:outline-none focus:border-[#B8DFFF] w-44 sm:w-56"
                  />
                </div>

                <div className="flex items-center gap-1 y2k-chrome-surface p-1 rounded-xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs">
                  {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setVideoLevelFilter(lvl as any)}
                      className={`px-2.5 py-1 text-[10px] rounded-lg transition-all cursor-pointer font-rounded ${
                        videoLevelFilter === lvl
                          ? 'y2k-holographic-btn text-[#44315F] font-extrabold'
                          : 'text-[#6A528C] dark:text-[#DCD2FF]/75 hover:text-[#44315F] dark:hover:text-[#FCFAFF] font-semibold'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Video Grid */}
            {(() => {
              const lectures = selectedPath.videoLectures || [];
              const filtered = lectures.filter((v) => {
                const matchesSearch = v.title.toLowerCase().includes(videoSearchQuery.toLowerCase()) ||
                  v.channelName.toLowerCase().includes(videoSearchQuery.toLowerCase()) ||
                  v.topicsCovered.some(t => t.toLowerCase().includes(videoSearchQuery.toLowerCase()));
                const matchesLevel = videoLevelFilter === 'All' ? true : v.level === videoLevelFilter;
                return matchesSearch && matchesLevel;
              });

              if (filtered.length === 0) {
                return (
                  <div className="p-12 text-center text-xs text-[#6A528C] dark:text-[#DCD2FF]/75 glass-panel rounded-2xl border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                    No video lectures found matching "{videoSearchQuery}". Try adjusting your search query or level filter!
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filtered.map((video) => {
                    const isWatched = watchedVideos.includes(video.id);
                    return (
                      <div
                        key={video.id}
                        className="glass-panel-elevated border border-[#DCD2FF] dark:border-[#DCD2FF]/25 hover:border-[#B8DFFF] rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between group transition-all"
                      >
                        {/* Thumbnail Container */}
                        <div className="relative aspect-video bg-[#1E1330] overflow-hidden cursor-pointer" onClick={() => setActiveVideo(video)}>
                          <img
                            src={`https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`}
                            alt={video.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90 group-hover:opacity-100"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#291B3E]/85 via-transparent to-transparent flex items-center justify-center">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F6C5E8] to-[#FFF0A8] text-[#44315F] flex items-center justify-center shadow-lg border-2 border-white/80 group-hover:scale-110 transition-transform">
                              <Play className="w-6 h-6 ml-0.5 fill-current" />
                            </div>
                          </div>
                          <div className="absolute bottom-2 right-2 bg-[#1E1330]/90 text-[#FFF0A8] border border-[#DCD2FF]/30 px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold">
                            {video.duration}
                          </div>
                          {video.isPopular && (
                            <div className="absolute top-2 left-2 bg-gradient-to-r from-[#F6C5E8] via-[#FFF0A8] to-[#B8DFFF] text-[#44315F] text-[10px] font-extrabold font-rounded px-2.5 py-0.5 rounded-full shadow border border-white/70">
                              🔥 Popular Tutorial
                            </div>
                          )}
                        </div>

                        {/* Video Information */}
                        <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-bold text-[#44315F] dark:text-[#F6C5E8]">{video.channelName}</span>
                              <span className="y2k-chrome-surface border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[#44315F] dark:text-[#DCD2FF] px-2 py-0.5 rounded-lg text-[10px] font-bold">{video.level}</span>
                            </div>
                            <h4 className="font-bold font-display text-sm text-[#44315F] dark:text-[#FCFAFF] line-clamp-2 leading-snug group-hover:text-[#6A528C] dark:group-hover:text-[#FFF0A8] transition-colors">
                              {video.title}
                            </h4>
                            <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80 line-clamp-2 leading-relaxed">
                              {video.description}
                            </p>
                          </div>

                          <div className="space-y-3 pt-2 border-t border-[#DCD2FF]/50 dark:border-[#DCD2FF]/15">
                            <div className="flex flex-wrap gap-1.5">
                              {video.topicsCovered.map((topic, i) => (
                                <span key={i} className="text-[10px] bg-[#DCD2FF]/40 dark:bg-[#291B3E] text-[#44315F] dark:text-[#B8DFFF] border border-[#DCD2FF]/70 dark:border-[#DCD2FF]/20 px-2 py-0.5 rounded-lg font-mono font-semibold">
                                  #{topic}
                                </span>
                              ))}
                            </div>

                            <div className="flex items-center justify-between pt-1">
                              <button
                                onClick={() => setActiveVideo(video)}
                                className="y2k-holographic-btn px-3.5 py-1.5 text-[#44315F] text-xs font-extrabold font-rounded rounded-xl flex items-center gap-1.5 cursor-pointer"
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                                <span>Watch Lecture</span>
                              </button>

                              <button
                                onClick={() => toggleVideoWatched(video.id)}
                                className={`px-2.5 py-1.5 text-xs font-bold font-rounded rounded-xl border transition-all flex items-center gap-1 cursor-pointer ${
                                  isWatched
                                    ? 'bg-[#B8DFFF]/35 dark:bg-[#B8DFFF]/15 text-[#44315F] dark:text-[#B8DFFF] border-[#B8DFFF]/70'
                                    : 'y2k-chrome-surface text-[#6A528C] dark:text-[#DCD2FF]/80 border-[#DCD2FF] dark:border-[#DCD2FF]/25 hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
                                }`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{isWatched ? 'Watched' : 'Mark Watched'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        )}

        {/* Tab Content: Quick Revision Short Notes */}
        {activeTab === 'notes' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-[#DCD2FF]/60 dark:border-[#DCD2FF]/20 pb-3">
              <div>
                <h3 className="text-lg font-bold font-display text-[#44315F] dark:text-[#FCFAFF] flex items-center gap-2">
                  <Zap className="w-5 h-5 text-[#44315F] dark:text-[#FFF0A8]" />
                  <span>Quick Revision Short Notes & Cheat Sheets</span>
                </h3>
                <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
                  Essential definitions, syntax snippets, pro tips, and common pitfalls for {selectedPath.title}.
                </p>
              </div>
            </div>

            {selectedPath.shortNotes && selectedPath.shortNotes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {selectedPath.shortNotes.map((note, idx) => (
                  <div
                    key={idx}
                    className="glass-panel border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-2xl p-5 space-y-4 shadow-sm relative"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#44315F] dark:text-[#FCFAFF] flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-[#44315F] dark:text-[#FFF0A8]" />
                        <span>{note.topic}</span>
                      </span>
                      <span className="text-[10px] font-mono bg-[#DCD2FF]/50 dark:bg-[#44315F] text-[#44315F] dark:text-[#FFF0A8] px-2 py-0.5 rounded border border-[#DCD2FF] font-semibold">
                        Topic Note #{idx + 1}
                      </span>
                    </div>

                    <div className="p-3 bg-white dark:bg-[#44315F] rounded-xl border border-[#DCD2FF] dark:border-[#DCD2FF]/20 text-xs space-y-1">
                      <span className="font-bold text-[#6A528C] dark:text-[#B8DFFF] text-[10px] uppercase font-mono">Key Takeaway</span>
                      <p className="text-[#44315F] dark:text-[#FCFAFF] leading-relaxed">{note.keyTakeaway}</p>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#6A528C] dark:text-[#DCD2FF]">
                        <span>Essential Syntax / Snippet</span>
                        <button
                          onClick={() => handleCopyNoteCode(note.essentialCodeOrCommand, idx)}
                          className="flex items-center gap-1 text-[#44315F] dark:text-[#FFF0A8] hover:underline cursor-pointer"
                        >
                          {copiedNoteIndex === idx ? <Check className="w-3 h-3 text-[#44315F] dark:text-[#FFF0A8]" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedNoteIndex === idx ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <pre className="p-3 bg-[#2D1E45] text-[#FFF0A8] font-mono text-xs rounded-xl border border-[#DCD2FF]/30 overflow-x-auto">
                        {note.essentialCodeOrCommand}
                      </pre>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 bg-[#DCD2FF]/35 dark:bg-[#44315F]/60 border border-[#DCD2FF] rounded-xl space-y-1 text-[#44315F] dark:text-[#DCD2FF]">
                        <span className="font-bold flex items-center gap-1 text-[10px] uppercase font-mono text-[#44315F] dark:text-[#B8DFFF]">
                          <Lightbulb className="w-3 h-3" />
                          <span>Pro Tip</span>
                        </span>
                        <p className="text-[11px] leading-snug">{note.proTip}</p>
                      </div>

                      <div className="p-3 bg-[#F6C5E8]/30 dark:bg-[#F6C5E8]/15 border border-[#F6C5E8] rounded-xl space-y-1 text-[#44315F] dark:text-[#F6C5E8]">
                        <span className="font-bold flex items-center gap-1 text-[10px] uppercase font-mono text-[#44315F] dark:text-[#F6C5E8]">
                          <ShieldAlert className="w-3 h-3" />
                          <span>Pitfall to Avoid</span>
                        </span>
                        <p className="text-[11px] leading-snug">{note.pitfallToAvoid}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-[#6A528C] dark:text-[#DCD2FF] bg-[#FCFAFF] dark:bg-[#2D1E45] rounded-2xl border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                Short notes coming soon for this track! Check the Lessons tab for complete explanations.
              </div>
            )}
          </div>
        )}

        {/* Tab Content 2: Installation */}
        {activeTab === 'installation' && (
          <div className="space-y-6">
            <div className="bg-[#FCFAFF] dark:bg-[#2D1E45] border border-[#DCD2FF] dark:border-[#DCD2FF]/20 p-6 rounded-2xl space-y-4">
              <h3 className="text-lg font-bold text-[#44315F] dark:text-[#FCFAFF]">Required Software & Installation Guide</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-2">
                  <h4 className="font-semibold text-[#6A528C] dark:text-[#B8DFFF] uppercase">Prerequisites</h4>
                  <ul className="space-y-1 text-[#44315F] dark:text-[#DCD2FF] list-disc list-inside">
                    {selectedPath.prerequisites.map((req, i) => (
                      <li key={i}>{req}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold text-[#6A528C] dark:text-[#F6C5E8] uppercase">Required Software</h4>
                  <ul className="space-y-1 text-[#44315F] dark:text-[#DCD2FF] list-disc list-inside">
                    {selectedPath.requiredSoftware.map((sw, i) => (
                      <li key={i}>{sw}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-[#DCD2FF] dark:border-[#DCD2FF]/20 space-y-3">
                <h4 className="text-xs font-semibold text-[#44315F] dark:text-[#FFF0A8] uppercase font-mono">Step-by-Step Installation Instructions</h4>
                <ol className="space-y-2 text-xs text-[#44315F] dark:text-[#FCFAFF] list-decimal list-inside font-mono">
                  {selectedPath.installationSteps.map((step, i) => (
                    <li key={i} className="bg-white dark:bg-[#44315F] p-2.5 rounded-lg border border-[#DCD2FF] dark:border-[#DCD2FF]/25">{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* Tab Content 3: Projects */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-[#44315F] dark:text-[#FCFAFF]">Mini & Real-World Capstone Projects</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {selectedPath.miniProjects.map((mp) => (
                <div key={mp.id} className="bg-[#FCFAFF] dark:bg-[#2D1E45]/80 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#44315F] dark:text-[#FFF0A8]">{mp.difficulty} Mini-Project</span>
                    <span className="font-mono text-[#6A528C] dark:text-[#B8DFFF]">{mp.estimatedTime}</span>
                  </div>
                  <h4 className="text-base font-bold text-[#44315F] dark:text-[#FCFAFF]">{mp.title}</h4>
                  <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]">{mp.description}</p>
                  
                  <div className="space-y-2 pt-2">
                    <span className="text-[11px] text-[#6A528C] dark:text-[#B8DFFF] font-semibold uppercase">Steps:</span>
                    <ol className="list-decimal list-inside text-xs text-[#44315F] dark:text-[#FCFAFF]/90 space-y-1">
                      {mp.steps.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              ))}

              {selectedPath.realWorldProjects.map((rp, idx) => (
                <div key={idx} className="bg-[#DCD2FF]/35 dark:bg-[#44315F]/80 border border-[#DCD2FF] dark:border-[#B8DFFF]/40 rounded-2xl p-5 space-y-4">
                  <div className="text-xs font-semibold text-[#44315F] dark:text-[#FFF0A8]">Real-World Hackathon Project</div>
                  <h4 className="text-base font-bold text-[#44315F] dark:text-[#FCFAFF]">{rp.title}</h4>
                  <p className="text-xs text-[#44315F] dark:text-[#DCD2FF]">{rp.description}</p>

                  <div className="p-3 bg-white dark:bg-[#2D1E45]/80 border border-[#DCD2FF] dark:border-[#DCD2FF]/35 rounded-xl text-xs text-[#44315F] dark:text-[#FCFAFF] space-y-1">
                    <span className="font-bold text-[#44315F] dark:text-[#FFF0A8]">💡 Hackathon Pitch Concept:</span>
                    <p>{rp.hackathonIdea}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Content 4: Common Errors */}
        {activeTab === 'errors' && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-[#44315F] dark:text-[#FCFAFF]">Common Mistakes, Bugs & Fixes</h3>

            <div className="space-y-4">
              {selectedPath.commonErrors.map((err, i) => (
                <div key={i} className="bg-[#FCFAFF] dark:bg-[#2D1E45]/80 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-[#44315F] dark:text-[#FFF0A8] text-sm font-bold">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{err.errorTitle}</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-3 bg-white dark:bg-[#44315F] rounded-lg border border-[#DCD2FF] space-y-1">
                      <span className="text-[#6A528C] dark:text-[#B8DFFF] font-semibold">Symptom:</span>
                      <p className="text-[#44315F] dark:text-[#FCFAFF]">{err.symptom}</p>
                    </div>
                    <div className="p-3 bg-white dark:bg-[#44315F] rounded-lg border border-[#DCD2FF] space-y-1">
                      <span className="text-[#6A528C] dark:text-[#F6C5E8] font-semibold">Root Cause:</span>
                      <p className="text-[#44315F] dark:text-[#FCFAFF]">{err.cause}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] font-mono text-[#44315F] dark:text-[#FFF0A8] uppercase">Corrected Solution Code</span>
                    <pre className="p-3 bg-[#2D1E45] text-[#FFF0A8] font-mono text-xs rounded-lg border border-[#DCD2FF]/30 overflow-x-auto">
                      {err.solutionCode}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Content 5: Resources */}
        {activeTab === 'resources' && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-[#44315F] dark:text-[#FCFAFF]">Recommended Resources</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {selectedPath.resources.map((res, idx) => (
                <a
                  key={idx}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#FCFAFF] dark:bg-[#2D1E45]/80 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 hover:border-[#B8DFFF] p-4 rounded-2xl flex items-center justify-between text-xs text-[#44315F] dark:text-[#FCFAFF] transition-colors group"
                >
                  <div>
                    <div className="font-bold text-[#44315F] dark:text-[#FCFAFF] group-hover:text-[#6D4DA8] dark:group-hover:text-[#FFF0A8] transition-colors">{res.name}</div>
                    <div className="text-[10px] text-[#6A528C] dark:text-[#DCD2FF] mt-1">{res.type}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#6A528C] dark:text-[#B8DFFF]" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Embedded YouTube Player Modal */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 bg-[#291B3E]/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#44315F] border border-[#DCD2FF]/35 rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DCD2FF]/20 bg-[#2D1E45]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#F6C5E8]/25 text-[#F6C5E8] flex items-center justify-center shrink-0">
                  <Video className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-[#FFF0A8] uppercase font-semibold">{activeVideo.channelName} · {activeVideo.duration}</span>
                  <h3 className="text-sm font-bold text-[#FCFAFF] line-clamp-1">{activeVideo.title}</h3>
                </div>
              </div>

              <button
                onClick={() => setActiveVideo(null)}
                className="p-1.5 rounded-lg text-[#DCD2FF] hover:text-[#FCFAFF] hover:bg-[#44315F] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-video w-full bg-black shrink-0">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?autoplay=1`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>

            <div className="p-6 space-y-4 bg-[#44315F] overflow-y-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-base font-bold text-[#FCFAFF]">{activeVideo.title}</h4>
                  <p className="text-xs text-[#DCD2FF] mt-1">{activeVideo.description}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleVideoWatched(activeVideo.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${
                      watchedVideos.includes(activeVideo.id)
                        ? 'bg-[#FFF0A8]/25 text-[#FFF0A8] border-[#FFF0A8]/60'
                        : 'bg-[#2D1E45] text-[#DCD2FF] border-[#DCD2FF]/30 hover:text-[#FCFAFF]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{watchedVideos.includes(activeVideo.id) ? 'Completed' : 'Mark Watched'}</span>
                  </button>

                  <a
                    href={activeVideo.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>YouTube.com</span>
                  </a>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#DCD2FF]/20">
                <span className="text-xs font-mono text-[#FFF0A8] font-semibold uppercase">Topics & Key Concepts Covered:</span>
                <div className="flex flex-wrap gap-2">
                  {activeVideo.topicsCovered.map((topic, idx) => (
                    <span key={idx} className="text-xs bg-[#2D1E45] text-[#DCD2FF] px-2.5 py-1 rounded-lg border border-[#DCD2FF]/25 font-mono">
                      #{topic}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
