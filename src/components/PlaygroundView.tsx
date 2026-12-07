import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Square,
  RotateCcw,
  Code2,
  Bug,
  Eye,
  FolderPlus,
  Save,
  Trash2,
  Edit3,
  Upload,
  Download,
  FilePlus,
  X,
  Check,
  Sparkles,
  Terminal,
  SplitSquareHorizontal,
  GitCompare,
  Layers,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  Plus,
  Rocket,
  Github,
} from 'lucide-react';
import {
  BugReport,
  ExecutionOutput,
  FileLanguage,
  ProjectType,
  SandboxFile,
  SandboxProject,
  STARTER_TEMPLATES,
  createProjectFromTemplate,
  detectLanguageFromFilename,
} from './playground/types';
import { CodeEditor } from './playground/CodeEditor';
import { LiveWebPreview } from './playground/LiveWebPreview';
import { BugTroubleshooterPanel } from './playground/BugTroubleshooterPanel';
import { useAuth } from '../context/AuthContext';
import {
  deleteUserSandboxProjectDoc,
  loadUserSandboxProjects,
  loadWorkspaceState,
  saveUserSandboxProject,
  saveWorkspaceStatePatch,
} from '../services/userDataService';
import { authFetch } from '../utils/authFetch';

interface PlaygroundViewProps {
  onNavigateTab?: (tab: string) => void;
}

interface ProjectMissionState {
  stage: string;
  techTags: string[];
  tasks: Array<{ id: string; text: string; done: boolean }>;
}

const DEV_STAGE_OPTIONS = ['Setup', 'Core UI', 'Logic & APIs', 'Test & Debug', 'GitHub & Deploy'];
const STACK_BADGE_OPTIONS = ['HTML/CSS/JS', 'React', 'TypeScript', 'Python', 'Node/Express', 'Gemini AI', 'Firebase'];

const DEFAULT_PROJECT_TASKS = [
  { id: 'pt-1', text: 'Define MVP flow & starter files', done: true },
  { id: 'pt-2', text: 'Implement core interactive logic', done: false },
  { id: 'pt-3', text: 'Run & verify zero runtime/console errors', done: false },
  { id: 'pt-4', text: 'Generate README & check GitHub readiness', done: false },
];

