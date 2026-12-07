import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { 
  CheckCircle, Play, Code2, AlertTriangle, BookOpen, Download, 
  Terminal, ExternalLink, ChevronRight, CheckCircle2, RotateCcw, Sparkles,
  Zap, Copy, Check, ShieldAlert, Lightbulb, FileText, Video, Search, X, Lock, Unlock, Award, ArrowRight, Wrench, CheckSquare, Square, Star
} from 'lucide-react';
import { LEARNING_PATHS } from '../data/learningPaths';
import { LearningPath, Lesson, Level, ShortNote, VideoLecture } from '../types';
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

const CELEBRATION_SPARKS = [
  { x: -75, y: -42, color: '#D5FF72', size: 'w-2.5 h-2.5' },
  { x: 68, y: -48, color: '#B9A1E8', size: 'w-2 h-2' },
  { x: -38, y: -68, color: '#F8F5F0', size: 'w-2 h-2' },
  { x: 34, y: -64, color: '#D5FF72', size: 'w-3 h-3' },
  { x: 96, y: -18, color: '#B9A1E8', size: 'w-2 h-2' },
  { x: -95, y: -12, color: '#D5FF72', size: 'w-2 h-2' },
  { x: 0, y: -74, color: '#D5FF72', size: 'w-2.5 h-2.5' },
  { x: 54, y: -22, color: '#8E7AAE', size: 'w-2 h-2' },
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
      <div className="border-b border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#6D4DA8] dark:text-[#D5FF72]">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Gamified Adventure Map &amp; Learning Roadmap</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#211A29] dark:text-[#F8F5F0] tracking-tight font-display">
            From Confusion to Live Hackathon Launch
          </h1>
          <p className="text-sm text-[#6E5C8A] dark:text-[#B9A1E8] max-w-2xl">
            Complete the 9 step-by-step Missions on your adventure map to earn XP and build your hackathon project, then dive into dedicated technology tracks.
          </p>
        </div>

        <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl glass-panel shrink-0">
          <Award className="w-5 h-5 text-[#6D4DA8] dark:text-[#D5FF72]" />
          <div>
            <div className="text-sm font-extrabold font-mono text-[#211A29] dark:text-[#F8F5F0] tabular-nums">
              {totalXp} XP · {journeyPercent}%
            </div>
            <div className="text-[11px] text-[#6E5C8A] dark:text-[#8E7AAE]">
              {completedStagesSet.size}/{HACKATHON_STAGES.length} Missions Completed
            </div>
          </div>
        </div>
      </div>

      {/* Gamified 9-Mission Hackathon Adventure Map */}
      <section className="glass-panel-elevated rounded-3xl p-5 sm:p-7 space-y-6 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#211A29] dark:text-[#F8F5F0] font-display">
              9-Mission Hackathon Adventure Map
            </h2>
            <p className="text-xs text-[#6E5C8A] dark:text-[#B9A1E8]">
              Select any mission node to inspect its beginner guide, recommended tools, practical checklist, and matching workspace.
            </p>
          </div>
          <div className="w-full sm:w-56 bg-[#8E7AAE]/20 dark:bg-[#211A29] h-3 rounded-full overflow-hidden border border-[#B9A1E8]/20">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${journeyPercent}%` }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="h-full bg-gradient-to-r from-[#B9A1E8] to-[#D5FF72] rounded-full"
            />
          </div>
        </div>

        {/* Connected 9-Mission Adventure Node Rail with Animated SVG Winding Path */}
        <div className="relative pt-2">
          <svg
            aria-hidden="true"
            viewBox="0 0 900 56"
            preserveAspectRatio="none"
            className="hidden lg:block absolute top-1/2 -translate-y-1/2 left-4 right-4 w-[calc(100%-2rem)] h-12 pointer-events-none z-0"
          >
            <path
              d="M 20 28 C 110 8, 160 48, 250 28 C 340 8, 390 48, 480 28 C 570 8, 620 48, 710 28 C 780 12, 835 36, 880 28"
              fill="none"
              stroke="#8E7AAE"
              strokeOpacity="0.3"
              strokeWidth="3"
              strokeDasharray="6 6"
            />
            <motion.path
              d="M 20 28 C 110 8, 160 48, 250 28 C 340 8, 390 48, 480 28 C 570 8, 620 48, 710 28 C 780 12, 835 36, 880 28"
              fill="none"
              stroke="#D5FF72"
              strokeWidth="3.5"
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

              return (
                <motion.button
                  key={stage.id}
                  type="button"
                  whileHover={prefersReduced ? undefined : { y: -3 }}
                  onClick={() => setSelectedStageId(stage.id)}
                  className={`relative p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 backdrop-blur-md ${
                    isSelected
                      ? 'bg-[#30253A] text-[#F8F5F0] border-[#D5FF72] shadow-lg shadow-[#D5FF72]/20 ring-2 ring-[#D5FF72]/45'
                      : isDone
                      ? 'bg-[#D5FF72]/20 border-[#D5FF72]/60 text-[#211A29] dark:text-[#D5FF72]'
                      : isUnlocked
                      ? 'bg-[#F8F5F0]/90 dark:bg-[#211A29]/85 border-[#8E7AAE]/30 dark:border-[#B9A1E8]/20 hover:border-[#D5FF72]/50 text-[#211A29] dark:text-[#F8F5F0]'
                      : 'bg-[#F8F5F0]/60 dark:bg-[#211A29]/45 border-[#8E7AAE]/20 dark:border-[#B9A1E8]/10 opacity-60 text-[#6E5C8A] dark:text-[#8E7AAE]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-mono font-bold ${
                        isSelected
                          ? 'text-[#D5FF72]'
                          : isDone
                          ? 'text-[#211A29] dark:text-[#D5FF72]'
                          : 'text-[#6D4DA8] dark:text-[#B9A1E8]'
                      }`}
                    >
                      0{stage.order}
                    </span>
                    <motion.span
                      animate={
                        isSelected && !prefersReduced
                          ? { y: [0, -3, 0] }
                          : undefined
                      }
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#30253A] dark:text-[#D5FF72]" />
                      ) : isUnlocked ? (
                        <Unlock className={`w-3 h-3 ${isSelected ? 'text-[#D5FF72]' : 'text-[#8E7AAE]'}`} />
                      ) : (
                        <Lock className="w-3 h-3 text-[#8E7AAE]" />
                      )}
                    </motion.span>
                  </div>
                  <div className="text-xs font-bold truncate">{stage.shortTitle}</div>
                  <div
                    className={`text-[10px] font-mono ${
                      isSelected ? 'text-[#B9A1E8]' : 'text-[#6E5C8A] dark:text-[#8E7AAE]'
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
          className="rounded-2xl bg-[#F8F5F0]/90 dark:bg-[#211A29]/90 border border-[#8E7AAE]/30 dark:border-[#B9A1E8]/20 p-6 space-y-6 relative overflow-hidden"
        >
          <AnimatePresence>
            {justCompletedStageId === selectedStage.id && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                className="relative p-4 rounded-2xl bg-gradient-to-r from-[#D5FF72]/25 via-[#B9A1E8]/20 to-[#30253A]/30 border border-[#D5FF72]/60 flex items-center justify-between gap-3 overflow-visible"
              >
                {/* Acid Lime + Lavender Celebration Particle Burst */}
                {!prefersReduced && (
                  <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2">
                    {CELEBRATION_SPARKS.map((spark, i) => (
                      <motion.span
                        key={i}
                        initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                        animate={{ x: spark.x, y: spark.y, scale: [0, 1.3, 0], opacity: [1, 1, 0] }}
                        transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1], delay: i * 0.03 }}
                        style={{ backgroundColor: spark.color }}
                        className={`absolute rounded-full ${spark.size}`}
                      />
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2.5 text-xs font-bold text-[#211A29] dark:text-[#D5FF72]">
                  <Star className="w-4 h-4 fill-current shrink-0" />
                  <span>
                    Mission 0{selectedStage.order} completed! +{selectedStage.xp} XP &amp; badge unlocked.
                  </span>
                </div>
                {selectedStageIdx < HACKATHON_STAGES.length - 1 && (
                  <button
                    type="button"
                    onClick={() => setSelectedStageId(HACKATHON_STAGES[selectedStageIdx + 1].id)}
                    className="px-3.5 py-1.5 rounded-xl bg-[#D5FF72] text-[#211A29] text-[11px] font-extrabold cursor-pointer whitespace-nowrap shadow-md"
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
                <span className="text-[#6D4DA8] dark:text-[#D5FF72] font-bold">
                  MISSION 0{selectedStage.order}
                </span>
                <span className="text-[#8E7AAE]">✦</span>
                <span className="text-[#6D4DA8] dark:text-[#B9A1E8]">
                  +{selectedStage.xp} XP
                </span>
                <span className="text-[#8E7AAE]">✦</span>
                <span className={selectedStageDone ? 'text-[#4D7C0F] dark:text-[#D5FF72] font-semibold' : selectedStageUnlocked ? 'text-[#6D4DA8] dark:text-[#B9A1E8] font-semibold' : 'text-[#8E7AAE]'}>
                  {selectedStageDone ? 'Badge Unlocked' : selectedStageUnlocked ? 'Active / Unlocked' : 'Upcoming (Complete earlier mission to unlock)'}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-extrabold text-[#211A29] dark:text-[#F8F5F0] tracking-tight font-display">
                {selectedStage.order.toString().padStart(2, '0')}. {selectedStage.title}{' '}
                <span className="text-base font-semibold text-[#6E5C8A] dark:text-[#B9A1E8]">
                  — {selectedStage.subtitle}
                </span>
              </h3>

              <p className="text-sm text-[#30253A] dark:text-[#F8F5F0]/90 leading-relaxed">
                {selectedStage.intro}
              </p>

              <div className="p-4 rounded-2xl bg-white dark:bg-[#30253A]/75 border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/20 space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#6D4DA8] dark:text-[#D5FF72]">
                  Beginner Explanation
                </div>
                <p className="text-xs sm:text-sm text-[#30253A] dark:text-[#B9A1E8] leading-relaxed">
                  {selectedStage.beginnerExplanation}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap lg:flex-col items-stretch gap-2.5 shrink-0 lg:w-56">
              <MagneticButton
                onClick={() => toggleStageComplete(selectedStage.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                  selectedStageDone
                    ? 'bg-[#D5FF72]/25 text-[#211A29] dark:text-[#D5FF72] border border-[#D5FF72]/60'
                    : 'bg-[#D5FF72] text-[#211A29] hover:brightness-105 shadow-md shadow-[#D5FF72]/15'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{selectedStageDone ? 'Mission Completed' : 'Mark as Complete'}</span>
              </MagneticButton>

              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab(selectedStage.recommendedTab)}
                  className="px-4 py-2.5 rounded-xl bg-[#30253A] hover:bg-[#3E304B] border border-[#B9A1E8]/30 text-[#F8F5F0] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#D5FF72]" />
                </button>
              )}

              <button
                type="button"
                onClick={() => onOpenAiBuddyWithContext(selectedStage.aiPrompt)}
                className="px-4 py-2.5 rounded-xl bg-[#B9A1E8]/15 border border-[#B9A1E8]/35 text-[#30253A] dark:text-[#B9A1E8] text-xs font-semibold hover:bg-[#B9A1E8]/25 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ask AI Buddy</span>
              </button>
            </div>
          </div>

          {/* Step-by-step instructions, Interactive Tasks, Tools & Resources */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15">
            {/* Step-by-Step Instructions */}
            <div className="lg:col-span-5 space-y-2.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#6E5C8A] dark:text-[#8E7AAE]">
                Step-by-Step Instructions
              </div>
              <ol className="space-y-2">
                {selectedStage.steps.map((stepText, idx) => (
                  <li
                    key={stepText}
                    className="flex items-start gap-2.5 text-xs text-[#30253A] dark:text-[#F8F5F0]/90 leading-relaxed"
                  >
                    <span className="w-5 h-5 rounded-lg bg-[#B9A1E8]/25 text-[#30253A] dark:text-[#D5FF72] font-mono font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{stepText}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Interactive Practical Tasks */}
            <div className="lg:col-span-4 space-y-2.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#6E5C8A] dark:text-[#8E7AAE]">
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
                          ? 'bg-[#D5FF72]/20 border-[#D5FF72]/60 text-[#211A29] dark:text-[#D5FF72]'
                          : 'bg-white dark:bg-[#30253A]/60 border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15 text-[#30253A] dark:text-[#B9A1E8] hover:border-[#D5FF72]/50'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-[#30253A] dark:text-[#D5FF72] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-[#8E7AAE] shrink-0 mt-0.5" />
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
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#6E5C8A] dark:text-[#8E7AAE] mb-2">
                  Recommended Tools
                </div>
                <div className="flex flex-wrap gap-1.5 text-[11px] font-medium text-[#30253A] dark:text-[#F8F5F0]">
                  {selectedStage.recommendedTools.map((tool) => (
                    <span
                      key={tool}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[#30253A] border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/20"
                    >
                      <Wrench className="w-3 h-3 text-[#6D4DA8] dark:text-[#D5FF72]" />
                      {tool}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#6E5C8A] dark:text-[#8E7AAE] mb-2">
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
                      className="w-full text-left px-3 py-2 rounded-xl bg-white dark:bg-[#30253A]/80 hover:border-[#D5FF72]/50 border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/20 text-xs font-semibold text-[#6D4DA8] dark:text-[#D5FF72] flex items-center justify-between gap-2 cursor-pointer"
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
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-[#D5FF72] text-[#211A29] border-[#D5FF72] shadow-lg shadow-[#D5FF72]/20'
                  : 'glass-panel text-[#211A29] dark:text-[#F8F5F0] hover:border-[#D5FF72]/50'
              }`}
            >
              <span className="text-xs font-bold line-clamp-1">{path.title}</span>
              <span className={`text-[10px] font-mono mt-1 ${isSelected ? 'text-[#211A29]/80 font-bold' : 'text-[#6E5C8A] dark:text-[#8E7AAE]'}`}>
                {path.lessons.length} Lessons
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Path Header Card */}
      <div className="glass-panel rounded-2xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-[#211A29] dark:text-[#F8F5F0] font-display">{selectedPath.title}</h2>
              <span className="text-xs font-mono text-[#6D4DA8] dark:text-[#D5FF72] bg-[#D5FF72]/20 dark:bg-[#D5FF72]/15 border border-[#D5FF72]/50 px-2.5 py-0.5 rounded">
                Path Track
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#6E5C8A] dark:text-[#B9A1E8] max-w-3xl leading-relaxed">
              {selectedPath.fullIntro}
            </p>
          </div>

          {/* Progress gauge */}
          <div className="bg-[#F8F5F0] dark:bg-[#211A29]/80 border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/20 p-4 rounded-xl min-w-[200px] space-y-2 text-right">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#6E5C8A] dark:text-[#8E7AAE]">Path Progress</span>
              <span className="font-mono text-[#6D4DA8] dark:text-[#D5FF72] font-bold">{pathProgressPercent}%</span>
            </div>
            <div className="w-full bg-[#8E7AAE]/20 dark:bg-[#30253A] h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#B9A1E8] to-[#D5FF72] h-full transition-all duration-500 rounded-full"
                style={{ width: `${pathProgressPercent}%` }}
              />
            </div>
            <div className="text-[11px] text-[#6E5C8A] dark:text-[#8E7AAE] font-mono">
              {selectedPath.lessons.filter((l) => completedLessons.includes(l.id)).length} / {selectedPath.lessons.length} Lessons Finished
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15 pb-2 overflow-x-auto">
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
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#D5FF72] text-[#211A29] font-extrabold'
                  : 'text-[#6E5C8A] dark:text-[#B9A1E8] hover:text-[#211A29] dark:hover:text-[#F8F5F0] hover:bg-[#B9A1E8]/15'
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
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Modules</span>
                <div className="flex items-center gap-1 bg-[#F8F5F0] dark:bg-[#211A29] p-1 rounded-lg border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/20">
                  {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setLevelFilter(lvl as any)}
                      className={`px-2 py-0.5 text-[10px] rounded transition-colors ${
                        levelFilter === lvl
                          ? 'bg-[#D5FF72] text-[#211A29] font-bold'
                          : 'text-[#6E5C8A] dark:text-[#B9A1E8] hover:text-[#211A29] dark:hover:text-[#F8F5F0]'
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
                          ? 'bg-[#B9A1E8]/20 dark:bg-[#30253A] border-[#D5FF72] text-[#211A29] dark:text-[#F8F5F0] shadow-sm'
                          : 'bg-[#F8F5F0] dark:bg-[#211A29]/60 border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15 text-[#30253A] dark:text-[#B9A1E8] hover:border-[#D5FF72]/50'
                      }`}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLessonComplete(lesson.id);
                        }}
                        className={`mt-0.5 shrink-0 ${
                          isDone ? 'text-[#4D7C0F] dark:text-[#D5FF72]' : 'text-[#8E7AAE] hover:text-[#211A29] dark:hover:text-[#D5FF72]'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>

                      <div className="space-y-1 flex-1">
                        <div className="flex items-center justify-between text-[11px] text-[#6E5C8A] dark:text-[#8E7AAE]">
                          <span>{lesson.level}</span>
                          <span className="font-mono">{lesson.duration}</span>
                        </div>
                        <h4 className="text-xs font-bold text-[#211A29] dark:text-[#F8F5F0] line-clamp-1">{lesson.title}</h4>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Main Lesson Viewer */}
            <div className="lg:col-span-8 space-y-6 bg-[#F8F5F0] dark:bg-[#211A29]/85 border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15 rounded-xl p-6">
              <div className="flex items-center justify-between border-b border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15 pb-4">
                <div>
                  <div className="text-xs text-[#6D4DA8] dark:text-[#D5FF72] font-mono">
                    {selectedLesson.level} Level · {selectedLesson.duration}
                  </div>
                  <h3 className="text-xl font-bold text-[#211A29] dark:text-[#F8F5F0] mt-1 font-display">{selectedLesson.title}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveTab('youtube')}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#B9A1E8]/20 text-[#30253A] dark:text-[#B9A1E8] border border-[#B9A1E8]/40 hover:bg-[#B9A1E8]/30 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Watch Video Lectures</span>
                  </button>

                  <button
                    onClick={() => toggleLessonComplete(selectedLesson.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${
                      completedLessons.includes(selectedLesson.id)
                        ? 'bg-[#D5FF72]/25 text-[#211A29] dark:text-[#D5FF72] border-[#D5FF72]/60'
                        : 'bg-white dark:bg-[#30253A] text-[#30253A] dark:text-[#F8F5F0] border-[#8E7AAE]/30 dark:border-[#B9A1E8]/20'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {completedLessons.includes(selectedLesson.id) ? 'Completed' : 'Mark as Complete'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="prose prose-xs sm:prose-sm max-w-none text-[#30253A] dark:text-[#F8F5F0]/90 leading-relaxed whitespace-pre-line font-sans">
                {selectedLesson.contentMarkdown}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white dark:bg-[#30253A]/70 border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15 p-4 rounded-lg text-xs">
                <div>
                  <span className="text-[#6E5C8A] dark:text-[#B9A1E8] font-semibold">Prerequisites:</span>
                  <ul className="list-disc list-inside text-[#30253A] dark:text-[#F8F5F0] mt-1 space-y-0.5">
                    {selectedLesson.prerequisites.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="text-[#6E5C8A] dark:text-[#B9A1E8] font-semibold">Required Tools:</span>
                  <ul className="list-disc list-inside text-[#30253A] dark:text-[#F8F5F0] mt-1 space-y-0.5">
                    {selectedLesson.requiredTools.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {selectedLesson.exercise && (
                <div className="border border-[#B9A1E8]/40 rounded-xl p-5 bg-white dark:bg-[#30253A]/85 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Code2 className="w-4 h-4 text-[#6D4DA8] dark:text-[#D5FF72]" />
                      <h4 className="text-sm font-bold text-[#211A29] dark:text-[#F8F5F0]">
                        Practical Exercise: {selectedLesson.exercise.title}
                      </h4>
                    </div>
                    <button
                      onClick={() => onOpenAiBuddyWithContext(`Lesson: ${selectedLesson.title}, Exercise: ${selectedLesson.exercise?.title}`)}
                      className="text-xs text-[#6D4DA8] dark:text-[#D5FF72] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ask AI for Help</span>
                    </button>
                  </div>

                  <p className="text-xs text-[#6E5C8A] dark:text-[#B9A1E8]">{selectedLesson.exercise.description}</p>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#6E5C8A] dark:text-[#B9A1E8] bg-[#F8F5F0] dark:bg-[#211A29] px-3 py-1.5 rounded-t-lg border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/20">
                      <span>Interactive Code Sandbox</span>
                      <button
                        onClick={() => setUserCode(selectedLesson.exercise?.initialCode || '')}
                        className="hover:text-[#211A29] dark:hover:text-[#D5FF72] flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    </div>
                    <textarea
                      value={userCode}
                      onChange={(e) => setUserCode(e.target.value)}
                      rows={6}
                      className="w-full font-mono text-xs p-3 bg-[#211A29] text-[#D5FF72] border border-[#B9A1E8]/25 rounded-b-lg focus:outline-none focus:border-[#D5FF72] resize-y"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => setShowHint(!showHint)}
                      className="text-xs text-[#6E5C8A] dark:text-[#B9A1E8] hover:text-[#211A29] dark:hover:text-[#F8F5F0]"
                    >
                      {showHint ? 'Hide Hint' : '💡 Show Hint'}
                    </button>

                    <button
                      onClick={runCodeExercise}
                      className="px-4 py-2 text-xs font-extrabold text-[#211A29] bg-[#D5FF72] hover:brightness-105 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Run & Test Code</span>
                    </button>
                  </div>

                  {showHint && (
                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200">
                      Hint: {selectedLesson.exercise.hint}
                    </div>
                  )}

                  {exerciseOutput && (
                    <div className="p-3 rounded-lg bg-slate-950 border border-emerald-500/40 text-xs font-mono text-emerald-400 space-y-1">
                      <div className="text-[10px] text-slate-500 uppercase">Console Output</div>
                      <pre className="whitespace-pre-wrap">{exerciseOutput}</pre>
                    </div>
                  )}

                  {exerciseError && (
                    <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/40 text-xs font-mono text-red-300 space-y-1">
                      <div className="text-[10px] text-red-400 uppercase">Error Output</div>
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-100 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Video className="w-5 h-5 text-red-500" />
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    YouTube Video Lectures — {selectedPath.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Watch curated full-length video courses, crash courses, and hands-on coding tutorials embedded directly in Hackathon Buddy.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search lectures..."
                    value={videoSearchQuery}
                    onChange={(e) => setVideoSearchQuery(e.target.value)}
                    className="pl-8 pr-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white focus:outline-none focus:border-red-500 w-44 sm:w-56"
                  />
                </div>

                <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
                  {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setVideoLevelFilter(lvl as any)}
                      className={`px-2 py-0.5 text-[10px] rounded transition-colors ${
                        videoLevelFilter === lvl
                          ? 'bg-red-600 text-white font-bold'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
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
                  <div className="p-12 text-center text-xs text-slate-500 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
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
                        className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-red-500/50 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between group transition-all"
                      >
                        {/* Thumbnail Container */}
                        <div className="relative aspect-video bg-slate-900 overflow-hidden cursor-pointer" onClick={() => setActiveVideo(video)}>
                          <img
                            src={`https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`}
                            alt={video.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90 group-hover:opacity-100"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-center justify-center">
                            <div className="w-12 h-12 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                              <Play className="w-6 h-6 ml-0.5 fill-current" />
                            </div>
                          </div>
                          <div className="absolute bottom-2 right-2 bg-slate-950/90 text-white px-2 py-0.5 rounded text-[10px] font-mono font-bold">
                            {video.duration}
                          </div>
                          {video.isPopular && (
                            <div className="absolute top-2 left-2 bg-gradient-to-r from-red-600 to-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                              🔥 Popular Tutorial
                            </div>
                          )}
                        </div>

                        {/* Video Information */}
                        <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-semibold text-red-600 dark:text-red-400">{video.channelName}</span>
                              <span className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded text-[10px]">{video.level}</span>
                            </div>
                            <h4 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-red-500 transition-colors">
                              {video.title}
                            </h4>
                            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                              {video.description}
                            </p>
                          </div>

                          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                            <div className="flex flex-wrap gap-1">
                              {video.topicsCovered.map((topic, i) => (
                                <span key={i} className="text-[10px] bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 px-1.5 py-0.5 rounded font-mono">
                                  #{topic}
                                </span>
                              ))}
                            </div>

                            <div className="flex items-center justify-between pt-1">
                              <button
                                onClick={() => setActiveVideo(video)}
                                className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm shadow-red-600/20"
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                                <span>Watch Lecture</span>
                              </button>

                              <button
                                onClick={() => toggleVideoWatched(video.id)}
                                className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-all flex items-center gap-1 cursor-pointer ${
                                  isWatched
                                    ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white'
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
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-500" />
                  <span>Quick Revision Short Notes & Cheat Sheets</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Essential definitions, syntax snippets, pro tips, and common pitfalls for {selectedPath.title}.
                </p>
              </div>
            </div>

            {selectedPath.shortNotes && selectedPath.shortNotes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {selectedPath.shortNotes.map((note, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm relative"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#211A29] dark:text-[#F8F5F0] flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-[#6D4DA8] dark:text-[#D5FF72]" />
                        <span>{note.topic}</span>
                      </span>
                      <span className="text-[10px] font-mono bg-[#B9A1E8]/20 text-[#30253A] dark:text-[#D5FF72] px-2 py-0.5 rounded border border-[#B9A1E8]/40 font-semibold">
                        Topic Note #{idx + 1}
                      </span>
                    </div>

                    <div className="p-3 bg-white dark:bg-[#30253A] rounded-xl border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15 text-xs space-y-1">
                      <span className="font-bold text-[#6E5C8A] dark:text-[#B9A1E8] text-[10px] uppercase font-mono">Key Takeaway</span>
                      <p className="text-[#211A29] dark:text-[#F8F5F0] leading-relaxed">{note.keyTakeaway}</p>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#6E5C8A] dark:text-[#8E7AAE]">
                        <span>Essential Syntax / Snippet</span>
                        <button
                          onClick={() => handleCopyNoteCode(note.essentialCodeOrCommand, idx)}
                          className="flex items-center gap-1 text-[#6D4DA8] dark:text-[#D5FF72] hover:underline cursor-pointer"
                        >
                          {copiedNoteIndex === idx ? <Check className="w-3 h-3 text-[#D5FF72]" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedNoteIndex === idx ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <pre className="p-3 bg-[#211A29] text-[#D5FF72] font-mono text-xs rounded-xl border border-[#B9A1E8]/25 overflow-x-auto">
                        {note.essentialCodeOrCommand}
                      </pre>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded-xl space-y-1 text-purple-900 dark:text-purple-200">
                        <span className="font-bold flex items-center gap-1 text-[10px] uppercase font-mono text-purple-600 dark:text-purple-300">
                          <Lightbulb className="w-3 h-3" />
                          <span>Pro Tip</span>
                        </span>
                        <p className="text-[11px] leading-snug">{note.proTip}</p>
                      </div>

                      <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl space-y-1 text-rose-900 dark:text-rose-200">
                        <span className="font-bold flex items-center gap-1 text-[10px] uppercase font-mono text-rose-600 dark:text-rose-300">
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
              <div className="p-8 text-center text-xs text-slate-500 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
                Short notes coming soon for this track! Check the Lessons tab for complete explanations.
              </div>
            )}
          </div>
        )}

        {/* Tab Content 2: Installation */}
        {activeTab === 'installation' && (
          <div className="space-y-6">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6 rounded-xl space-y-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Required Software & Installation Guide</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-2">
                  <h4 className="font-semibold text-slate-500 dark:text-slate-400 uppercase">Prerequisites</h4>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300 list-disc list-inside">
                    {selectedPath.prerequisites.map((req, i) => (
                      <li key={i}>{req}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold text-slate-500 dark:text-slate-400 uppercase">Required Software</h4>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300 list-disc list-inside">
                    {selectedPath.requiredSoftware.map((sw, i) => (
                      <li key={i}>{sw}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-[#8E7AAE]/25 dark:border-[#B9A1E8]/15 space-y-3">
                <h4 className="text-xs font-semibold text-[#6D4DA8] dark:text-[#D5FF72] uppercase font-mono">Step-by-Step Installation Instructions</h4>
                <ol className="space-y-2 text-xs text-[#30253A] dark:text-[#F8F5F0] list-decimal list-inside font-mono">
                  {selectedPath.installationSteps.map((step, i) => (
                    <li key={i} className="bg-white dark:bg-[#30253A] p-2.5 rounded border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/20">{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* Tab Content 3: Projects */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-[#211A29] dark:text-[#F8F5F0]">Mini & Real-World Capstone Projects</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {selectedPath.miniProjects.map((mp) => (
                <div key={mp.id} className="bg-[#F8F5F0] dark:bg-[#211A29]/80 border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/20 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#6D4DA8] dark:text-[#D5FF72]">{mp.difficulty} Mini-Project</span>
                    <span className="font-mono text-[#6E5C8A] dark:text-[#8E7AAE]">{mp.estimatedTime}</span>
                  </div>
                  <h4 className="text-base font-bold text-[#211A29] dark:text-[#F8F5F0]">{mp.title}</h4>
                  <p className="text-xs text-[#6E5C8A] dark:text-[#B9A1E8]">{mp.description}</p>
                  
                  <div className="space-y-2 pt-2">
                    <span className="text-[11px] text-[#6E5C8A] dark:text-[#8E7AAE] font-semibold uppercase">Steps:</span>
                    <ol className="list-decimal list-inside text-xs text-[#30253A] dark:text-[#F8F5F0]/90 space-y-1">
                      {mp.steps.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              ))}

              {selectedPath.realWorldProjects.map((rp, idx) => (
                <div key={idx} className="bg-[#B9A1E8]/15 dark:bg-[#30253A]/85 border border-[#B9A1E8]/40 rounded-xl p-5 space-y-4">
                  <div className="text-xs font-semibold text-[#6D4DA8] dark:text-[#D5FF72]">Real-World Hackathon Project</div>
                  <h4 className="text-base font-bold text-[#211A29] dark:text-[#F8F5F0]">{rp.title}</h4>
                  <p className="text-xs text-[#30253A] dark:text-[#B9A1E8]">{rp.description}</p>

                  <div className="p-3 bg-white dark:bg-[#211A29]/80 border border-[#B9A1E8]/35 rounded-lg text-xs text-[#30253A] dark:text-[#F8F5F0] space-y-1">
                    <span className="font-bold text-[#6D4DA8] dark:text-[#D5FF72]">💡 Hackathon Pitch Concept:</span>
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
            <h3 className="text-lg font-bold text-[#211A29] dark:text-[#F8F5F0]">Common Mistakes, Bugs & Fixes</h3>

            <div className="space-y-4">
              {selectedPath.commonErrors.map((err, i) => (
                <div key={i} className="bg-[#F8F5F0] dark:bg-[#211A29]/80 border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/20 rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-[#6D4DA8] dark:text-[#D5FF72] text-sm font-bold">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{err.errorTitle}</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-3 bg-white dark:bg-[#30253A] rounded border border-[#8E7AAE]/20 space-y-1">
                      <span className="text-[#6E5C8A] dark:text-[#B9A1E8] font-semibold">Symptom:</span>
                      <p className="text-[#30253A] dark:text-[#F8F5F0]">{err.symptom}</p>
                    </div>
                    <div className="p-3 bg-white dark:bg-[#30253A] rounded border border-[#8E7AAE]/20 space-y-1">
                      <span className="text-[#6E5C8A] dark:text-[#B9A1E8] font-semibold">Root Cause:</span>
                      <p className="text-[#30253A] dark:text-[#F8F5F0]">{err.cause}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] font-mono text-[#6D4DA8] dark:text-[#D5FF72] uppercase">Corrected Solution Code</span>
                    <pre className="p-3 bg-[#211A29] text-[#D5FF72] font-mono text-xs rounded border border-[#B9A1E8]/25 overflow-x-auto">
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
            <h3 className="text-lg font-bold text-[#211A29] dark:text-[#F8F5F0]">Recommended Resources</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {selectedPath.resources.map((res, idx) => (
                <a
                  key={idx}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#F8F5F0] dark:bg-[#211A29]/80 border border-[#8E7AAE]/25 dark:border-[#B9A1E8]/20 hover:border-[#D5FF72]/60 p-4 rounded-xl flex items-center justify-between text-xs text-[#211A29] dark:text-[#F8F5F0] transition-colors group"
                >
                  <div>
                    <div className="font-bold text-[#211A29] dark:text-[#F8F5F0] group-hover:text-[#6D4DA8] dark:group-hover:text-[#D5FF72] transition-colors">{res.name}</div>
                    <div className="text-[10px] text-[#6E5C8A] dark:text-[#8E7AAE] mt-1">{res.type}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#8E7AAE] group-hover:text-[#D5FF72]" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Embedded YouTube Player Modal */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 bg-[#211A29]/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#30253A] border border-[#B9A1E8]/30 rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#B9A1E8]/20 bg-[#211A29]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                  <Video className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-[#D5FF72] uppercase font-semibold">{activeVideo.channelName} · {activeVideo.duration}</span>
                  <h3 className="text-sm font-bold text-[#F8F5F0] line-clamp-1">{activeVideo.title}</h3>
                </div>
              </div>

              <button
                onClick={() => setActiveVideo(null)}
                className="p-1.5 rounded-lg text-[#B9A1E8] hover:text-[#F8F5F0] hover:bg-[#30253A] transition-colors cursor-pointer"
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

            <div className="p-6 space-y-4 bg-[#30253A] overflow-y-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-base font-bold text-[#F8F5F0]">{activeVideo.title}</h4>
                  <p className="text-xs text-[#B9A1E8] mt-1">{activeVideo.description}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleVideoWatched(activeVideo.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${
                      watchedVideos.includes(activeVideo.id)
                        ? 'bg-[#D5FF72]/25 text-[#D5FF72] border-[#D5FF72]/60'
                        : 'bg-[#211A29] text-[#B9A1E8] border-[#B9A1E8]/25 hover:text-[#F8F5F0]'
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

              <div className="space-y-2 pt-2 border-t border-[#B9A1E8]/20">
                <span className="text-xs font-mono text-[#D5FF72] font-semibold uppercase">Topics & Key Concepts Covered:</span>
                <div className="flex flex-wrap gap-2">
                  {activeVideo.topicsCovered.map((topic, idx) => (
                    <span key={idx} className="text-xs bg-slate-800 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700 font-mono">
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
