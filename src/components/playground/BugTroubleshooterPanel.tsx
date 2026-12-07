import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bug,
  Sparkles,
  Wrench,
  Upload,
  Check,
  X,
  Copy,
  Send,
  AlertTriangle,
  ShieldAlert,
  Zap,
  CheckCircle2,
  Bot,
  User,
  FileCode2,
} from 'lucide-react';
import {
  AutoFixResponse,
  BugItem,
  BugReport,
  BugSeverity,
  FileLanguage,
  SandboxFile,
  detectLanguageFromFilename,
} from './types';
import { useAuth } from '../../context/AuthContext';
import {
  BugHistoryRecord,
  loadUserBugHistory,
  saveUserBugHistoryEntry,
} from '../../services/userDataService';
import { authFetch } from '../../utils/authFetch';

interface DebugChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface BugTroubleshooterPanelProps {
  sandboxCode: string;
  sandboxLanguage: FileLanguage;
  sandboxFilename: string;
  projectFiles: SandboxFile[];
  latestRuntimeError: string;
  analysisTriggerCount: number;
  report: BugReport | null;
  onReportChange: (report: BugReport | null) => void;
  onJumpToLine: (line: number) => void;
  onApplyFixedCodeToSandbox: (fixedCode: string, targetLanguage: FileLanguage) => void;
  onToast: (msg: string) => void;
}

const SEVERITY_BADGE: Record<BugSeverity, string> = {
  Critical: 'bg-rose-500/20 text-rose-200 border-rose-400/40',
  High: 'bg-[#F6C5E8]/20 text-[#F6C5E8] border-[#F6C5E8]/45',
  Medium: 'bg-[#FFF0A8]/20 text-[#FFF0A8] border-[#FFF0A8]/45',
  Low: 'bg-[#B8DFFF]/20 text-[#B8DFFF] border-[#B8DFFF]/45',
};

function computeSimpleLineDiff(original: string, fixed: string) {
  const origLines = original.split('\n');
  const fixLines = fixed.split('\n');
  const maxLen = Math.max(origLines.length, fixLines.length);
  const rows: Array<{ line: number; orig?: string; fixed?: string; changed: boolean }> = [];
  for (let i = 0; i < maxLen; i++) {
    const o = origLines[i];
    const f = fixLines[i];
    rows.push({
      line: i + 1,
      orig: o,
      fixed: f,
      changed: o !== f,
    });
  }
  return rows;
}

