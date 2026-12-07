import { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Square,
  RefreshCw,
  RotateCcw,
  Monitor,
  Tablet,
  Smartphone,
  Terminal,
  Trash2,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { ConsoleLogEntry, SandboxFile } from './types';

interface LiveWebPreviewProps {
  files: SandboxFile[];
  onDebugRuntimeError: (errorMessage: string) => void;
  onResetPreview?: () => void;
}

type ViewportSize = 'desktop' | 'tablet' | 'mobile';

function buildSandboxedHtml(files: SandboxFile[], runId: number): string {
  const htmlFile = files.find((f) => f.language === 'html');
  const cssFiles = files.filter((f) => f.language === 'css');
  const jsFiles = files.filter((f) => f.language === 'javascript');

  const rawHtml = htmlFile?.content || '<!DOCTYPE html><html><head></head><body></body></html>';
  const combinedCss = cssFiles.map((f) => `/* ${f.name} */\n${f.content}`).join('\n\n');
  const combinedJs = jsFiles.map((f) => `// ${f.name}\n${f.content}`).join('\n\n');

  const bridgeScript = `
<script>
(function() {
  const RUN_ID = ${runId};
  const send = (level, parts, lineNumber) => {
    try {
      const msg = parts.map(p => {
        if (p instanceof Error) return p.stack || p.message;
        if (typeof p === 'object' && p !== null) {
          try { return JSON.stringify(p, null, 2); } catch { return String(p); }
        }
        return String(p);
      }).join(' ');
      window.parent.postMessage({ source: 'hb-sandbox-iframe', runId: RUN_ID, level, message: msg, lineNumber }, '*');
    } catch {}
  };
  ['log', 'info', 'warn', 'error'].forEach((lvl) => {
    const orig = console[lvl].bind(console);
    console[lvl] = function(...args) {
      send(lvl, args);
      orig(...args);
    };
  });
  window.addEventListener('error', function(event) {
    send('error', [(event.message || 'Runtime error') + (event.lineno ? ' (line ' + event.lineno + ')' : '')], event.lineno || undefined);
  });
  window.addEventListener('unhandledrejection', function(event) {
    const reason = event.reason && event.reason.message ? event.reason.message : String(event.reason);
    send('error', ['Unhandled Promise Rejection: ' + reason]);
  });
})();
</script>`;

  const styleTag = combinedCss ? `<style>\n${combinedCss}\n</style>` : '';
  const scriptTag = combinedJs
    ? `<script>\ntry {\n${combinedJs}\n} catch (err) {\n  console.error(err);\n}\n</script>`
    : '';

  let doc = rawHtml;
  if (/<head[^>]*>/i.test(doc)) {
    doc = doc.replace(/<head[^>]*>/i, (m) => `${m}\n${bridgeScript}\n${styleTag}`);
  } else {
    doc = `${bridgeScript}\n${styleTag}\n${doc}`;
  }

  if (/<\/body>/i.test(doc)) {
    doc = doc.replace(/<\/body>/i, `${scriptTag}\n</body>`);
  } else {
    doc = `${doc}\n${scriptTag}`;
  }

  return doc;
}

export function LiveWebPreview({ files, onDebugRuntimeError, onResetPreview }: LiveWebPreviewProps) {
  const [viewport, setViewport] = useState<ViewportSize>('desktop');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [isRunning, setIsRunning] = useState(true);
  const [runCounter, setRunCounter] = useState(1);
  const [consoleLogs, setConsoleLogs] = useState<ConsoleLogEntry[]>([]);
  const [appliedDoc, setAppliedDoc] = useState<string>('');

  const compiledDoc = useMemo(() => buildSandboxedHtml(files, runCounter), [files, runCounter]);

  useEffect(() => {
    if (!isRunning || !autoRefresh) return;
    const timer = setTimeout(() => {
      setConsoleLogs([]);
      setAppliedDoc(compiledDoc);
    }, 350);
    return () => clearTimeout(timer);
  }, [compiledDoc, autoRefresh, isRunning]);

  // Listen for sandboxed iframe console & error postMessages
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const data = event.data;
      if (!data || data.source !== 'hb-sandbox-iframe') return;
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setConsoleLogs((prev) => [
        ...prev.slice(-99),
        {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          level: data.level || 'log',
          message: String(data.message ?? ''),
          timestamp: now,
          lineNumber: typeof data.lineNumber === 'number' ? data.lineNumber : undefined,
        },
      ]);
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  const handleRun = () => {
    setIsRunning(true);
    setConsoleLogs([]);
    setRunCounter((c) => c + 1);
    setAppliedDoc(buildSandboxedHtml(files, runCounter + 1));
  };

  const handleStop = () => {
    setIsRunning(false);
    setAppliedDoc('<!DOCTYPE html><html><body style="background:#291B3E;color:#DCD2FF;font-family:sans-serif;display:grid;place-items:center;height:100vh;margin:0;font-size:13px;">Preview stopped. Click Run to restart.</body></html>');
  };

  const handleRefresh = () => {
    handleRun();
  };

  const handleReset = () => {
    onResetPreview?.();
    handleRun();
  };

  const latestError = consoleLogs.filter((l) => l.level === 'error').slice(-1)[0];

  const frameWidthClass =
    viewport === 'mobile'
      ? 'w-[375px] max-w-full'
      : viewport === 'tablet'
        ? 'w-[768px] max-w-full'
        : 'w-full';

  return (
    <div className="flex flex-col h-full space-y-3">
      {/* Preview Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#DCD2FF] dark:border-[#DCD2FF]/20">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleRun}
            className="px-3 py-1.5 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-bold flex items-center gap-1 cursor-pointer transition-all"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run</span>
          </button>

          <button
            type="button"
            onClick={handleStop}
            disabled={!isRunning}
            className="px-2.5 py-1.5 rounded-xl bg-[#DDE0EB]/60 dark:bg-[#44315F]/75 hover:bg-rose-600 hover:text-white text-[#44315F] dark:text-[#FCFAFF] text-xs font-semibold flex items-center gap-1 disabled:opacity-40 cursor-pointer transition-colors"
          >
            <Square className="w-3 h-3" />
            <span>Stop</span>
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            title="Refresh preview"
            className="p-1.5 rounded-xl bg-[#FCFAFF] dark:bg-[#44315F]/75 border border-[#DCD2FF]/75 dark:border-[#DCD2FF]/25 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FFF0A8] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          {onResetPreview && (
            <button
              type="button"
              onClick={handleReset}
              title="Reset preview & project files"
              className="p-1.5 rounded-xl bg-[#FCFAFF] dark:bg-[#44315F]/75 border border-[#DCD2FF]/75 dark:border-[#DCD2FF]/25 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FFF0A8] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Responsive Viewport Size Switcher & Auto-Refresh */}
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 text-[11px] text-[#6A528C] dark:text-[#DCD2FF] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="accent-[#44315F] dark:accent-[#B8DFFF] rounded"
            />
            <span>Auto</span>
          </label>

          <div className="flex items-center bg-[#FCFAFF] dark:bg-[#44315F]/75 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-0.5">
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              title="Mobile (375px)"
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewport === 'mobile'
                  ? 'bg-gradient-to-r from-[#DCD2FF] to-[#B8DFFF] text-[#44315F]'
                  : 'text-[#6A528C] dark:text-[#DCD2FF]/75 hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('tablet')}
              title="Tablet (768px)"
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewport === 'tablet'
                  ? 'bg-gradient-to-r from-[#DCD2FF] to-[#B8DFFF] text-[#44315F]'
                  : 'text-[#6A528C] dark:text-[#DCD2FF]/75 hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
              }`}
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              title="Desktop (100%)"
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewport === 'desktop'
                  ? 'bg-gradient-to-r from-[#DCD2FF] to-[#B8DFFF] text-[#44315F]'
                  : 'text-[#6A528C] dark:text-[#DCD2FF]/75 hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Sandboxed Iframe Container */}
      <div className="flex-1 min-h-[260px] bg-[#FCFAFF] dark:bg-[#291B3E]/85 rounded-2xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25 p-2 flex justify-center overflow-auto">
        <div className={`${frameWidthClass} h-full min-h-[240px] bg-white rounded-xl overflow-hidden shadow-inner border border-[#DCD2FF] dark:border-[#DCD2FF]/25 transition-all duration-200`}>
          <iframe
            key={runCounter}
            srcDoc={appliedDoc}
            title="Sandboxed Live Preview"
            sandbox="allow-scripts"
            className="w-full h-full min-h-[240px] border-none bg-white"
          />
        </div>
      </div>

      {/* Runtime Console Panel */}
      <div className="bg-[#291B3E] border border-[#DCD2FF]/30 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-3 py-1.5 bg-[#44315F] border-b border-[#DCD2FF]/25 text-[11px] font-mono">
          <div className="flex items-center gap-2 text-[#FCFAFF]">
            <Terminal className="w-3.5 h-3.5 text-[#FFF0A8]" />
            <span>Preview Console ({consoleLogs.length})</span>
            {latestError && (
              <span className="inline-flex items-center gap-1 text-rose-300">
                <AlertTriangle className="w-3 h-3" /> Error detected
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {latestError && (
              <button
                type="button"
                onClick={() => onDebugRuntimeError(latestError.message)}
                className="px-2.5 py-0.5 rounded-lg y2k-holographic-btn text-[#44315F] text-[10px] font-bold flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span>Debug This Error</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setConsoleLogs([])}
              title="Clear console"
              className="text-[#DCD2FF] hover:text-[#FCFAFF] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="max-h-36 overflow-y-auto p-2.5 space-y-1 font-mono text-xs">
          {consoleLogs.length === 0 ? (
            <div className="text-[#DCD2FF]/65 text-[11px]">No console logs or runtime errors yet.</div>
          ) : (
            consoleLogs.map((entry) => (
              <div
                key={entry.id}
                className={`flex items-start justify-between gap-2 px-2 py-1 rounded ${
                  entry.level === 'error'
                    ? 'bg-rose-500/15 text-rose-200 border border-rose-400/25'
                    : entry.level === 'warn'
                      ? 'bg-[#FFF0A8]/15 text-[#FFF0A8]'
                      : 'text-[#FCFAFF]'
                }`}
              >
                <span className="whitespace-pre-wrap break-all">
                  <span className="text-[#DCD2FF]/60 mr-1.5">[{entry.timestamp}]</span>
                  {entry.message}
                </span>
                {entry.level === 'error' && (
                  <button
                    type="button"
                    onClick={() => onDebugRuntimeError(entry.message)}
                    className="shrink-0 text-[10px] text-[#F6C5E8] hover:text-[#FFF0A8] underline cursor-pointer"
                  >
                    Debug
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
