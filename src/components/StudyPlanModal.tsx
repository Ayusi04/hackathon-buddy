import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  X,
  Plus,
  CheckCircle2,
  Circle,
  Flame,
  Calendar,
  BookOpen,
  ExternalLink,
  Wand2,
  Pause,
  Play,
  Trash2,
  LayoutDashboard,
  Clock,
  Target,
  AlertTriangle,
  Award,
  RefreshCw,
} from 'lucide-react';
import {
  CUSTOMIZE_PRESETS,
  LEARNING_STYLES,
  ROADMAP_CATEGORIES,
  RoadmapLevel,
  SavedRoadmap,
  computeRoadmapStats,
} from './roadmap/types';
import { useAuth } from '../context/AuthContext';
import {
  deleteUserRoadmapDoc,
  loadUserRoadmaps,
  saveUserRoadmap,
} from '../services/userDataService';
import { authFetch } from '../utils/authFetch';

interface StudyPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function StudyPlanModal({ isOpen, onClose }: StudyPlanModalProps) {
  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid || '';

  const [roadmaps, setRoadmaps] = useState<SavedRoadmap[]>([]);
  const [activeRoadmapId, setActiveRoadmapId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'dashboard' | 'create' | 'workspace'>('create');
  const [hydratedUid, setHydratedUid] = useState<string | null>(null);

  // Form state for Create Roadmap
  const [category, setCategory] = useState<string>(ROADMAP_CATEGORIES[0].id);
  const [subject, setSubject] = useState<string>('Python');
  const [level, setLevel] = useState<RoadmapLevel>('Beginner');
  const [goal, setGoal] = useState<string>('Build real-world projects & get hackathon ready');
  const [dailyHours, setDailyHours] = useState<number>(2);
  const [durationDays, setDurationDays] = useState<number>(14);
  const [learningStyle, setLearningStyle] = useState<string>(LEARNING_STYLES[0]);
  const [targetCompletionDate, setTargetCompletionDate] = useState<string>('');
  const [pendingRequestId, setPendingRequestId] = useState<string>(() => `req-${Date.now()}`);

  const [generating, setGenerating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Active workspace controls
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [customInstruction, setCustomInstruction] = useState<string>('');
  const [customizing, setCustomizing] = useState<boolean>(false);
  const [customizeError, setCustomizeError] = useState<string | null>(null);

  // Load user-scoped roadmaps from Firestore
  useEffect(() => {
    if (!uid) {
      setRoadmaps([]);
      setActiveRoadmapId(null);
      setViewMode('create');
      setHydratedUid(null);
      return;
    }
    let cancelled = false;
    loadUserRoadmaps<SavedRoadmap>(uid)
      .then((loaded) => {
        if (cancelled) return;
        loaded.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        setRoadmaps(loaded);
        setActiveRoadmapId(loaded[0]?.id ?? null);
        setViewMode(loaded.length > 0 ? 'dashboard' : 'create');
        setHydratedUid(uid);
      })
      .catch(() => {
        if (!cancelled) setHydratedUid(uid);
      });
    return () => {
      cancelled = true;
    };
  }, [uid]);

  // Persist active roadmap updates to Firestore
  useEffect(() => {
    if (!uid || hydratedUid !== uid || !activeRoadmap) return;
    const timer = setTimeout(() => {
      void saveUserRoadmap(uid, activeRoadmap as unknown as { id: string; subject: string; level: string; status: string } & Record<string, unknown>).catch(() => {});
    }, 300);
    return () => clearTimeout(timer);
  }, [uid, hydratedUid, roadmaps]);

  const activeRoadmap = useMemo(
    () => roadmaps.find((r) => r.id === activeRoadmapId) || null,
    [roadmaps, activeRoadmapId]
  );

  // Aggregate metrics across all saved roadmaps for Dashboard
  const dashboardSummary = useMemo(() => {
    const activeList = roadmaps.filter((r) => r.status === 'active');
    let completedTotal = 0;
    let totalTasks = 0;
    let bestStreak = 0;
    for (const r of roadmaps) {
      const s = computeRoadmapStats(r);
      completedTotal += s.completedTasks;
      totalTasks += s.totalTasks;
      if (r.streakDays > bestStreak) bestStreak = r.streakDays;
    }
    const overallPct = totalTasks > 0 ? Math.round((completedTotal / totalTasks) * 100) : 0;
    return {
      activeCount: activeList.length,
      totalCount: roadmaps.length,
      completedTasks: completedTotal,
      pendingTasks: Math.max(0, totalTasks - completedTotal),
      overallPct,
      bestStreak,
    };
  }, [roadmaps]);

  const activeCategoryObj =
    ROADMAP_CATEGORIES.find((c) => c.id === category) || ROADMAP_CATEGORIES[0];

  const validateForm = (): string | null => {
    if (!subject.trim() || subject.trim().length < 2) {
      return 'Please enter or select a subject/technology to learn.';
    }
    if (!goal.trim() || goal.trim().length < 4) {
      return 'Please describe a short learning goal.';
    }
    if (!Number.isFinite(dailyHours) || dailyHours < 0.5 || dailyHours > 12) {
      return 'Available study time per day must be between 0.5 and 12 hours.';
    }
    if (!Number.isFinite(durationDays) || durationDays < 3 || durationDays > 90) {
      return 'Total learning duration must be between 3 and 90 days.';
    }
    if (targetCompletionDate) {
      const targetMs = new Date(`${targetCompletionDate}T00:00:00`).getTime();
      const todayMs = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00').getTime();
      if (Number.isNaN(targetMs) || targetMs < todayMs) {
        return 'Target completion date must be today or in the future.';
      }
    }
    return null;
  };

  const handleGenerateRoadmap = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (generating) return;

    const validationErr = validateForm();
    if (validationErr) {
      setFormError(validationErr);
      return;
    }

    setGenerating(true);
    setFormError(null);

    try {
      const res = await authFetch('/api/gemini/study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: subject.trim(),
          category,
          level,
          goal: goal.trim(),
          dailyHours,
          durationDays,
          learningStyle,
          targetCompletionDate: targetCompletionDate || undefined,
          requestId: pendingRequestId,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.roadmap) {
        throw new Error(data.error || `Roadmap generation failed (${res.status})`);
      }

      // Prevent duplicate saved roadmap if requestId already stored
      const existingByReq = roadmaps.find((r) => r.requestId === pendingRequestId);
      if (existingByReq) {
        setActiveRoadmapId(existingByReq.id);
        setSelectedWeek(1);
        setViewMode('workspace');
        return;
      }

      const now = Date.now();
      const saved: SavedRoadmap = {
        ...data.roadmap,
        id: `rm-${now}-${Math.random().toString(36).slice(2, 6)}`,
        requestId: pendingRequestId,
        status: 'active',
        startedDate: new Date().toISOString().slice(0, 10),
        createdAt: now,
        updatedAt: now,
        streakDays: 0,
      };

      setRoadmaps((prev) => [saved, ...prev]);
      setActiveRoadmapId(saved.id);
      setSelectedWeek(1);
      setViewMode('workspace');
      // Rotate requestId only after successful creation
      setPendingRequestId(`req-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`);
    } catch (err: any) {
      setFormError(err?.message || 'Network error while generating roadmap. Click Generate to retry safely.');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleTask = (roadmapId: string, dayId: string) => {
    const todayStr = new Date().toISOString().slice(0, 10);
    setRoadmaps((prev) =>
      prev.map((rm) => {
        if (rm.id !== roadmapId) return rm;
        let becameCompleted = false;
        const nextTasks = rm.dailyTasks.map((t) => {
          if (t.id !== dayId) return t;
          const nextDone = !t.completed;
          if (nextDone) becameCompleted = true;
          return {
            ...t,
            completed: nextDone,
            completedAt: nextDone ? new Date().toISOString() : null,
          };
        });

        let nextStreak = rm.streakDays;
        let nextLastDate = rm.lastActivityDate;
        if (becameCompleted && rm.lastActivityDate !== todayStr) {
          const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
          nextStreak = rm.lastActivityDate === yesterday ? rm.streakDays + 1 : Math.max(1, rm.streakDays);
          nextLastDate = todayStr;
        }

        return {
          ...rm,
          dailyTasks: nextTasks,
          streakDays: nextStreak,
          lastActivityDate: nextLastDate,
          updatedAt: Date.now(),
        };
      })
    );
  };

  const handleTogglePauseRoadmap = (id: string) => {
    setRoadmaps((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: r.status === 'active' ? 'paused' : 'active', updatedAt: Date.now() }
          : r
      )
    );
  };

  const handleDeleteRoadmap = (id: string) => {
    if (uid) {
      void deleteUserRoadmapDoc(uid, id).catch(() => {});
    }
    setRoadmaps((prev) => {
      const remaining = prev.filter((r) => r.id !== id);
      if (activeRoadmapId === id) {
        setActiveRoadmapId(remaining[0]?.id ?? null);
        if (remaining.length === 0) setViewMode('create');
        else if (viewMode === 'workspace') setViewMode('dashboard');
      }
      return remaining;
    });
  };

  const handleCustomizeRoadmap = async (instructionText: string) => {
    if (!activeRoadmap || customizing || !instructionText.trim()) return;
    setCustomizing(true);
    setCustomizeError(null);

    try {
      const res = await authFetch('/api/gemini/study-plan/customize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roadmap: activeRoadmap,
          instruction: instructionText.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.roadmap) {
        throw new Error(data.error || 'Failed to customize roadmap.');
      }

      setRoadmaps((prev) =>
        prev.map((r) =>
          r.id === activeRoadmap.id
            ? {
                ...r,
                ...data.roadmap,
                updatedAt: Date.now(),
              }
            : r
        )
      );
      setCustomInstruction('');
      setSelectedWeek(1);
    } catch (err: any) {
      setCustomizeError(err?.message || 'Failed to modify roadmap with AI.');
    } finally {
      setCustomizing(false);
    }
  };

  const activeStats = activeRoadmap ? computeRoadmapStats(activeRoadmap) : null;
  const activeWeekObj = activeRoadmap
    ? activeRoadmap.weeks.find((w) => w.weekNumber === selectedWeek) || activeRoadmap.weeks[0]
    : null;
  const activeWeekTasks =
    activeRoadmap && activeWeekObj
      ? activeRoadmap.dailyTasks.filter((t) => t.weekNumber === activeWeekObj.weekNumber)
      : [];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#291B3E]/75 backdrop-blur-md flex items-center justify-center p-2 sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.2 }}
            className="glass-panel-elevated rounded-3xl max-w-6xl w-full h-[92vh] flex flex-col overflow-hidden shadow-2xl"
          >
            {/* Top Modal Header */}
            <div className="px-4 sm:px-6 py-4 border-b border-[#DCD2FF]/75 dark:border-[#DCD2FF]/20 bg-gradient-to-r from-[#DCD2FF]/35 via-[#FCFAFF]/85 to-[#B8DFFF]/30 dark:from-[#44315F]/75 dark:via-[#291B3E]/90 dark:to-[#44315F]/65 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] text-[#44315F] dark:text-[#FFF0A8] font-rounded font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Study Roadmap Maker &amp; Tracker</span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] font-display">
                  Personalized Learning Roadmaps
                </h2>
              </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('dashboard')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                viewMode === 'dashboard'
                  ? 'bg-[#DCD2FF] text-[#44315F] font-bold shadow'
                  : 'bg-[#DCD2FF]/35 dark:bg-[#2D1E45] text-[#44315F] dark:text-[#FCFAFF] hover:bg-[#B8DFFF]/40'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Dashboard ({roadmaps.length})</span>
            </button>

            {activeRoadmap && (
              <button
                type="button"
                onClick={() => setViewMode('workspace')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  viewMode === 'workspace'
                    ? 'bg-gradient-to-r from-[#B8DFFF] to-[#F6C5E8] text-[#44315F] font-bold shadow'
                    : 'bg-[#DCD2FF]/35 dark:bg-[#2D1E45] text-[#44315F] dark:text-[#FCFAFF] hover:bg-[#B8DFFF]/40'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="max-w-[140px] truncate">{activeRoadmap.subject}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setViewMode('create');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                viewMode === 'create'
                  ? 'y2k-holographic-btn text-[#44315F] font-bold'
                  : 'bg-[#DCD2FF]/35 dark:bg-[#2D1E45] text-[#44315F] dark:text-[#FCFAFF] hover:bg-[#B8DFFF]/40'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Roadmap</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Study Roadmap"
              className="p-1.5 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* VIEW 1: DASHBOARD */}
          {viewMode === 'dashboard' && (
            <div className="space-y-6">
              {/* Summary Metrics */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-4 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                  <div className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF]">Active Roadmaps</div>
                  <div className="text-2xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] mt-1">
                    {dashboardSummary.activeCount}
                    <span className="text-xs font-normal text-[#6A528C] dark:text-[#DCD2FF]/75 ml-1">/ {dashboardSummary.totalCount} total</span>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                  <div className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF]">Overall Progress</div>
                  <div className="text-2xl font-extrabold text-[#44315F] dark:text-[#B8DFFF] mt-1">
                    {dashboardSummary.overallPct}%
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                  <div className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF]">Tasks Completed / Pending</div>
                  <div className="text-2xl font-extrabold text-[#44315F] dark:text-[#B8DFFF] mt-1">
                    {dashboardSummary.completedTasks}
                    <span className="text-sm font-semibold text-[#6A528C] dark:text-[#DCD2FF]/75 ml-1">
                      / {dashboardSummary.pendingTasks} left
                    </span>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                  <div className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF]">Best Study Streak</div>
                  <div className="text-2xl font-extrabold text-amber-500 dark:text-[#FFF0A8] mt-1 flex items-center gap-1.5">
                    <Flame className="w-5 h-5" />
                    <span>{dashboardSummary.bestStreak}d</span>
                  </div>
                </div>
              </div>

              {roadmaps.length === 0 ? (
                <div className="text-center py-12 bg-[#FCFAFF] dark:bg-[#291B3E] rounded-2xl border border-dashed border-[#DCD2FF] dark:border-[#DCD2FF]/30 space-y-3">
                  <BookOpen className="w-10 h-10 text-[#44315F] dark:text-[#B8DFFF] mx-auto" />
                  <h3 className="text-base font-bold text-[#44315F] dark:text-[#FCFAFF]">
                    No Study Roadmaps Created Yet
                  </h3>
                  <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF] max-w-md mx-auto">
                    Generate a personalized day-by-day curriculum with practical exercises, mini-projects, verified resources, and streak tracking.
                  </p>
                  <button
                    type="button"
                    onClick={() => setViewMode('create')}
                    className="px-4 py-2.5 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Your First Roadmap</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {roadmaps.map((rm) => {
                    const stats = computeRoadmapStats(rm);
                    return (
                      <div
                        key={rm.id}
                        className="p-4 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 space-y-3 flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                    rm.status === 'active'
                                      ? 'bg-[#B8DFFF]/45 text-[#44315F] dark:bg-[#B8DFFF]/15 dark:text-[#B8DFFF] border border-[#B8DFFF]'
                                      : 'bg-[#FFF0A8]/35 text-[#44315F] dark:text-[#FFF0A8] border border-[#FFF0A8]/50'
                                  }`}
                                >
                                  {rm.status}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-[#DCD2FF]/45 dark:bg-[#44315F]/75 text-[#44315F] dark:text-[#B8DFFF] text-[10px] font-mono">
                                  {rm.level} · {rm.durationDays}d
                                </span>
                              </div>
                              <h3 className="text-sm font-bold text-[#44315F] dark:text-[#FCFAFF] mt-1.5">
                                {rm.title}
                              </h3>
                            </div>
                            <span className="text-xs font-bold text-[#44315F] dark:text-[#FFF0A8]">
                              {stats.progressPercent}%
                            </span>
                          </div>

                          <div className="w-full h-2 rounded-full bg-[#DCD2FF]/60 dark:bg-[#44315F] overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-[#B8DFFF] via-[#F6C5E8] to-[#FFF0A8] transition-all"
                              style={{ width: `${stats.progressPercent}%` }}
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px] text-[#6A528C] dark:text-[#DCD2FF]">
                            <div>Week {stats.currentWeek} of {rm.weeks.length}</div>
                            <div>{stats.completedTasks}/{stats.totalTasks} tasks done</div>
                            <div className="truncate">Milestone: {stats.upcomingMilestone}</div>
                            <div>Est. finish: {rm.estimatedCompletionDate}</div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#DCD2FF]/70 dark:border-[#DCD2FF]/15">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveRoadmapId(rm.id);
                              setSelectedWeek(stats.currentWeek);
                              setViewMode('workspace');
                            }}
                            className="px-3 py-1.5 rounded-lg y2k-holographic-btn text-[#44315F] text-xs font-bold cursor-pointer"
                          >
                            {stats.completedTasks > 0 ? 'Continue Learning' : 'View Roadmap'}
                          </button>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleTogglePauseRoadmap(rm.id)}
                              title={rm.status === 'active' ? 'Pause roadmap' : 'Resume roadmap'}
                              className="p-1.5 rounded-lg bg-[#DCD2FF]/45 dark:bg-[#44315F]/75 text-[#44315F] dark:text-[#DCD2FF] hover:text-amber-500 cursor-pointer"
                            >
                              {rm.status === 'active' ? (
                                <Pause className="w-3.5 h-3.5" />
                              ) : (
                                <Play className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteRoadmap(rm.id)}
                              title="Delete roadmap"
                              className="p-1.5 rounded-lg bg-[#DCD2FF]/45 dark:bg-[#44315F]/75 text-[#44315F] dark:text-[#DCD2FF] hover:text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* VIEW 2: CREATE ROADMAP FORM */}
          {viewMode === 'create' && (
            <form onSubmit={handleGenerateRoadmap} className="max-w-3xl mx-auto space-y-5">
              {/* Category Tabs & Quick Topics */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#44315F] dark:text-[#FCFAFF]">
                  1. Select Category &amp; Topic (or enter any custom subject)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ROADMAP_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategory(cat.id);
                        setSubject(cat.topics[0]);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        category === cat.id
                          ? 'bg-gradient-to-r from-[#DCD2FF] to-[#B8DFFF] text-[#44315F] font-bold'
                          : 'bg-[#DCD2FF]/35 dark:bg-[#2D1E45] text-[#44315F] dark:text-[#DCD2FF]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeCategoryObj.topics.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setSubject(topic)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium border cursor-pointer transition-colors ${
                        subject === topic
                          ? 'bg-[#FFF0A8]/55 dark:bg-[#FFF0A8]/20 border-[#FFF0A8] text-[#44315F] dark:text-[#FFF0A8] font-bold'
                          : 'bg-[#FCFAFF] dark:bg-[#291B3E] border-[#DCD2FF] dark:border-[#DCD2FF]/20 text-[#6A528C] dark:text-[#DCD2FF] hover:border-[#B8DFFF]'
                      }`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                    Subject / Technology *
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g., Python, Full-Stack Web Dev, Machine Learning"
                    className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                    Current Knowledge Level
                  </label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value as RoadmapLevel)}
                    className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                  Learning Goal *
                </label>
                <input
                  type="text"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="e.g., Crack campus interviews, build a hackathon MVP, pass semester exams"
                  className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                    Total Duration (Days)
                  </label>
                  <select
                    value={[7, 14, 30, 45, 60].includes(durationDays) ? String(durationDays) : 'custom'}
                    onChange={(e) => {
                      if (e.target.value !== 'custom') setDurationDays(Number(e.target.value));
                    }}
                    className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none"
                  >
                    <option value="7">7 Days (Sprint)</option>
                    <option value="14">14 Days (2 Weeks)</option>
                    <option value="30">30 Days (1 Month)</option>
                    <option value="45">45 Days (1.5 Months)</option>
                    <option value="60">60 Days (2 Months)</option>
                    <option value="custom">Custom ({durationDays} days)</option>
                  </select>
                  <input
                    type="number"
                    min={3}
                    max={90}
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="w-full mt-1.5 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-lg px-2.5 py-1.5 text-xs text-[#44315F] dark:text-[#FCFAFF]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                    Daily Study Time (Hours/Day)
                  </label>
                  <input
                    type="number"
                    step={0.5}
                    min={0.5}
                    max={12}
                    value={dailyHours}
                    onChange={(e) => setDailyHours(Number(e.target.value))}
                    className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                    Target Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={targetCompletionDate}
                    onChange={(e) => setTargetCompletionDate(e.target.value)}
                    className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                  Preferred Learning Style
                </label>
                <select
                  value={learningStyle}
                  onChange={(e) => setLearningStyle(e.target.value)}
                  className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none"
                >
                  {LEARNING_STYLES.map((style) => (
                    <option key={style} value={style}>
                      {style}
                    </option>
                  ))}
                </select>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-500 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={generating}
                className="w-full py-3.5 text-xs font-bold text-[#44315F] y2k-holographic-btn disabled:opacity-60 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
                <span>
                  {generating
                    ? `AI Building ${durationDays}-Day ${subject} Roadmap...`
                    : 'Generate Roadmap'}
                </span>
              </button>
            </form>
          )}

          {/* VIEW 3: INTERACTIVE ROADMAP WORKSPACE */}
          {viewMode === 'workspace' && activeRoadmap && activeStats && (
            <div className="space-y-5">
              {/* Top Progress Banner */}
              <div className="p-4 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-[#DCD2FF]/50 dark:bg-[#44315F]/75 text-[#44315F] dark:text-[#DCD2FF] border border-[#DCD2FF] dark:border-[#DCD2FF]/40 text-[10px] font-bold">
                        {activeRoadmap.category}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#B8DFFF]/45 dark:bg-[#B8DFFF]/15 text-[#44315F] dark:text-[#B8DFFF] border border-[#B8DFFF] dark:border-[#B8DFFF]/40 text-[10px] font-mono">
                        {activeRoadmap.level} · {activeRoadmap.dailyHours}h/day · {activeRoadmap.durationDays} days
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#FFF0A8]/55 dark:bg-[#FFF0A8]/15 text-[#44315F] dark:text-[#FFF0A8] text-[10px] font-bold inline-flex items-center gap-1">
                        <Flame className="w-3 h-3" /> {activeRoadmap.streakDays}d Streak
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#44315F] dark:text-[#FCFAFF] font-display">
                      {activeRoadmap.title}
                    </h3>
                    <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]">
                      {activeRoadmap.learningObjective}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-2xl font-extrabold text-[#44315F] dark:text-[#FFF0A8]">
                      {activeStats.progressPercent}%
                    </div>
                    <div className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF] font-mono">
                      {activeStats.completedTasks}/{activeStats.totalTasks} tasks completed
                    </div>
                    <div className="text-[10px] text-[#6A528C] dark:text-[#DCD2FF]/80 mt-0.5 flex items-center justify-end gap-1">
                      <Calendar className="w-3 h-3" /> Target: {activeRoadmap.estimatedCompletionDate}
                    </div>
                  </div>
                </div>

                <div className="w-full h-2.5 rounded-full bg-[#DCD2FF]/60 dark:bg-[#44315F] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#B8DFFF] via-[#F6C5E8] to-[#FFF0A8] transition-all duration-300"
                    style={{ width: `${activeStats.progressPercent}%` }}
                  />
                </div>

                {/* Missed tasks & Revision reminders */}
                <div className="flex flex-wrap items-center gap-3 text-[11px]">
                  {activeStats.missedTasksCount > 0 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF0A8]/45 dark:bg-[#FFF0A8]/15 text-[#44315F] dark:text-[#FFF0A8] border border-[#FFF0A8]">
                      <Clock className="w-3.5 h-3.5" />
                      {activeStats.missedTasksCount} overdue task(s) — catch up at your own pace
                    </span>
                  )}
                  {activeStats.nextRevisionDay && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#DCD2FF]/45 dark:bg-[#44315F]/75 text-[#44315F] dark:text-[#B8DFFF] border border-[#DCD2FF]">
                      <RefreshCw className="w-3.5 h-3.5" />
                      Next Revision Session: Day {activeStats.nextRevisionDay}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-[#6A528C] dark:text-[#DCD2FF]">
                    <Target className="w-3.5 h-3.5 text-[#44315F] dark:text-[#FFF0A8]" />
                    Current Week Milestone: {activeStats.upcomingMilestone}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left 8 Cols: Weeks, Daily Checklist, Resources */}
                <div className="lg:col-span-8 space-y-4">
                  {/* Week Tabs */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {activeRoadmap.weeks.map((w) => {
                      const weekTasks = activeRoadmap.dailyTasks.filter(
                        (t) => t.weekNumber === w.weekNumber
                      );
                      const weekDone = weekTasks.filter((t) => t.completed).length;
                      const isSelected = activeWeekObj?.weekNumber === w.weekNumber;
                      return (
                        <button
                          key={w.weekNumber}
                          type="button"
                          onClick={() => setSelectedWeek(w.weekNumber)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 border cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-gradient-to-r from-[#DCD2FF] via-[#B8DFFF] to-[#F6C5E8] text-[#44315F] font-bold border-[#FCFAFF]'
                              : 'bg-[#FCFAFF] dark:bg-[#291B3E] border-[#DCD2FF] dark:border-[#DCD2FF]/20 text-[#44315F] dark:text-[#DCD2FF]'
                          }`}
                        >
                          Week {w.weekNumber} ({weekDone}/{weekTasks.length})
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Week Targets & Mini-Project */}
                  {activeWeekObj && (
                    <div className="p-4 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 space-y-3">
                      <div>
                        <h4 className="text-sm font-bold text-[#44315F] dark:text-[#FCFAFF]">
                          Week {activeWeekObj.weekNumber}: {activeWeekObj.title}
                        </h4>
                        <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF] mt-0.5">
                          <strong>Target:</strong> {activeWeekObj.weeklyTarget}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="p-2.5 rounded-lg bg-[#DCD2FF]/25 dark:bg-[#44315F]/60 border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
                          <div className="text-[10px] uppercase font-bold text-[#44315F] dark:text-[#B8DFFF]">Milestone</div>
                          <div className="text-[#44315F] dark:text-[#FCFAFF] mt-0.5">
                            {activeWeekObj.milestone}
                          </div>
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#B8DFFF]/25 dark:bg-[#44315F]/60 border border-[#B8DFFF] dark:border-[#DCD2FF]/20">
                          <div className="text-[10px] uppercase font-bold text-[#44315F] dark:text-[#FFF0A8]">Weekly Mini-Project</div>
                          <div className="text-[#44315F] dark:text-[#FCFAFF] mt-0.5">
                            {activeWeekObj.miniProject}
                          </div>
                        </div>
                      </div>

                      {/* Verified Learning Resources */}
                      {activeWeekObj.resources?.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-bold text-[#6A528C] dark:text-[#DCD2FF] uppercase">
                            Verified Learning Resources
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {activeWeekObj.resources.map((res, idx) => (
                              <a
                                key={idx}
                                href={res.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FCFAFF] dark:bg-[#44315F]/75 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 hover:border-[#B8DFFF] text-xs text-[#44315F] dark:text-[#B8DFFF]"
                              >
                                <span className="text-[10px] text-[#6A528C] dark:text-[#DCD2FF]">[{res.type}]</span>
                                <span>{res.title}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Daily Study Checklist */}
                  <div className="space-y-2.5">
                    {activeWeekTasks.map((task) => (
                      <div
                        key={task.id}
                        className={`p-3.5 rounded-xl border transition-colors ${
                          task.completed
                            ? 'bg-[#B8DFFF]/15 dark:bg-[#B8DFFF]/10 border-[#B8DFFF]/50'
                            : 'bg-[#FCFAFF] dark:bg-[#291B3E] border-[#DCD2FF] dark:border-[#DCD2FF]/20'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => handleToggleTask(activeRoadmap.id, task.id)}
                            className="flex items-start gap-2.5 text-left flex-1 cursor-pointer"
                          >
                            {task.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-[#44315F] dark:text-[#B8DFFF] shrink-0 mt-0.5" />
                            ) : (
                              <Circle className="w-5 h-5 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] shrink-0 mt-0.5" />
                            )}
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-mono font-bold text-[#44315F] dark:text-[#FFF0A8]">
                                  Day {task.dayNumber}
                                </span>
                                {task.isRevision && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#DCD2FF]/50 text-[#44315F] dark:bg-[#44315F] dark:text-[#B8DFFF] text-[10px] font-bold">
                                    REVISION
                                  </span>
                                )}
                                <span
                                  className={`text-xs font-bold ${
                                    task.completed
                                      ? 'line-through text-[#6A528C] dark:text-[#DCD2FF]/60'
                                      : 'text-[#44315F] dark:text-[#FCFAFF]'
                                  }`}
                                >
                                  {task.title}
                                </span>
                              </div>

                              <div className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF] space-y-0.5">
                                {task.topics.length > 0 && (
                                  <div>
                                    <strong>Topics:</strong> {task.topics.join(' · ')}
                                  </div>
                                )}
                                {task.concepts.length > 0 && (
                                  <div>
                                    <strong>Concepts:</strong> {task.concepts.join(' · ')}
                                  </div>
                                )}
                                <div className="text-[#44315F] dark:text-[#B8DFFF]">
                                  <strong>Exercise:</strong> {task.practicalExercise}
                                </div>
                              </div>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleTask(activeRoadmap.id, task.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0 cursor-pointer transition-colors ${
                              task.completed
                                ? 'bg-[#B8DFFF]/45 text-[#44315F] dark:bg-[#B8DFFF]/20 dark:text-[#B8DFFF]'
                                : 'bg-[#DCD2FF]/45 dark:bg-[#44315F]/75 hover:bg-[#B8DFFF] hover:text-[#44315F] text-[#44315F] dark:text-[#FCFAFF]'
                            }`}
                          >
                            {task.completed ? 'Completed' : 'Mark Done'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Final Assessment */}
                  <div className="p-4 rounded-xl bg-gradient-to-br from-[#DCD2FF]/35 via-[#B8DFFF]/25 to-[#F6C5E8]/35 dark:from-[#44315F]/70 dark:to-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/30 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#44315F] dark:text-[#FFF0A8]">
                      <Award className="w-4 h-4" />
                      <span>Final Assessment: {activeRoadmap.finalAssessment.title}</span>
                    </div>
                    <p className="text-xs text-[#44315F] dark:text-[#FCFAFF]">
                      {activeRoadmap.finalAssessment.description}
                    </p>
                    <ul className="list-disc pl-5 text-[11px] text-[#6A528C] dark:text-[#DCD2FF] space-y-0.5">
                      {activeRoadmap.finalAssessment.deliverables.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Right 4 Cols: AI Roadmap Customisation Panel */}
                <div className="lg:col-span-4 space-y-3">
                  <div className="p-4 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/30 space-y-3 sticky top-0">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#44315F] dark:text-[#FFF0A8]">
                      <Wand2 className="w-4 h-4" />
                      <span>AI Roadmap Customisation</span>
                    </div>
                    <p className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF] leading-relaxed">
                      Adapt this roadmap while preserving your completed tasks ({activeStats.completedTasks} done).
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {CUSTOMIZE_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          disabled={customizing}
                          onClick={() => handleCustomizeRoadmap(preset)}
                          className="px-2.5 py-1 rounded-lg bg-[#DCD2FF]/25 dark:bg-[#44315F]/65 hover:border-[#B8DFFF] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[11px] text-[#44315F] dark:text-[#FCFAFF] disabled:opacity-50 cursor-pointer transition-colors text-left"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleCustomizeRoadmap(customInstruction);
                      }}
                      className="space-y-2 pt-1"
                    >
                      <textarea
                        rows={3}
                        value={customInstruction}
                        onChange={(e) => setCustomInstruction(e.target.value)}
                        placeholder="Custom request (e.g. 'Focus Week 3 on FastAPI and PostgreSQL deployment')"
                        className="w-full bg-[#FCFAFF] dark:bg-[#2D1E45] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF] resize-none"
                      />
                      {customizeError && (
                        <div className="text-[11px] text-rose-400">{customizeError}</div>
                      )}
                      <button
                        type="submit"
                        disabled={customizing || !customInstruction.trim()}
                        className="w-full py-2 rounded-xl y2k-holographic-btn disabled:opacity-50 text-[#44315F] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className={`w-3.5 h-3.5 ${customizing ? 'animate-spin' : ''}`} />
                        <span>{customizing ? 'AI Adapting Roadmap...' : 'Apply Customisation'}</span>
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
      )}
    </AnimatePresence>
  );
}