export function BugTroubleshooterPanel({
  sandboxCode,
  sandboxLanguage,
  sandboxFilename,
  projectFiles,
  latestRuntimeError,
  analysisTriggerCount,
  report,
  onReportChange,
  onJumpToLine,
  onApplyFixedCodeToSandbox,
  onToast,
}: BugTroubleshooterPanelProps) {
  const [sourceMode, setSourceMode] = useState<'sandbox' | 'custom'>('sandbox');
  const [customCode, setCustomCode] = useState('');
  const [customLanguage, setCustomLanguage] = useState<FileLanguage>('python');
  const [customErrorNote, setCustomErrorNote] = useState('');

  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid || '';
  const [analyzing, setAnalyzing] = useState(false);
  const [fixing, setFixing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [autoFixPreview, setAutoFixPreview] = useState<AutoFixResponse | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [bugHistory, setBugHistory] = useState<BugHistoryRecord[]>([]);

  const [chatMessages, setChatMessages] = useState<DebugChatMessage[]>([
    {
      id: 'init-1',
      role: 'assistant',
      text: 'Paste code, upload a file, or click "Analyse with AI" on your Sandbox code. I can pinpoint exact bug lines, explain runtime errors, and prepare safe diffs to fix issues.',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    if (!uid) {
      setBugHistory([]);
      return;
    }
    loadUserBugHistory(uid)
      .then(setBugHistory)
      .catch(() => {});
  }, [uid]);

  const analyzeAbortRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const activeCode = sourceMode === 'sandbox' ? sandboxCode : customCode;
  const activeLanguage = sourceMode === 'sandbox' ? sandboxLanguage : customLanguage;
  const activeErrorContext = sourceMode === 'sandbox' ? latestRuntimeError : customErrorNote;

  // Automatically trigger AI analysis when Sandbox "Analyse with AI" or "Debug This Error" is clicked
  useEffect(() => {
    if (analysisTriggerCount > 0) {
      setSourceMode('sandbox');
      runAnalysis(sandboxCode, sandboxLanguage, latestRuntimeError);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysisTriggerCount]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  const runAnalysis = async (
    targetCode = activeCode,
    targetLang = activeLanguage,
    targetError = activeErrorContext
  ) => {
    if (!targetCode.trim()) {
      setApiError('Cannot analyze empty source code. Write or paste code first.');
      return;
    }

    if (analyzeAbortRef.current) {
      analyzeAbortRef.current.abort();
    }
    const controller = new AbortController();
    analyzeAbortRef.current = controller;

    setAnalyzing(true);
    setApiError(null);
    setAutoFixPreview(null);

    try {
      const res = await authFetch('/api/gemini/debug-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          code: targetCode,
          language: targetLang,
          runtimeError: targetError,
          files: sourceMode === 'sandbox'
            ? projectFiles.map((f) => ({ name: f.name, content: f.content }))
            : [],
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `AI analysis failed (${res.status})`);
      }

      if (data.report) {
        onReportChange(data.report);
        if (uid) {
          const entry: BugHistoryRecord = {
            id: `bug-${Date.now()}`,
            language: targetLang,
            summary: String(data.report.summary || 'Diagnostic completed'),
            payload: data.report,
            createdAtMs: Date.now(),
          };
          setBugHistory((prev) => [entry, ...prev].slice(0, 15));
          void saveUserBugHistoryEntry(uid, entry).catch(() => {});
        }
        onToast(
          data.report.bugs.length > 0
            ? `Found ${data.report.bugs.length} potential issue(s)`
            : 'AI inspection complete'
        );
      } else {
        throw new Error('Unexpected response format from AI Troubleshooter.');
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      setApiError(err?.message || 'Failed to analyze code.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGenerateAutoFix = async () => {
    if (!activeCode.trim() || fixing) return;
    setFixing(true);
    setApiError(null);

    try {
      const bugContext = report
        ? `${report.summary}\n${report.bugs.map((b) => `Line ${b.lineNumber}: ${b.title} - ${b.suggestedSolution}`).join('\n')}`
        : '';

      const res = await authFetch('/api/gemini/autofix-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: activeCode,
          language: activeLanguage,
          runtimeError: activeErrorContext,
          bugSummary: bugContext,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate Auto Fix');
      }
      setAutoFixPreview(data);
    } catch (err: any) {
      setApiError(err?.message || 'Failed to generate AI Auto Fix.');
    } finally {
      setFixing(false);
    }
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setSourceMode('custom');
    setCustomCode(text);
    setCustomLanguage(detectLanguageFromFilename(file.name));
    onToast(`Loaded ${file.name} into Troubleshooter`);
    e.target.value = '';
  };

  const handleSendChat = async (preset?: string) => {
    const query = (preset ?? chatInput).trim();
    if (!query || chatLoading) return;

    const userMsg: DebugChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: query,
    };
    setChatMessages((prev) => [...prev, userMsg]);
    if (!preset) setChatInput('');
    setChatLoading(true);

    try {
      const res = await authFetch('/api/gemini/debug-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          code: activeCode,
          language: activeLanguage,
          runtimeError: activeErrorContext,
          analysisSummary: report
            ? `${report.summary} | Bugs: ${report.bugs.map((b) => `L${b.lineNumber} ${b.title}`).join('; ')}`
            : '',
          history: chatMessages.map((m) => ({
            role: m.role === 'user' ? 'user' : 'model',
            text: m.text,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Chat request failed');
      }
      setChatMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: data.reply || 'No response.' },
      ]);
    } catch (err: any) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: `Error: ${err?.message || 'Could not reach AI Debug Chat.'}`,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const diffRows = useMemo(() => {
    if (!autoFixPreview) return [];
    return computeSimpleLineDiff(activeCode, autoFixPreview.fixedCode);
  }, [activeCode, autoFixPreview]);

  const copySnippet = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    onToast('Snippet copied');
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Mode Switch & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#DCD2FF] dark:border-[#DCD2FF]/20">
        <div className="flex items-center gap-1.5 bg-[#FCFAFF] dark:bg-[#291B3E] p-1 rounded-xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs">
          <button
            type="button"
            onClick={() => setSourceMode('sandbox')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
              sourceMode === 'sandbox'
                ? 'bg-gradient-to-r from-[#DCD2FF] to-[#B8DFFF] text-[#44315F]'
                : 'text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
            }`}
          >
            Sandbox ({sandboxFilename})
          </button>
          <button
            type="button"
            onClick={() => setSourceMode('custom')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
              sourceMode === 'custom'
                ? 'bg-gradient-to-r from-[#DCD2FF] to-[#B8DFFF] text-[#44315F]'
                : 'text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
            }`}
          >
            Paste / Upload Code
          </button>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".js,.jsx,.ts,.tsx,.py,.c,.cpp,.h,.html,.css,.txt"
            onChange={handleUploadFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 py-1.5 rounded-xl bg-[#FCFAFF] dark:bg-[#44315F] hover:bg-[#DCD2FF]/40 text-[#44315F] dark:text-[#FCFAFF] text-xs font-medium flex items-center gap-1.5 cursor-pointer border border-[#DCD2FF] dark:border-[#DCD2FF]/25"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload File</span>
          </button>

          <button
            type="button"
            onClick={() => runAnalysis()}
            disabled={analyzing}
            className="px-3 py-1.5 rounded-xl y2k-holographic-btn disabled:opacity-60 text-[#44315F] text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow"
          >
            <Bug className="w-3.5 h-3.5" />
            <span>{analyzing ? 'Analysing...' : 'Analyse Code'}</span>
          </button>

          <button
            type="button"
            onClick={handleGenerateAutoFix}
            disabled={fixing || !activeCode.trim()}
            className="px-3 py-1.5 rounded-xl y2k-chrome-surface disabled:opacity-50 text-[#44315F] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>{fixing ? 'Fixing...' : 'AI Auto Fix'}</span>
          </button>
        </div>
      </div>

      {bugHistory.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-[11px] font-semibold text-[#6A528C] dark:text-[#DCD2FF]/80 shrink-0">Saved Diagnostics:</span>
          {bugHistory.slice(0, 4).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onReportChange(item.payload as unknown as BugReport)}
              className="px-2.5 py-1 rounded-xl bg-[#FCFAFF] dark:bg-[#44315F]/75 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[11px] text-[#44315F] dark:text-[#FCFAFF] hover:border-[#B8DFFF] shrink-0 max-w-[190px] truncate cursor-pointer"
              title={item.summary}
            >
              {item.language}: {item.summary}
            </button>
          ))}
        </div>
      )}

      {/* Custom Paste / Upload Area */}
      {sourceMode === 'custom' && (
        <div className="bg-[#291B3E] border border-[#DCD2FF]/30 rounded-2xl p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono text-[#DCD2FF] flex items-center gap-1.5">
              <FileCode2 className="w-3.5 h-3.5 text-[#FFF0A8]" />
              External Snippet for AI Inspection
            </span>
            <select
              value={customLanguage}
              onChange={(e) => setCustomLanguage(e.target.value as FileLanguage)}
              className="bg-[#44315F] border border-[#DCD2FF]/30 rounded-lg px-2 py-1 text-xs text-[#FFF0A8]"
            >
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="python">Python</option>
              <option value="c">C</option>
              <option value="cpp">C++</option>
              <option value="html">HTML</option>
              <option value="css">CSS</option>
            </select>
          </div>
          <textarea
            value={customCode}
            onChange={(e) => setCustomCode(e.target.value)}
            rows={6}
            placeholder="Paste buggy code here or click Upload File above..."
            className="w-full font-mono text-xs p-3 bg-[#44315F]/80 text-[#FCFAFF] border border-[#DCD2FF]/25 rounded-xl focus:outline-none focus:border-[#B8DFFF]"
          />
          <input
            type="text"
            value={customErrorNote}
            onChange={(e) => setCustomErrorNote(e.target.value)}
            placeholder="Optional: Paste compiler/runtime error message here..."
            className="w-full font-mono text-xs px-3 py-1.5 bg-[#44315F]/80 text-[#F6C5E8] border border-[#DCD2FF]/25 rounded-xl focus:outline-none focus:border-[#F6C5E8]"
          />
        </div>
      )}

      {/* Active Runtime Error Banner (from Sandbox) */}
      {sourceMode === 'sandbox' && latestRuntimeError && (
        <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 font-mono flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          <div className="min-w-0 flex-1">
            <div className="font-bold text-rose-400 text-[11px] uppercase mb-0.5">
              Captured Execution Error Context
            </div>
            <div className="whitespace-pre-wrap break-words max-h-20 overflow-y-auto">
              {latestRuntimeError}
            </div>
          </div>
        </div>
      )}

      {/* API Error Display */}
      {apiError && (
        <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200 flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{apiError}</span>
          </div>
          <button type="button" onClick={() => setApiError(null)} className="text-rose-300 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* AI Auto Fix Diff Preview & Confirmation */}
      {autoFixPreview && (
        <div className="bg-[#291B3E] border border-[#B8DFFF]/45 rounded-2xl p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCD2FF]/20 pb-2">
            <div>
              <h4 className="text-xs font-bold text-[#B8DFFF] flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" />
                AI Auto Fix Diff Preview (Confirmation Required)
              </h4>
              <p className="text-[11px] text-[#DCD2FF] mt-0.5">{autoFixPreview.changeSummary}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (sourceMode === 'custom') {
                    setCustomCode(autoFixPreview.fixedCode);
                    onApplyFixedCodeToSandbox(autoFixPreview.fixedCode, customLanguage);
                  } else {
                    onApplyFixedCodeToSandbox(autoFixPreview.fixedCode, sandboxLanguage);
                  }
                  setAutoFixPreview(null);
                }}
                className="px-3 py-1.5 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Apply Fix to Sandbox</span>
              </button>
              <button
                type="button"
                onClick={() => setAutoFixPreview(null)}
                className="px-2.5 py-1.5 rounded-xl bg-[#44315F] hover:bg-[#573F78] text-[#DCD2FF] text-xs font-medium cursor-pointer"
              >
                Reject
              </button>
            </div>
          </div>

          {autoFixPreview.changes?.length > 0 && (
            <ul className="space-y-1 text-[11px] text-[#DCD2FF]">
              {autoFixPreview.changes.map((c, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-[#FFF0A8] font-mono shrink-0">[{c.lineHint}]</span>
                  <span>{c.description}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="max-h-52 overflow-auto rounded-xl border border-[#DCD2FF]/25 bg-[#1B112B] font-mono text-[11px]">
            {diffRows.map((row) =>
              row.changed ? (
                <div key={row.line} className="border-b border-[#DCD2FF]/15">
                  {row.orig !== undefined && (
                    <div className="px-2.5 py-0.5 bg-rose-500/15 text-rose-200 whitespace-pre">
                      <span className="inline-block w-8 text-[#DCD2FF]/50">{row.line}</span>- {row.orig}
                    </div>
                  )}
                  {row.fixed !== undefined && (
                    <div className="px-2.5 py-0.5 bg-[#B8DFFF]/15 text-[#B8DFFF] whitespace-pre">
                      <span className="inline-block w-8 text-[#DCD2FF]/50">{row.line}</span>+ {row.fixed}
                    </div>
                  )}
                </div>
              ) : (
                <div key={row.line} className="px-2.5 py-0.5 text-[#DCD2FF]/70 whitespace-pre">
                  <span className="inline-block w-8 text-[#DCD2FF]/40">{row.line}</span>  {row.orig}
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Structured Bug Report */}
      {report && (
        <div className="space-y-3">
          <div className="p-3 rounded-2xl bg-[#291B3E] border border-[#DCD2FF]/25 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#FCFAFF]">
                {report.overallHealth === 'clean' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#B8DFFF]" />
                ) : (
                  <Sparkles className="w-4 h-4 text-[#F6C5E8]" />
                )}
                <span>Structured AI Diagnostic Report</span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase border ${
                  report.overallHealth === 'critical'
                    ? 'bg-rose-500/20 text-rose-200 border-rose-400/40'
                    : report.overallHealth === 'warnings'
                      ? 'bg-[#FFF0A8]/20 text-[#FFF0A8] border-[#FFF0A8]/40'
                      : 'bg-[#B8DFFF]/20 text-[#B8DFFF] border-[#B8DFFF]/40'
                }`}
              >
                {report.bugs.length} {report.bugs.length === 1 ? 'Issue' : 'Issues'}
              </span>
            </div>
            <p className="text-xs text-[#DCD2FF] leading-relaxed">{report.summary}</p>
            <p className="text-[11px] text-[#DCD2FF]/70 italic">{report.securityNotes}</p>
          </div>

          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {report.bugs.length === 0 ? (
              <div className="p-3 rounded-xl bg-[#B8DFFF]/15 border border-[#B8DFFF]/35 text-xs text-[#B8DFFF]">
                No syntax, runtime, or logic defects detected in this static pass. Always test edge cases with custom inputs.
              </div>
            ) : (
              report.bugs.map((bug: BugItem) => (
                <div
                  key={bug.id}
                  className="p-3 rounded-2xl bg-[#291B3E] border border-[#DCD2FF]/25 space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded-lg border text-[10px] font-bold uppercase ${SEVERITY_BADGE[bug.severity]}`}
                      >
                        {bug.severity}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#44315F] text-[#FFF0A8] text-[10px] font-mono">
                        {bug.errorType}
                      </span>
                      <span className="font-bold text-[#FCFAFF]">{bug.title}</span>
                    </div>

                    {sourceMode === 'sandbox' && (
                      <button
                        type="button"
                        onClick={() => onJumpToLine(bug.lineNumber)}
                        className="px-2 py-0.5 rounded-lg bg-[#FFF0A8]/15 hover:bg-[#FFF0A8]/25 text-[#FFF0A8] border border-[#FFF0A8]/35 font-mono text-[10px] cursor-pointer"
                      >
                        Line {bug.lineNumber} →
                      </button>
                    )}
                    {sourceMode === 'custom' && (
                      <span className="font-mono text-[10px] text-[#FFF0A8]">
                        Line {bug.lineNumber}
                      </span>
                    )}
                  </div>

                  <div className="text-[#DCD2FF] space-y-1 text-[11px] leading-relaxed">
                    <p>
                      <strong className="text-[#FCFAFF]">Root Cause:</strong> {bug.rootCause || bug.explanation}
                    </p>
                    <p>
                      <strong className="text-[#B8DFFF]">Fix:</strong> {bug.suggestedSolution}
                    </p>
                  </div>

                  {bug.correctedSnippet && (
                    <div className="relative bg-[#1B112B] border border-[#DCD2FF]/20 rounded-xl p-2 font-mono text-[11px] text-[#B8DFFF] overflow-x-auto">
                      <button
                        type="button"
                        onClick={() => copySnippet(bug.id, bug.correctedSnippet)}
                        className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-[#44315F] text-[#FCFAFF] hover:text-[#FFF0A8] cursor-pointer"
                        title="Copy suggested snippet"
                      >
                        {copiedId === bug.id ? (
                          <Check className="w-3 h-3 text-[#FFF0A8]" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                      <pre className="pr-7 whitespace-pre-wrap">{bug.correctedSnippet}</pre>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Interactive AI Debug Chat */}
      <div className="flex-1 min-h-[210px] flex flex-col bg-[#291B3E] border border-[#DCD2FF]/30 rounded-2xl overflow-hidden">
        <div className="px-3 py-2 bg-[#44315F] border-b border-[#DCD2FF]/25 flex items-center justify-between text-xs">
          <span className="font-semibold text-[#FCFAFF] flex items-center gap-1.5">
            <Bot className="w-3.5 h-3.5 text-[#FFF0A8]" />
            AI Debug Chat
          </span>
          <span className="text-[10px] font-mono text-[#B8DFFF]">Context: {activeLanguage}</span>
        </div>

        <div className="flex-1 max-h-48 overflow-y-auto p-3 space-y-2.5 text-xs">
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                  msg.role === 'user'
                    ? 'y2k-holographic-btn text-[#44315F]'
                    : 'bg-[#44315F] text-[#DCD2FF] border border-[#DCD2FF]/35'
                }`}
              >
                {msg.role === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
              </div>
              <div
                className={`px-3 py-2 rounded-xl max-w-[85%] whitespace-pre-wrap leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-[#DCD2FF] to-[#B8DFFF] text-[#44315F] font-semibold'
                    : 'bg-[#44315F]/90 border border-[#DCD2FF]/25 text-[#FCFAFF]'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {chatLoading && (
            <div className="text-[11px] font-mono text-[#F6C5E8] flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 animate-pulse" /> Thinking through your code...
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="px-2.5 py-1.5 bg-[#44315F]/55 border-t border-[#DCD2FF]/20 flex items-center gap-1.5 overflow-x-auto">
          {[
            'Why is my code not working?',
            'What does this error mean?',
            'How can I optimise this function?',
          ].map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handleSendChat(prompt)}
              disabled={chatLoading}
              className="px-2 py-1 rounded-lg bg-[#291B3E] hover:bg-[#44315F] border border-[#DCD2FF]/25 text-[10px] text-[#DCD2FF] whitespace-nowrap cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendChat();
          }}
          className="p-2 border-t border-[#DCD2FF]/25 bg-[#44315F]/85 flex items-center gap-2"
        >
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask about errors, edge cases, or performance..."
            className="flex-1 bg-[#291B3E] border border-[#DCD2FF]/25 rounded-xl px-3 py-1.5 text-xs text-[#FCFAFF] placeholder:text-[#DCD2FF]/50 focus:outline-none focus:border-[#B8DFFF]"
          />
          <button
            type="submit"
            disabled={chatLoading || !chatInput.trim()}
            className="p-2 rounded-xl y2k-holographic-btn disabled:opacity-50 text-[#44315F] cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
