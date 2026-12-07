import React, { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { highlightLine } from '../playground/syntaxHighlight';
import { FileLanguage } from '../playground/types';

function mapCodeLanguage(lang: string): FileLanguage {
  const lower = lang.toLowerCase().trim();
  if (lower === 'py' || lower === 'python') return 'python';
  if (lower === 'ts' || lower === 'tsx' || lower === 'typescript') return 'typescript';
  if (lower === 'html' || lower === 'xml') return 'html';
  if (lower === 'css' || lower === 'scss') return 'css';
  if (lower === 'cpp' || lower === 'c++' || lower === 'cc') return 'cpp';
  if (lower === 'c') return 'c';
  return 'javascript';
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^)]+\)|https?:\/\/[^\s)]+)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={`ic-${keyIdx++}`}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-[#E2D9EC]/80 dark:bg-[#30253A] text-[#6D4DA8] dark:text-[#D5FF72] font-mono text-[11px]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`b-${keyIdx++}`} className="font-bold text-[#211A29] dark:text-[#F8F5F0]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={`i-${keyIdx++}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('[')) {
      const mdLink = token.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
      if (mdLink) {
        parts.push(
          <a
            key={`a-${keyIdx++}`}
            href={mdLink[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#6D4DA8] dark:text-[#D5FF72] underline hover:opacity-80 break-all"
          >
            {mdLink[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    } else if (token.startsWith('http://') || token.startsWith('https://')) {
      parts.push(
        <a
          key={`u-${keyIdx++}`}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#6D4DA8] dark:text-[#D5FF72] underline hover:opacity-80 break-all"
        >
          {token}
        </a>
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);
  const mappedLang = mapCodeLanguage(language);
  const cleanCode = code.replace(/\n$/, '');
  const lines = cleanCode.split('\n');

  const handleCopy = () => {
    navigator.clipboard.writeText(cleanCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-2.5 rounded-2xl overflow-hidden border border-[#8E7AAE]/40 dark:border-[#B9A1E8]/25 bg-[#211A29] text-[#F8F5F0] shadow-lg">
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#30253A] border-b border-[#B9A1E8]/15 text-[10px] font-mono text-[#B9A1E8]">
        <div className="flex items-center gap-2">
          <Terminal className="w-3 h-3 text-[#D5FF72]" />
          <span className="uppercase text-[#D5FF72] font-bold tracking-wider">
            {language || 'code'}
          </span>
          <span className="text-[#8E7AAE]">· {lines.length} line{lines.length === 1 ? '' : 's'}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#B9A1E8]/15 hover:bg-[#B9A1E8]/25 text-[#F8F5F0] transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-300 font-semibold">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy snippet</span>
            </>
          )}
        </button>
      </div>
      <div className="p-3.5 overflow-x-auto font-mono text-[11.5px] leading-5">
        {lines.map((line, i) => (
          <div
            key={i}
            className="whitespace-pre"
            dangerouslySetInnerHTML={{ __html: highlightLine(line, mappedLang) }}
          />
        ))}
      </div>
    </div>
  );
}

export function MarkdownMessage({ content }: { content: string }) {
  const segments = content.split(/(```[\w+-]*\n[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-xs leading-relaxed break-words">
      {segments.map((seg, idx) => {
        if (!seg) return null;
        if (seg.startsWith('```') && seg.endsWith('```')) {
          const firstNewline = seg.indexOf('\n');
          const lang = firstNewline > 3 ? seg.slice(3, firstNewline).trim() : 'text';
          const codeBody = firstNewline !== -1 ? seg.slice(firstNewline + 1, -3) : seg.slice(3, -3);
          return <CodeBlock key={`cb-${idx}`} language={lang} code={codeBody} />;
        }

        const lines = seg.split('\n');
        return (
          <div key={`md-${idx}`} className="space-y-1.5">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lineIdx} className="h-1" />;

              if (trimmed.startsWith('### ')) {
                return (
                  <h4 key={lineIdx} className="text-xs font-bold text-[#211A29] dark:text-[#D5FF72] pt-1">
                    {renderInlineFormatting(trimmed.slice(4))}
                  </h4>
                );
              }
              if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
                const body = trimmed.replace(/^#{1,2}\s+/, '');
                return (
                  <h3 key={lineIdx} className="text-[13px] font-extrabold text-[#211A29] dark:text-[#F8F5F0] pt-1">
                    {renderInlineFormatting(body)}
                  </h3>
                );
              }
              if (/^[-*]\s+/.test(trimmed)) {
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1">
                    <span className="text-[#6D4DA8] dark:text-[#D5FF72] mt-0.5">•</span>
                    <div className="flex-1">{renderInlineFormatting(trimmed.replace(/^[-*]\s+/, ''))}</div>
                  </div>
                );
              }
              const orderedMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
              if (orderedMatch) {
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1">
                    <span className="text-[#6D4DA8] dark:text-[#B9A1E8] font-semibold shrink-0">
                      {orderedMatch[1]}
                    </span>
                    <div className="flex-1">{renderInlineFormatting(orderedMatch[2])}</div>
                  </div>
                );
              }
              return <p key={lineIdx}>{renderInlineFormatting(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}
