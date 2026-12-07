import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Copy, Check, RotateCcw, Eraser, Wand2, AlertCircle } from 'lucide-react';
import { FileLanguage } from './types';
import { highlightLine, formatCodeBasic } from './syntaxHighlight';

interface CodeEditorProps {
  code: string;
  language: FileLanguage;
  filename: string;
  onChange: (nextCode: string) => void;
  onResetFile?: () => void;
  errorLines?: number[];
  highlightedLine?: number | null;
  onToast?: (msg: string) => void;
}

export function CodeEditor({
  code,
  language,
  filename,
  onChange,
  onResetFile,
  errorLines = [],
  highlightedLine = null,
  onToast,
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [cursorInfo, setCursorInfo] = useState({ line: 1, col: 1 });

  const lines = useMemo(() => code.split('\n'), [code]);
  const errorLineSet = useMemo(() => new Set(errorLines.filter((n) => n > 0)), [errorLines]);

  const highlightedLines = useMemo(
    () => lines.map((line) => highlightLine(line, language)),
    [lines, language]
  );

  // Scroll editor to highlightedLine when requested by Bug Report click
  useEffect(() => {
    if (!highlightedLine || !textareaRef.current) return;
    const lineHeight = 24; // leading-6 = 24px
    const targetTop = Math.max(0, (highlightedLine - 3) * lineHeight);
    textareaRef.current.scrollTop = targetTop;
    if (highlightRef.current) highlightRef.current.scrollTop = targetTop;
    if (gutterRef.current) gutterRef.current.scrollTop = targetTop;
  }, [highlightedLine]);

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (highlightRef.current) {
      highlightRef.current.scrollTop = ta.scrollTop;
      highlightRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop;
    }
  };

  const updateCursorInfo = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    const before = ta.value.slice(0, ta.selectionStart);
    const split = before.split('\n');
    setCursorInfo({ line: split.length, col: split[split.length - 1].length + 1 });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const ta = textareaRef.current;
    if (!ta) return;

    const indentUnit = language === 'python' ? '    ' : '  ';

    if (e.key === 'Tab') {
      e.preventDefault();
      const start = ta.selectionStart;
      const end = ta.selectionEnd;

      if (e.shiftKey) {
        // Outdent current line
        const lineStart = code.lastIndexOf('\n', start - 1) + 1;
        const currentLine = code.slice(lineStart, end);
        if (currentLine.startsWith(indentUnit)) {
          const updated = code.slice(0, lineStart) + currentLine.slice(indentUnit.length) + code.slice(end);
          onChange(updated);
          requestAnimationFrame(() => {
            ta.selectionStart = ta.selectionEnd = Math.max(lineStart, start - indentUnit.length);
          });
        }
        return;
      }

      const updated = code.slice(0, start) + indentUnit + code.slice(end);
      onChange(updated);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + indentUnit.length;
      });
      return;
    }

    if (e.key === 'Enter') {
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const lineStart = code.lastIndexOf('\n', start - 1) + 1;
      const currentLine = code.slice(lineStart, start);
      const baseIndentMatch = currentLine.match(/^(\s*)/);
      const baseIndent = baseIndentMatch ? baseIndentMatch[1] : '';

      const trimmedEnd = currentLine.trimEnd();
      const shouldIncrease =
        trimmedEnd.endsWith('{') ||
        (language === 'python' && trimmedEnd.endsWith(':')) ||
        (language === 'html' && /^<[a-zA-Z][^>]*>$/.test(trimmedEnd) && !trimmedEnd.endsWith('/>'));

      if (baseIndent || shouldIncrease) {
        e.preventDefault();
        const extra = shouldIncrease ? indentUnit : '';
        const insertion = '\n' + baseIndent + extra;
        const updated = code.slice(0, start) + insertion + code.slice(end);
        onChange(updated);
        requestAnimationFrame(() => {
          ta.selectionStart = ta.selectionEnd = start + insertion.length;
        });
      }
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    onToast?.('Code copied to clipboard');
    setTimeout(() => setCopied(false), 1800);
  };

  const handleFormat = () => {
    const formatted = formatCodeBasic(code, language);
    onChange(formatted);
    onToast?.('Formatted code indentation');
  };

  const handleClear = () => {
    onChange('');
    onToast?.(`Cleared ${filename}`);
  };

  return (
    <div className="flex flex-col h-full min-h-[380px] rounded-2xl border border-[#DCD2FF]/35 bg-[#291B3E] overflow-hidden shadow-lg">
      {/* Editor Sub-toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#44315F]/90 border-b border-[#DCD2FF]/25 text-xs font-mono text-[#DCD2FF]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-2 py-0.5 rounded-lg bg-[#FFF0A8]/20 text-[#FFF0A8] border border-[#FFF0A8]/40 text-[11px] uppercase font-bold">
            {language}
          </span>
          <span className="truncate text-[#FCFAFF] font-semibold">{filename}</span>
          {errorLineSet.size > 0 && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-400/40 text-[10px]">
              <AlertCircle className="w-3 h-3" />
              {errorLineSet.size} {errorLineSet.size === 1 ? 'line flagged' : 'lines flagged'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={handleFormat}
            title="Auto-format indentation"
            className="px-2 py-1 rounded-lg hover:bg-[#291B3E] text-[#DCD2FF] hover:text-[#FFF0A8] flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Format</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            title="Copy file code"
            className="px-2 py-1 rounded-lg hover:bg-[#291B3E] text-[#DCD2FF] hover:text-[#B8DFFF] flex items-center gap-1 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#54E6B1]" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          {onResetFile && (
            <button
              type="button"
              onClick={onResetFile}
              title="Reset file to template default"
              className="px-2 py-1 rounded-lg hover:bg-[#291B3E] text-[#DCD2FF] hover:text-[#FFF0A8] flex items-center gap-1 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleClear}
            title="Clear file contents"
            className="px-2 py-1 rounded-lg hover:bg-[#291B3E] text-[#DCD2FF] hover:text-[#F6C5E8] flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>
        </div>
      </div>

      {/* Editor Body with Line Gutter + Highlight Layer + Transparent Textarea */}
      <div className="relative flex-1 flex min-h-[340px] max-h-[540px] overflow-hidden bg-[#291B3E]">
        {/* Line Number Gutter */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="w-12 shrink-0 select-none overflow-hidden py-4 pr-2 text-right font-mono text-[12px] leading-6 text-[#DCD2FF]/55 bg-[#44315F]/45 border-r border-[#DCD2FF]/20"
        >
          {lines.map((_, idx) => {
            const lineNum = idx + 1;
            const hasErr = errorLineSet.has(lineNum);
            const isHighlighted = highlightedLine === lineNum;
            return (
              <div
                key={lineNum}
                className={`px-1.5 flex items-center justify-end gap-1 ${
                  hasErr
                    ? 'text-rose-300 font-bold bg-rose-500/20'
                    : isHighlighted
                      ? 'text-[#FFF0A8] font-bold bg-[#FFF0A8]/15'
                      : ''
                }`}
              >
                {hasErr && <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />}
                <span>{lineNum}</span>
              </div>
            );
          })}
        </div>

        {/* Code Overlay & Editable Textarea */}
        <div className="relative flex-1 overflow-hidden">
          <div
            ref={highlightRef}
            aria-hidden="true"
            className="absolute inset-0 overflow-hidden pointer-events-none p-4 font-mono text-[13px] leading-6 whitespace-pre text-[#FCFAFF]"
          >
            {highlightedLines.map((html, idx) => {
              const lineNum = idx + 1;
              const hasErr = errorLineSet.has(lineNum);
              const isHighlighted = highlightedLine === lineNum;
              return (
                <div
                  key={lineNum}
                  className={
                    hasErr
                      ? 'bg-rose-500/15 -mx-4 px-4 border-l-2 border-rose-400'
                      : isHighlighted
                        ? 'bg-[#FFF0A8]/15 -mx-4 px-4 border-l-2 border-[#FFF0A8]'
                        : ''
                  }
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              );
            })}
          </div>

          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => onChange(e.target.value)}
            onScroll={syncScroll}
            onKeyDown={handleKeyDown}
            onClick={updateCursorInfo}
            onKeyUp={updateCursorInfo}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            aria-label={`Code editor for ${filename}`}
            className="relative z-10 w-full h-full p-4 font-mono text-[13px] leading-6 bg-transparent text-transparent caret-[#B8DFFF] resize-none focus:outline-none whitespace-pre overflow-auto selection:bg-[#DCD2FF]/30"
          />
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#44315F]/85 border-t border-[#DCD2FF]/20 text-[11px] font-mono text-[#DCD2FF]">
        <span>
          Ln {cursorInfo.line}, Col {cursorInfo.col} · {lines.length} lines · {code.length} chars
        </span>
        <span className="text-[#B8DFFF]/80">Tab = indent · Shift+Tab = outdent</span>
      </div>
    </div>
  );
}