export function PlaygroundView({ onNavigateTab }: PlaygroundViewProps) {
  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid || '';

  const [projects, setProjects] = useState<SandboxProject[]>(() => [createProjectFromTemplate(STARTER_TEMPLATES[0])]);
  const [activeProjectId, setActiveProjectId] = useState<string>(() => projects[0]?.id || '');
  const [hydratedUid, setHydratedUid] = useState<string | null>(null);
  const [plannerOpen, setPlannerOpen] = useState<boolean>(true);
  const [newTaskText, setNewTaskText] = useState<string>('');
  const [missionState, setMissionState] = useState<ProjectMissionState>({
    stage: 'Core UI',
    techTags: ['HTML/CSS/JS', 'Gemini AI'],
    tasks: DEFAULT_PROJECT_TASKS,
  });

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || projects[0],
    [projects, activeProjectId]
  );

  const activeFile = useMemo(
    () =>
      activeProject.files.find((f) => f.id === activeProject.activeFileId) ||
      activeProject.files[0],
    [activeProject]
  );

  // Right-pane mode: live output vs AI Troubleshooter
  const [rightTab, setRightTab] = useState<'output' | 'troubleshooter'>('output');

  // Resizable split width (%) on lg screens
  const [leftPanePercent, setLeftPanePercent] = useState<number>(56);
  const splitContainerRef = useRef<HTMLDivElement>(null);
  const isResizingRef = useRef(false);

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2600);
  };

  // Execution state (non-web languages)
  const [running, setRunning] = useState(false);
  const [executionOutput, setExecutionOutput] = useState<ExecutionOutput | null>(null);
  const [previousOutputSnapshot, setPreviousOutputSnapshot] = useState<ExecutionOutput | null>(null);
  const [awaitingPostFixComparison, setAwaitingPostFixComparison] = useState(false);
  const execAbortRef = useRef<AbortController | null>(null);

  // Web console error context
  const [latestWebError, setLatestWebError] = useState<string>('');

  // AI Troubleshooter shared state
  const [bugReport, setBugReport] = useState<BugReport | null>(null);
  const [highlightedLine, setHighlightedLine] = useState<number | null>(null);
  const [analysisTriggerCount, setAnalysisTriggerCount] = useState(0);

  // Project/File UI states (inline rename & new file/project modals without window.prompt)
  const [renamingProject, setRenamingProject] = useState(false);
  const [projectNameDraft, setProjectNameDraft] = useState('');
  const [creatingFile, setCreatingFile] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const importInputRef = useRef<HTMLInputElement>(null);

  // Load user-scoped Sandbox projects from Firestore
  useEffect(() => {
    if (!uid) {
      const fresh = createProjectFromTemplate(STARTER_TEMPLATES[0]);
      setProjects([fresh]);
      setActiveProjectId(fresh.id);
      setHydratedUid(null);
      return;
    }
    let cancelled = false;
    Promise.all([
      loadUserSandboxProjects<SandboxProject>(uid).catch(() => []),
      loadWorkspaceState(uid).catch(() => null),
    ]).then(([loaded, ws]) => {
      if (cancelled) return;
      if (loaded.length > 0) {
        loaded.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        setProjects(loaded);
        const preferred = ws?.activeSandboxProjectId;
        if (preferred && loaded.some((p) => p.id === preferred)) {
          setActiveProjectId(preferred);
        } else {
          setActiveProjectId(loaded[0].id);
        }
      } else {
        const fresh = createProjectFromTemplate(STARTER_TEMPLATES[0]);
        setProjects([fresh]);
        setActiveProjectId(fresh.id);
      }
      setHydratedUid(uid);
    });
    return () => {
      cancelled = true;
    };
  }, [uid]);

  // Persist active sandbox project cleanly to Firestore
  useEffect(() => {
    if (!uid || hydratedUid !== uid || !activeProject) return;
    const timer = setTimeout(() => {
      void saveUserSandboxProject(uid, activeProject as unknown as { id: string; name: string; projectType: string } & Record<string, unknown>).catch(() => {});
      void saveWorkspaceStatePatch(uid, { activeSandboxProjectId: activeProject.id }).catch(() => {});
    }, 500);
    return () => clearTimeout(timer);
  }, [uid, hydratedUid, activeProject]);

  // Load/save per-project mission checklist & stack tags
  useEffect(() => {
    if (!uid || !activeProject?.id) return;
    try {
      const raw = localStorage.getItem(`hb_proj_mission_${uid}_${activeProject.id}`);
      if (raw) {
        const parsed = JSON.parse(raw) as ProjectMissionState;
        if (parsed && Array.isArray(parsed.tasks)) {
          setMissionState(parsed);
          return;
        }
      }
    } catch {
      // ignore
    }
    setMissionState({
      stage: 'Core UI',
      techTags: [activeProject.projectType === 'web' ? 'HTML/CSS/JS' : activeProject.projectType.toUpperCase()],
      tasks: DEFAULT_PROJECT_TASKS,
    });
  }, [uid, activeProject?.id, activeProject?.projectType]);

  const updateMissionState = (updater: (prev: ProjectMissionState) => ProjectMissionState) => {
    setMissionState((prev) => {
      const next = updater(prev);
      if (uid && activeProject?.id) {
        try {
          localStorage.setItem(`hb_proj_mission_${uid}_${activeProject.id}`, JSON.stringify(next));
        } catch {
          // ignore
        }
      }
      return next;
    });
  };

  // Drag-resize handlers
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!isResizingRef.current || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setLeftPanePercent(Math.min(72, Math.max(35, pct)));
    };
    const onUp = () => {
      isResizingRef.current = false;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  const updateActiveProject = (updater: (proj: SandboxProject) => SandboxProject) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === activeProject.id ? updater({ ...p, updatedAt: Date.now() }) : p))
    );
  };

  const handleCodeChange = (nextCode: string) => {
    updateActiveProject((proj) => ({
      ...proj,
      files: proj.files.map((f) => (f.id === activeFile.id ? { ...f, content: nextCode } : f)),
    }));
  };

  const handleSelectProject = (id: string) => {
    setActiveProjectId(id);
    setExecutionOutput(null);
    setPreviousOutputSnapshot(null);
    setAwaitingPostFixComparison(false);
    setBugReport(null);
    setLatestWebError('');
    setHighlightedLine(null);
  };

  const handleLoadTemplate = (templateId: string) => {
    const tpl = STARTER_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    const newProj = createProjectFromTemplate(tpl);
    setProjects((prev) => [newProj, ...prev]);
    handleSelectProject(newProj.id);
    showToast(`Created workspace from "${tpl.name}"`);
  };

  const handleCreateBlankProject = () => {
    const ts = Date.now();
    const blank: SandboxProject = {
      id: `proj-${ts}`,
      name: `Project ${projects.length + 1}`,
      projectType: 'python',
      activeFileId: `file-${ts}-0`,
      stdin: '',
      updatedAt: ts,
      files: [
        {
          id: `file-${ts}-0`,
          name: 'main.py',
          language: 'python',
          content: `# New Python Sandbox\nprint("Hello from Hackathon Buddy Sandbox!")\n`,
        },
      ],
    };
    setProjects((prev) => [blank, ...prev]);
    handleSelectProject(blank.id);
    showToast(`Created "${blank.name}"`);
  };

  const handleSwitchProjectLanguage = (nextType: ProjectType) => {
    const defaultByType: Record<ProjectType, { name: string; lang: FileLanguage; code: string }> = {
      web: {
        name: 'index.html',
        lang: 'html',
        code: STARTER_TEMPLATES[0].files[0].content,
      },
      javascript: {
        name: 'main.js',
        lang: 'javascript',
        code: `console.log("JavaScript Sandbox ready!");\n`,
      },
      typescript: {
        name: 'main.ts',
        lang: 'typescript',
        code: `const greet = (name: string): string => \`Hello, \${name}!\`;\nconsole.log(greet("Developer"));\n`,
      },
      python: {
        name: 'main.py',
        lang: 'python',
        code: `print("Python 3 Sandbox ready!")\n`,
      },
      c: {
        name: 'main.c',
        lang: 'c',
        code: `#include <stdio.h>\n\nint main() {\n  printf("Hello C Sandbox!\\n");\n  return 0;\n}\n`,
      },
      cpp: {
        name: 'main.cpp',
        lang: 'cpp',
        code: `#include <iostream>\nusing namespace std;\n\nint main() {\n  cout << "Hello C++ Sandbox!" << endl;\n  return 0;\n}\n`,
      },
    };

    const chosen = defaultByType[nextType];
    updateActiveProject((proj) => {
      // Preserve existing files! Only add a matching entry file if none exists for that language
      const matchingExisting = proj.files.find((f) =>
        nextType === 'web' ? f.language === 'html' : f.language === chosen.lang
      );
      if (matchingExisting) {
        return {
          ...proj,
          projectType: nextType,
          activeFileId: matchingExisting.id,
        };
      }
      const newFile: SandboxFile = {
        id: `file-${Date.now()}`,
        name: chosen.name,
        language: chosen.lang,
        content: chosen.code,
      };
      return {
        ...proj,
        projectType: nextType,
        files: [...proj.files, newFile],
        activeFileId: newFile.id,
      };
    });
    setExecutionOutput(null);
    showToast(`Switched environment to ${nextType.toUpperCase()} (existing files preserved)`);
  };

  const handleSaveProject = async () => {
    if (!uid) {
      showToast('Sign in with a verified account to save projects');
      return;
    }
    try {
      await saveUserSandboxProject(uid, activeProject as unknown as { id: string; name: string; projectType: string } & Record<string, unknown>);
      await saveWorkspaceStatePatch(uid, { activeSandboxProjectId: activeProject.id });
      showToast(`Saved "${activeProject.name}" to your account`);
    } catch {
      showToast('Failed to save project to database');
    }
  };

  const handleDeleteProject = () => {
    const deletingId = activeProject.id;
    if (uid) {
      void deleteUserSandboxProjectDoc(uid, deletingId).catch(() => {});
    }
    if (projects.length <= 1) {
      const fresh = createProjectFromTemplate(STARTER_TEMPLATES[0]);
      setProjects([fresh]);
      handleSelectProject(fresh.id);
      showToast('Reset to default starter project');
      return;
    }
    const remaining = projects.filter((p) => p.id !== deletingId);
    setProjects(remaining);
    handleSelectProject(remaining[0].id);
    showToast(`Deleted "${activeProject.name}"`);
  };

  const handleAddFile = () => {
    const trimmed = newFileName.trim();
    if (!trimmed) return;
    const lang = detectLanguageFromFilename(trimmed);
    const created: SandboxFile = {
      id: `file-${Date.now()}`,
      name: trimmed,
      language: lang,
      content: `// ${trimmed}\n`,
    };
    updateActiveProject((proj) => ({
      ...proj,
      files: [...proj.files, created],
      activeFileId: created.id,
    }));
    setCreatingFile(false);
    setNewFileName('');
    showToast(`Added ${trimmed}`);
  };

  const handleDeleteFile = (fileId: string) => {
    if (activeProject.files.length <= 1) return;
    updateActiveProject((proj) => {
      const nextFiles = proj.files.filter((f) => f.id !== fileId);
      return {
        ...proj,
        files: nextFiles,
        activeFileId: proj.activeFileId === fileId ? nextFiles[0].id : proj.activeFileId,
      };
    });
  };

  const handleImportFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected || selected.length === 0) return;
    const imported: SandboxFile[] = [];
    for (let i = 0; i < selected.length; i++) {
      const file = selected[i];
      const content = await file.text();
      imported.push({
        id: `file-${Date.now()}-${i}`,
        name: file.name,
        language: detectLanguageFromFilename(file.name),
        content,
      });
    }
    updateActiveProject((proj) => ({
      ...proj,
      files: [...proj.files, ...imported],
      activeFileId: imported[0].id,
    }));
    showToast(`Imported ${imported.length} file(s)`);
    e.target.value = '';
  };

  const handleExportActiveFile = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.name;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${activeFile.name}`);
  };

  // Real Backend Code Execution (Python, JS, TS, C, C++)
  const handleRunBackendCode = async () => {
    const runnableLang = activeFile.language;
    if (runnableLang === 'html' || runnableLang === 'css') {
      setRightTab('output');
      showToast('HTML/CSS renders directly in Live Preview');
      return;
    }

    if (execAbortRef.current) {
      execAbortRef.current.abort();
    }
    const controller = new AbortController();
    execAbortRef.current = controller;

    setRunning(true);
    setRightTab('output');

    try {
      const res = await authFetch('/api/sandbox/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          language: runnableLang,
          code: activeFile.content,
          stdin: activeProject.stdin,
        }),
      });

      const data: ExecutionOutput = await res.json();
      setExecutionOutput(data);
      if (awaitingPostFixComparison) {
        showToast('Updated code executed — review Original vs Corrected Output below');
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setExecutionOutput({
          ok: false,
          status: 'aborted',
          stdout: '',
          stderr: 'Execution stopped by user.',
          exitCode: null,
          timedOut: false,
          executionTimeMs: 0,
          engine: 'Sandbox Controller',
          errorLine: null,
        });
      } else {
        setExecutionOutput({
          ok: false,
          status: 'runtime_error',
          stdout: '',
          stderr: err?.message || 'Network error while executing code.',
          exitCode: 1,
          timedOut: false,
          executionTimeMs: 0,
          engine: 'Sandbox Controller',
          errorLine: null,
        });
      }
    } finally {
      setRunning(false);
    }
  };

  const handleStopBackendCode = () => {
    if (execAbortRef.current) {
      execAbortRef.current.abort();
      setRunning(false);
    }
  };

  const handleResetOutput = () => {
    setExecutionOutput(null);
    setPreviousOutputSnapshot(null);
    setAwaitingPostFixComparison(false);
  };

  // Sandbox <-> AI Troubleshooter Integration Handlers
  const activeRuntimeError = useMemo(() => {
    if (activeProject.projectType === 'web') return latestWebError;
    if (executionOutput && !executionOutput.ok) return executionOutput.stderr;
    return '';
  }, [activeProject.projectType, latestWebError, executionOutput]);

  const handleAnalyseWithAI = (overrideError?: string) => {
    if (overrideError) {
      setLatestWebError(overrideError);
    }
    setRightTab('troubleshooter');
    setAnalysisTriggerCount((c) => c + 1);
  };

  const handleApplyFixedCodeToSandbox = (fixedCode: string, targetLanguage: FileLanguage) => {
    // Save previous execution snapshot so re-running shows Original vs Corrected comparison
    if (executionOutput) {
      setPreviousOutputSnapshot(executionOutput);
      setAwaitingPostFixComparison(true);
    }

    if (activeFile.language === targetLanguage) {
      handleCodeChange(fixedCode);
    } else {
      // Find matching file or update active file
      const matching = activeProject.files.find((f) => f.language === targetLanguage);
      if (matching) {
        updateActiveProject((proj) => ({
          ...proj,
          activeFileId: matching.id,
          files: proj.files.map((f) => (f.id === matching.id ? { ...f, content: fixedCode } : f)),
        }));
      } else {
        handleCodeChange(fixedCode);
      }
    }

    setBugReport(null);
    setHighlightedLine(null);
    showToast('AI fix applied to Sandbox! Click Run Code to verify & compare output.');
  };

  // Combine flagged lines from runtime error + AI Bug Report
  const editorErrorLines = useMemo(() => {
    const lines: number[] = [];
    if (executionOutput && !executionOutput.ok && executionOutput.errorLine) {
      lines.push(executionOutput.errorLine);
    }
    if (bugReport?.bugs) {
      for (const b of bugReport.bugs) {
        if (b.lineNumber > 0) lines.push(b.lineNumber);
      }
    }
    return Array.from(new Set(lines));
  }, [executionOutput, bugReport]);

  const isWebPreviewMode =
    activeProject.projectType === 'web' &&
    (activeFile.language === 'html' || activeFile.language === 'css' || activeProject.files.some((f) => f.language === 'html'));

  const completedMissionTasks = missionState.tasks.filter((t) => t.done).length;
  const missionTaskPct =
    missionState.tasks.length > 0
      ? Math.round((completedMissionTasks / missionState.tasks.length) * 100)
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 pb-16">
      {/* Header Section */}
      <div className="border-b border-[#E2D9EC] dark:border-[#B9A1E8]/15 pb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#6D4DA8] dark:text-[#D5FF72]">
            <Code2 className="w-3.5 h-3.5" />
            <span>Project Workspace &amp; Live Sandbox</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#211A29] dark:text-[#F8F5F0] tracking-tight">
            Build, Debug &amp; Ship Your Hackathon MVP
          </h1>
          <p className="text-xs sm:text-sm text-[#6E5C8A] dark:text-[#B9A1E8]/80 max-w-2xl">
            Manage your project mission checklist, write multi-file Web, Python, JS, TS, C, or C++ code, preview live, and autofix bugs with Gemini AI.
          </p>
        </div>

        {/* Starter Templates & Planner Toggle */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setPlannerOpen((o) => !o)}
            className="px-3 py-2 rounded-xl glass-panel text-xs font-semibold text-[#211A29] dark:text-[#F8F5F0] hover:border-[#6D4DA8]/50 dark:hover:border-[#D5FF72]/50 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5 text-[#6D4DA8] dark:text-[#B9A1E8]" />
            <span>Mission Planner ({missionTaskPct}%)</span>
            {plannerOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) handleLoadTemplate(e.target.value);
            }}
            className="bg-[#F8F5F0] dark:bg-[#211A29] border border-[#E2D9EC] dark:border-[#B9A1E8]/20 rounded-xl px-3 py-2 text-xs text-[#211A29] dark:text-[#D5FF72] focus:outline-none cursor-pointer"
          >
            <option value="">New from template...</option>
            {STARTER_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Collapsible Project Mission Planner */}
      {plannerOpen && (
        <section className="glass-panel-elevated rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E2D9EC] dark:border-[#B9A1E8]/15 pb-4">
            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#6D4DA8] dark:text-[#D5FF72]">
                Active Project Mission · {activeProject.files.length} file{activeProject.files.length === 1 ? '' : 's'}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-base font-extrabold text-[#211A29] dark:text-[#F8F5F0]">
                  {activeProject.name}
                </h2>
                <span className="text-[11px] font-mono text-emerald-600 dark:text-[#D5FF72]">
                  {completedMissionTasks}/{missionState.tasks.length} tasks done ({missionTaskPct}%)
                </span>
              </div>
            </div>

            {/* Development Stage Selector */}
            <div className="flex flex-wrap items-center gap-1.5">
              {DEV_STAGE_OPTIONS.map((stage) => {
                const isCurr = missionState.stage === stage;
                return (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => updateMissionState((prev) => ({ ...prev, stage }))}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isCurr
                        ? 'bg-gradient-to-r from-[#D5FF72] to-[#B9A1E8] text-[#211A29] font-bold shadow-sm'
                        : 'bg-[#F8F5F0] dark:bg-[#30253A]/70 text-[#6E5C8A] dark:text-[#B9A1E8] hover:bg-[#E2D9EC]/60 dark:hover:bg-[#30253A]'
                    }`}
                  >
                    {stage}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Task Checklist */}
            <div className="lg:col-span-7 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {missionState.tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() =>
                      updateMissionState((prev) => ({
                        ...prev,
                        tasks: prev.tasks.map((t) =>
                          t.id === task.id ? { ...t, done: !t.done } : t
                        ),
                      }))
                    }
                    className={`p-2.5 rounded-xl border text-left text-xs flex items-center gap-2 transition-colors cursor-pointer ${
                      task.done
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-[#6E5C8A] dark:text-[#B9A1E8] line-through'
                        : 'bg-[#F8F5F0] dark:bg-[#30253A]/60 border-[#E2D9EC] dark:border-[#B9A1E8]/15 text-[#211A29] dark:text-[#F8F5F0] hover:border-[#6D4DA8]/40 dark:hover:border-[#D5FF72]/40'
                    }`}
                  >
                    {task.done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#8E7AAE] shrink-0" />
                    )}
                    <span className="truncate">{task.text}</span>
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newTaskText.trim()) return;
                  updateMissionState((prev) => ({
                    ...prev,
                    tasks: [
                      ...prev.tasks,
                      { id: `pt-${Date.now()}`, text: newTaskText.trim(), done: false },
                    ],
                  }));
                  setNewTaskText('');
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="Add milestone task (e.g. Connect API endpoint)..."
                  className="flex-1 px-3 py-1.5 rounded-xl bg-[#F8F5F0] dark:bg-[#30253A]/60 border border-[#E2D9EC] dark:border-[#B9A1E8]/20 text-xs text-[#211A29] dark:text-[#F8F5F0] focus:outline-none focus:border-[#6D4DA8] dark:focus:border-[#D5FF72]"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-[#211A29] dark:bg-[#30253A] hover:bg-[#30253A] dark:hover:bg-[#8E7AAE]/30 text-[#F8F5F0] text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Task</span>
                </button>
              </form>
            </div>

            {/* Tech Stack & Ship Actions */}
            <div className="lg:col-span-5 space-y-3">
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Selected Tech Stack
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {STACK_BADGE_OPTIONS.map((tag) => {
                    const active = missionState.techTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          updateMissionState((prev) => ({
                            ...prev,
                            techTags: active
                              ? prev.techTags.filter((x) => x !== tag)
                              : [...prev.techTags, tag],
                          }))
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border transition-colors cursor-pointer ${
                          active
                            ? 'bg-purple-500/15 border-purple-400/40 text-purple-700 dark:text-purple-200 font-semibold'
                            : 'bg-slate-100 dark:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {onNavigateTab && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('ai-features')}
                    className="px-3 py-1.5 rounded-xl bg-[#D5FF72]/15 border border-[#6D4DA8]/30 dark:border-[#D5FF72]/40 text-[#211A29] dark:text-[#D5FF72] text-[11px] font-semibold hover:bg-[#D5FF72]/25 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>GitHub &amp; Doc Generator</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('academy')}
                    className="px-3 py-1.5 rounded-xl bg-[#B9A1E8]/15 border border-[#B9A1E8]/40 text-[#6D4DA8] dark:text-[#B9A1E8] text-[11px] font-semibold hover:bg-[#B9A1E8]/25 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Rocket className="w-3.5 h-3.5" />
                    <span>Deployment Guide</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 right-6 z-50 px-4 py-2.5 rounded-xl bg-[#30253A] text-[#D5FF72] border border-[#B9A1E8]/40 shadow-xl text-xs font-medium flex items-center gap-2">
          <Check className="w-4 h-4 text-[#D5FF72]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Project Management Toolbar */}
      <div className="glass-panel rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {!renamingProject ? (
            <>
              <select
                value={activeProject.id}
                onChange={(e) => handleSelectProject(e.target.value)}
                aria-label="Select saved project"
                className="bg-[#F8F5F0] dark:bg-[#211A29] border border-[#E2D9EC] dark:border-[#B9A1E8]/20 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#211A29] dark:text-[#F8F5F0] focus:outline-none"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.projectType.toUpperCase()})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setProjectNameDraft(activeProject.name);
                  setRenamingProject(true);
                }}
                title="Rename current project"
                className="p-1.5 rounded-lg bg-[#E2D9EC]/50 dark:bg-[#30253A] text-[#6E5C8A] dark:text-[#B9A1E8] hover:text-[#6D4DA8] dark:hover:text-[#D5FF72] cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (projectNameDraft.trim()) {
                  updateActiveProject((p) => ({ ...p, name: projectNameDraft.trim() }));
                  showToast('Project renamed');
                }
                setRenamingProject(false);
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                value={projectNameDraft}
                onChange={(e) => setProjectNameDraft(e.target.value)}
                autoFocus
                className="bg-[#211A29] border border-[#D5FF72] rounded-lg px-2.5 py-1 text-xs text-[#F8F5F0] focus:outline-none"
              />
              <button
                type="submit"
                className="p-1.5 rounded-lg bg-emerald-600 text-white cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setRenamingProject(false)}
                className="p-1.5 rounded-lg bg-[#30253A] text-[#B9A1E8] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          {/* Project Environment Selector */}
          <select
            value={activeProject.projectType}
            onChange={(e) => handleSwitchProjectLanguage(e.target.value as ProjectType)}
            aria-label="Runtime Environment"
            className="bg-[#F8F5F0] dark:bg-[#211A29] border border-[#E2D9EC] dark:border-[#B9A1E8]/20 rounded-lg px-2.5 py-1.5 text-xs text-[#6D4DA8] dark:text-[#D5FF72] font-mono focus:outline-none cursor-pointer"
          >
            <option value="web">Web (HTML/CSS/JS)</option>
            <option value="javascript">JavaScript (Node)</option>
            <option value="typescript">TypeScript (esbuild)</option>
            <option value="python">Python 3.10</option>
            <option value="c">C (Isolated Sandbox)</option>
            <option value="cpp">C++ (Isolated Sandbox)</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={handleCreateBlankProject}
            className="px-2.5 py-1.5 rounded-lg bg-[#E2D9EC]/50 dark:bg-[#30253A] hover:bg-[#E2D9EC] dark:hover:bg-[#8E7AAE]/30 text-[#211A29] dark:text-[#F8F5F0] flex items-center gap-1 cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>

          <button
            type="button"
            onClick={handleSaveProject}
            className="px-2.5 py-1.5 rounded-lg bg-[#E2D9EC]/50 dark:bg-[#30253A] hover:bg-[#E2D9EC] dark:hover:bg-[#8E7AAE]/30 text-[#211A29] dark:text-[#F8F5F0] flex items-center gap-1 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-emerald-500" />
            <span>Save</span>
          </button>

          <input
            ref={importInputRef}
            type="file"
            multiple
            accept=".html,.css,.js,.jsx,.ts,.tsx,.py,.c,.cpp,.h,.txt"
            onChange={handleImportFiles}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="px-2.5 py-1.5 rounded-lg bg-[#E2D9EC]/50 dark:bg-[#30253A] hover:bg-[#E2D9EC] dark:hover:bg-[#8E7AAE]/30 text-[#211A29] dark:text-[#F8F5F0] flex items-center gap-1 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import</span>
          </button>

          <button
            type="button"
            onClick={handleExportActiveFile}
            className="px-2.5 py-1.5 rounded-lg bg-[#E2D9EC]/50 dark:bg-[#30253A] hover:bg-[#E2D9EC] dark:hover:bg-[#8E7AAE]/30 text-[#211A29] dark:text-[#F8F5F0] flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={handleDeleteProject}
            title="Delete current project"
            className="px-2.5 py-1.5 rounded-lg bg-[#E2D9EC]/50 dark:bg-[#30253A] hover:bg-rose-600 hover:text-white text-[#6E5C8A] dark:text-[#B9A1E8] flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Delete</span>
          </button>
        </div>
      </div>

      {/* Main Split-Pane Workspace */}
      <div
        ref={splitContainerRef}
        className="flex flex-col lg:flex-row gap-4 lg:gap-0 items-stretch"
      >
        {/* LEFT PANE: Multi-File Tabs + Code Editor + Primary Action Bar */}
        <div
          style={{ '--left-w': `${leftPanePercent}%` } as React.CSSProperties}
          className="lg:w-[var(--left-w)] bg-white dark:bg-[#211A29]/95 border border-[#E2D9EC] dark:border-[#B9A1E8]/20 rounded-2xl p-3.5 space-y-3 shadow-sm flex flex-col justify-between min-w-0"
        >
          <div className="space-y-3 flex-1 flex flex-col">
            {/* Multi-file Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#E2D9EC] dark:border-[#B9A1E8]/15">
              {activeProject.files.map((file) => {
                const isSelected = file.id === activeFile.id;
                return (
                  <div
                    key={file.id}
                    className={`group inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono shrink-0 border transition-colors ${
                      isSelected
                        ? 'bg-[#D5FF72]/15 border-[#6D4DA8]/40 dark:border-[#D5FF72]/50 text-[#6D4DA8] dark:text-[#D5FF72] font-semibold'
                        : 'bg-[#F8F5F0] dark:bg-[#30253A]/70 border-[#E2D9EC] dark:border-[#B9A1E8]/15 text-[#6E5C8A] dark:text-[#B9A1E8] hover:text-[#211A29] dark:hover:text-[#F8F5F0]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveProject((p) => ({ ...p, activeFileId: file.id }))
                      }
                      className="cursor-pointer"
                    >
                      {file.name}
                    </button>
                    {activeProject.files.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteFile(file.id)}
                        title={`Remove ${file.name}`}
                        className="opacity-60 hover:opacity-100 hover:text-rose-400 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}

              {!creatingFile ? (
                <button
                  type="button"
                  onClick={() => setCreatingFile(true)}
                  title="Add file to project"
                  className="px-2 py-1.5 rounded-lg text-xs text-[#6E5C8A] dark:text-[#B9A1E8] hover:text-[#6D4DA8] dark:hover:text-[#D5FF72] hover:bg-[#E2D9EC]/50 dark:hover:bg-[#30253A] flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <FilePlus className="w-3.5 h-3.5" />
                  <span>Add File</span>
                </button>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddFile();
                  }}
                  className="inline-flex items-center gap-1 shrink-0"
                >
                  <input
                    type="text"
                    value={newFileName}
                    onChange={(e) => setNewFileName(e.target.value)}
                    placeholder="utils.py / app.js"
                    autoFocus
                    className="w-32 bg-[#211A29] border border-[#D5FF72] rounded px-2 py-1 text-xs text-[#F8F5F0] font-mono focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="p-1 rounded bg-emerald-600 text-white cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCreatingFile(false);
                      setNewFileName('');
                    }}
                    className="p-1 rounded bg-[#30253A] text-[#B9A1E8] cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </form>
              )}
            </div>

            {/* Code Editor */}
            <div className="flex-1">
              <CodeEditor
                code={activeFile.content}
                language={activeFile.language}
                filename={activeFile.name}
                onChange={handleCodeChange}
                errorLines={editorErrorLines}
                highlightedLine={highlightedLine}
                onToast={showToast}
              />
            </div>
          </div>

          {/* Sandbox Action Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2D9EC] dark:border-[#B9A1E8]/15">
            <div className="flex items-center gap-2">
              {activeFile.language !== 'html' && activeFile.language !== 'css' && (
                <>
                  <button
                    type="button"
                    onClick={handleRunBackendCode}
                    disabled={running}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{running ? 'Executing...' : 'Run Code'}</span>
                  </button>

                  {running && (
                    <button
                      type="button"
                      onClick={handleStopBackendCode}
                      className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Square className="w-3 h-3" />
                      <span>Stop</span>
                    </button>
                  )}
                </>
              )}

              {isWebPreviewMode && activeFile.language === 'html' && (
                <button
                  type="button"
                  onClick={() => setRightTab('output')}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Live Preview</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleAnalyseWithAI()}
              className="px-4 py-2 text-xs font-bold text-[#211A29] bg-gradient-to-r from-[#D5FF72] to-[#B9A1E8] hover:opacity-90 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Bug className="w-3.5 h-3.5" />
              <span>Analyse with AI</span>
            </button>
          </div>
        </div>

        {/* Draggable Resizer Handle (Desktop) */}
        <div
          role="separator"
          aria-orientation="vertical"
          title="Drag to resize editor and output panels"
          onMouseDown={() => {
            isResizingRef.current = true;
          }}
          className="hidden lg:flex w-3 items-center justify-center cursor-col-resize group select-none"
        >
          <div className="w-1 h-16 rounded-full bg-[#E2D9EC] dark:bg-[#30253A] group-hover:bg-[#6D4DA8] dark:group-hover:bg-[#D5FF72] transition-colors" />
        </div>

        {/* RIGHT PANE: Output / Live Preview OR AI Bug Troubleshooter */}
        <div
          className="lg:flex-1 bg-white dark:bg-[#211A29]/95 border border-[#E2D9EC] dark:border-[#B9A1E8]/20 rounded-2xl p-3.5 flex flex-col min-w-0 shadow-sm"
        >
          {/* Right Pane Tab Switcher */}
          <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#E2D9EC] dark:border-[#B9A1E8]/15">
            <div className="flex items-center gap-1.5 bg-[#F8F5F0] dark:bg-[#30253A]/70 p-1 rounded-xl border border-[#E2D9EC] dark:border-[#B9A1E8]/15">
              <button
                type="button"
                onClick={() => setRightTab('output')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  rightTab === 'output'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-[#6E5C8A] dark:text-[#B9A1E8] hover:text-[#211A29] dark:hover:text-[#F8F5F0]'
                }`}
              >
                {isWebPreviewMode ? <Eye className="w-3.5 h-3.5" /> : <Terminal className="w-3.5 h-3.5" />}
                <span>{isWebPreviewMode ? 'Live Web Preview' : 'Execution Output'}</span>
              </button>

              <button
                type="button"
                onClick={() => setRightTab('troubleshooter')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  rightTab === 'troubleshooter'
                    ? 'bg-[#6D4DA8] text-[#F8F5F0] shadow'
                    : 'text-[#6E5C8A] dark:text-[#B9A1E8] hover:text-[#211A29] dark:hover:text-[#F8F5F0]'
                }`}
              >
                <Bug className="w-3.5 h-3.5" />
                <span>AI Bug Troubleshooter</span>
                {bugReport && bugReport.bugs.length > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px]">
                    {bugReport.bugs.length}
                  </span>
                )}
              </button>
            </div>

            <span className="hidden xl:inline-flex items-center gap-1 text-[10px] font-mono text-slate-400">
              <SplitSquareHorizontal className="w-3.5 h-3.5" /> Drag divider to resize
            </span>
          </div>

          {/* Right Pane Content */}
          <div className="flex-1 flex flex-col min-h-[420px]">
            {rightTab === 'output' ? (
              isWebPreviewMode ? (
                <LiveWebPreview
                  files={activeProject.files}
                  onDebugRuntimeError={(errMsg) => handleAnalyseWithAI(errMsg)}
                />
              ) : (
                <div className="flex flex-col h-full space-y-3">
                  {/* Stdin Input Box */}
                  <div className="bg-[#211A29] border border-[#B9A1E8]/20 rounded-xl p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#B9A1E8]/80">
                      <span>Standard Input (stdin)</span>
                      <button
                        type="button"
                        onClick={handleResetOutput}
                        className="text-[#B9A1E8]/80 hover:text-[#D5FF72] flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" /> Clear Output
                      </button>
                    </div>
                    <textarea
                      value={activeProject.stdin}
                      onChange={(e) =>
                        updateActiveProject((p) => ({ ...p, stdin: e.target.value }))
                      }
                      rows={2}
                      placeholder="Optional program input lines (e.g., for input(), scanf, cin)..."
                      className="w-full font-mono text-xs bg-[#30253A] text-[#F8F5F0] border border-[#B9A1E8]/20 rounded-lg p-2 focus:outline-none focus:border-[#D5FF72] resize-y"
                    />
                  </div>

                  {/* Execution Result Panel */}
                  <div className="flex-1 bg-[#211A29] border border-[#B9A1E8]/20 rounded-xl overflow-hidden flex flex-col">
                    <div className="px-3 py-2 bg-[#30253A] border-b border-[#B9A1E8]/20 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <span className="text-[#F8F5F0] font-semibold">Sandbox Terminal</span>
                        {executionOutput && (
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              executionOutput.ok
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                            }`}
                          >
                            {executionOutput.status.replace('_', ' ')}
                          </span>
                        )}
                      </div>

                      {executionOutput && (
                        <span className="text-[10px] text-[#B9A1E8]/80">
                          {executionOutput.engine} · {executionOutput.executionTimeMs}ms · exit{' '}
                          {executionOutput.exitCode ?? '—'}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 p-3 font-mono text-xs overflow-y-auto space-y-3">
                      {!executionOutput && !running && (
                        <div className="text-[#B9A1E8]/80 py-8 text-center space-y-2">
                          <p>Click <strong>Run Code</strong> to execute {activeFile.name} inside an isolated backend sandbox.</p>
                          <p className="text-[11px] text-[#8E7AAE]">Time limit: 4s · Output cap: 64KB · No host access</p>
                        </div>
                      )}

                      {running && (
                        <div className="text-[#D5FF72] animate-pulse">
                          Running {activeFile.name} in isolated sandbox...
                        </div>
                      )}

                      {executionOutput && !running && (
                        <>
                          {executionOutput.stdout && (
                            <div className="space-y-1">
                              <div className="text-[10px] uppercase text-emerald-400 font-bold">
                                stdout
                              </div>
                              <pre className="p-2.5 rounded-lg bg-[#30253A] text-[#F8F5F0] whitespace-pre-wrap break-words border border-[#B9A1E8]/20">
                                {executionOutput.stdout}
                              </pre>
                            </div>
                          )}

                          {executionOutput.stderr && (
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] uppercase text-rose-400 font-bold">
                                  stderr / error output
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleAnalyseWithAI(executionOutput.stderr)}
                                  className="px-2.5 py-1 rounded-lg bg-[#6D4DA8] hover:bg-[#8E7AAE] text-[#F8F5F0] text-[11px] font-sans font-semibold flex items-center gap-1 cursor-pointer shadow"
                                >
                                  <Sparkles className="w-3 h-3" />
                                  <span>Debug This Error</span>
                                </button>
                              </div>
                              <pre className="p-2.5 rounded-lg bg-rose-950/30 text-rose-300 whitespace-pre-wrap break-words border border-rose-500/30">
                                {executionOutput.stderr}
                              </pre>
                            </div>
                          )}

                          {!executionOutput.stdout && !executionOutput.stderr && executionOutput.ok && (
                            <div className="text-[#B9A1E8]/80">
                              Program exited with code 0 and produced no output.
                            </div>
                          )}

                          {/* Original vs Corrected Output Comparison after AI Auto Fix */}
                          {awaitingPostFixComparison && previousOutputSnapshot && (
                            <div className="pt-2 border-t border-[#B9A1E8]/20 space-y-2">
                              <div className="flex items-center gap-1.5 text-[11px] font-sans font-bold text-[#D5FF72]">
                                <GitCompare className="w-3.5 h-3.5" />
                                <span>Original vs Corrected Output Comparison</span>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                <div className="p-2 rounded-lg bg-[#30253A] border border-rose-500/30 space-y-1">
                                  <div className="text-[10px] uppercase text-rose-400 font-bold">
                                    Before AI Fix ({previousOutputSnapshot.status})
                                  </div>
                                  <pre className="text-[11px] text-[#F8F5F0]/80 whitespace-pre-wrap break-words max-h-28 overflow-y-auto">
                                    {previousOutputSnapshot.stderr || previousOutputSnapshot.stdout || '(empty)'}
                                  </pre>
                                </div>
                                <div className="p-2 rounded-lg bg-[#30253A] border border-emerald-500/30 space-y-1">
                                  <div className="text-[10px] uppercase text-emerald-400 font-bold">
                                    After AI Fix ({executionOutput.status})
                                  </div>
                                  <pre className="text-[11px] text-emerald-200 whitespace-pre-wrap break-words max-h-28 overflow-y-auto">
                                    {executionOutput.ok
                                      ? executionOutput.stdout || '(exited cleanly with 0)'
                                      : executionOutput.stderr || executionOutput.stdout}
                                  </pre>
                                </div>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )
            ) : (
              <BugTroubleshooterPanel
                sandboxCode={activeFile.content}
                sandboxLanguage={activeFile.language}
                sandboxFilename={activeFile.name}
                projectFiles={activeProject.files}
                latestRuntimeError={activeRuntimeError}
                analysisTriggerCount={analysisTriggerCount}
                report={bugReport}
                onReportChange={setBugReport}
                onJumpToLine={(line) => {
                  setHighlightedLine(line);
                  showToast(`Highlighted line ${line} in ${activeFile.name}`);
                }}
                onApplyFixedCodeToSandbox={handleApplyFixedCodeToSandbox}
                onToast={showToast}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
