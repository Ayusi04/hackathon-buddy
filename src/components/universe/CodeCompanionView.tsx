import { useState } from 'react';
import {
  Terminal,
  Sparkles,
  Bug,
  BookOpen,
  Wand2,
  Wrench,
  Code2,
  Loader2,
  AlertCircle,
  ArrowRight,
  Copy,
  Check,
} from 'lucide-react';
import { authFetch } from '../../utils/authFetch';
import { MarkdownMessage } from '../ai-buddy/MarkdownMessage';
import { BuddyMascot } from '../ui/BuddyMascot';

interface CodeCompanionViewProps {
  onOpenAiBuddyWithContext: (context: string) => void;
  onNavigateTab: (tab: string) => void;
}

type CompanionMode = 'explain' | 'generate' | 'debug' | 'concept' | 'improve';

const MODES: Array<{
  id: CompanionMode;
  label: string;
  desc: string;
  placeholder: string;
  sampleInput: string;
  icon: typeof Terminal;
}> = [
  {
    id: 'explain',
    label: 'Explain Code',
    desc: 'Paste unfamiliar code and Buddy explains what each part does in plain English.',
    placeholder: 'Paste any HTML, CSS, JavaScript, Python, or C++ snippet here...',
    sampleInput: `const [ideas, setIdeas] = useState([]);\nuseEffect(() => {\n  fetch('/api/sandbox/api-demo').then(r => r.json()).then(d => setIdeas(d.data));\n}, []);`,
    icon: BookOpen,
  },
  {
    id: 'generate',
    label: 'Generate Beginner Code',
    desc: 'Describe a small feature and get clean, well-commented beginner code.',
    placeholder: 'Describe what you want to build (e.g. a 25-minute Pomodoro study timer in React)...',
    sampleInput: 'Create a beginner-friendly HTML + JavaScript card where a student types a task and adds it to a checklist.',
    icon: Wand2,
  },
  {
    id: 'debug',
    label: 'Debug Errors',
    desc: 'Paste broken code and any red error text — Buddy finds the exact bug and fixes it.',
    placeholder: 'Paste the code that is throwing an error...',
    sampleInput: `function greet(name) {\n  return "Hello " + nmae.toUpperCase();\n}\nconsole.log(greet("Builder"));`,
    icon: Bug,
  },
  {
    id: 'concept',
    label: 'Explain Concept',
    desc: 'Learn confusing programming ideas through simple everyday analogies.',
    placeholder: 'Type a concept like "React useState", "async/await", "REST JSON", or "recursion"...',
    sampleInput: 'What is async/await in JavaScript and why do we use it when calling an API?',
    icon: Sparkles,
  },
  {
    id: 'improve',
    label: 'Suggest Improvements',
    desc: 'Get practical suggestions for cleaner structure, edge-case safety, and readability.',
    placeholder: 'Paste working code you want to polish for hackathon judges...',
    sampleInput: `async function loadUser(id) {\n  const r = await fetch('/api/users/' + id);\n  const d = await r.json();\n  return d;\n}`,
    icon: Wrench,
  },
];

const LANGUAGES = ['JavaScript / React', 'Python', 'HTML & CSS', 'C / C++', 'TypeScript'];

export function CodeCompanionView({
  onOpenAiBuddyWithContext,
  onNavigateTab,
}: CodeCompanionViewProps) {
  const [mode, setMode] = useState<CompanionMode>('explain');
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [codeOrTopic, setCodeOrTopic] = useState(MODES[0].sampleInput);
  const [errorText, setErrorText] = useState('');
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const activeConfig = MODES.find((m) => m.id === mode) || MODES[0];

  const handleSelectMode = (nextMode: CompanionMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    const found = MODES.find((m) => m.id === nextMode);
    if (found) setCodeOrTopic(found.sampleInput);
  };

  const handleRunCompanion = async () => {
    const trimmed = codeOrTopic.trim();
    if (!trimmed) {
      setErrorMsg('Please enter code or a question first.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setReply('');

    try {
      if (mode === 'debug') {
        const res = await authFetch('/api/gemini/debug-code', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: trimmed,
            language: language.toLowerCase().includes('python')
              ? 'python'
              : language.toLowerCase().includes('c /')
              ? 'cpp'
              : 'javascript',
            runtimeError: errorText,
          }),
        });
        const data = await res.json();
        if (res.ok && (data.summary || data.explanation || data.rootCause || data.fixedCode)) {
          const formatted = [
            data.rootCause ? `### What Caused the Error\n${data.rootCause}` : '',
            data.explanation ? `### Plain-English Explanation\n${data.explanation}` : '',
            data.fixedCode ? `### Fixed Code\n\`\`\`\n${data.fixedCode}\n\`\`\`` : '',
            data.summary && !data.explanation ? data.summary : '',
          ]
            .filter(Boolean)
            .join('\n\n');
          if (formatted) {
            setReply(formatted);
            setLoading(false);
            return;
          }
        }
      }

      const instructionPrefix: Record<CompanionMode, string> = {
        explain: `Explain this ${language} code step by step for an absolute hackathon beginner in plain English:\n\n\`\`\`\n${trimmed}\n\`\`\``,
        generate: `Write clean, beginner-friendly ${language} code for the following feature, with brief inline comments and 3 quick steps to test it:\n\n${trimmed}`,
        debug: `Find the bug in this ${language} snippet${
          errorText ? ` (Error observed: ${errorText})` : ''
        }, explain why it happened simply, and show the corrected code:\n\n\`\`\`\n${trimmed}\n\`\`\``,
        concept: `Explain this programming concept to a college beginner using a relatable everyday analogy plus a tiny 8-line ${language} example:\n\n${trimmed}`,
        improve: `Review this working ${language} code and suggest 3 beginner-friendly improvements (error handling, readability, edge cases) with an improved snippet:\n\n\`\`\`\n${trimmed}\n\`\`\``,
      };

      const res = await authFetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'code',
          message: instructionPrefix[mode],
          history: [],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Code Companion request failed.');
      setReply(data.reply || 'No response received.');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach AI Code Companion.');
    } finally {
      setLoading(false);
    }
  };

  const copyResponse = () => {
    if (!reply) return;
    navigator.clipboard.writeText(reply);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* Header */}
      <div className="border-b border-[#B9A1E8]/25 dark:border-[#B9A1E8]/15 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#6D4DA8] dark:text-[#D5FF72]">
            <Terminal className="w-3.5 h-3.5" />
            <span>Mission 05 &amp; 06 · AI Code Companion</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#211A29] dark:text-[#F8F5F0] tracking-tight">
            Beginner-Friendly Coding &amp; Debugging Mentor
          </h1>
          <p className="text-sm text-[#6E5C8A] dark:text-[#B9A1E8]/85 max-w-2xl">
            Ask Buddy to explain tricky syntax, generate clean starter snippets, fix bugs, or clarify programming concepts without intimidating jargon.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('playground')}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D5FF72] to-[#B9A1E8] text-[#211A29] text-xs font-extrabold flex items-center gap-2 cursor-pointer shrink-0 shadow-md"
        >
          <Code2 className="w-4 h-4" />
          <span>Open Live Code Sandbox</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelectMode(m.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                active
                  ? 'bg-[#D5FF72] text-[#211A29] shadow-md'
                  : 'glass-panel text-[#30253A] dark:text-[#B9A1E8] hover:border-[#D5FF72]/50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 glass-panel-elevated rounded-3xl p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-extrabold text-[#211A29] dark:text-[#F8F5F0]">
              {activeConfig.label}
            </h2>
            <p className="text-xs text-[#6E5C8A] dark:text-[#8E7AAE]">{activeConfig.desc}</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-mono uppercase tracking-wider text-[#6E5C8A] dark:text-[#8E7AAE]">
              Language / Stack
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] dark:bg-[#211A29] border border-[#B9A1E8]/35 dark:border-[#B9A1E8]/20 text-xs font-semibold text-[#211A29] dark:text-[#F8F5F0] focus:outline-none focus:border-[#D5FF72]"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-mono uppercase tracking-wider text-[#6E5C8A] dark:text-[#8E7AAE]">
                {mode === 'generate' || mode === 'concept' ? 'Your Prompt' : 'Your Code Snippet'}
              </label>
              <button
                type="button"
                onClick={() => setCodeOrTopic(activeConfig.sampleInput)}
                className="text-[11px] font-semibold text-[#6D4DA8] dark:text-[#D5FF72] hover:underline cursor-pointer"
              >
                Load Sample
              </button>
            </div>
            <textarea
              rows={9}
              value={codeOrTopic}
              onChange={(e) => setCodeOrTopic(e.target.value)}
              placeholder={activeConfig.placeholder}
              className="w-full p-3.5 rounded-2xl bg-[#F8F5F0] dark:bg-[#211A29] border border-[#B9A1E8]/35 dark:border-[#B9A1E8]/20 font-mono text-xs text-[#211A29] dark:text-[#D5FF72] placeholder:text-[#8E7AAE] focus:outline-none focus:border-[#D5FF72] leading-relaxed"
            />
          </div>

          {mode === 'debug' && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono uppercase tracking-wider text-[#6E5C8A] dark:text-[#8E7AAE]">
                Error Message (Optional)
              </label>
              <input
                type="text"
                value={errorText}
                onChange={(e) => setErrorText(e.target.value)}
                placeholder="e.g. ReferenceError: nmae is not defined"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F5F0] dark:bg-[#211A29] border border-[#B9A1E8]/35 dark:border-[#B9A1E8]/20 font-mono text-xs text-[#211A29] dark:text-[#F8F5F0] focus:outline-none focus:border-[#D5FF72]"
              />
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/35 text-xs text-rose-600 dark:text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleRunCompanion()}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#D5FF72] to-[#B9A1E8] text-[#211A29] font-extrabold text-xs shadow-lg shadow-[#D5FF72]/20 hover:brightness-105 disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{loading ? 'Buddy is analyzing...' : `Run ${activeConfig.label}`}</span>
          </button>
        </div>

        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 min-h-[420px] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between border-b border-[#B9A1E8]/20 dark:border-[#B9A1E8]/15 pb-3">
            <div className="flex items-center gap-2.5">
              <BuddyMascot size="xs" mood={loading ? 'thinking' : 'friendly'} />
              <span className="text-xs font-extrabold text-[#211A29] dark:text-[#F8F5F0]">
                Buddy&apos;s Explanation &amp; Code Output
              </span>
            </div>
            {reply && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={copyResponse}
                  className="px-2.5 py-1 rounded-lg bg-[#F8F5F0] dark:bg-[#211A29] text-[11px] font-semibold text-[#30253A] dark:text-[#F8F5F0] flex items-center gap-1 cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3 text-[#6D4DA8] dark:text-[#D5FF72]" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAiBuddyWithContext(`Follow up on this ${language} snippet:\n${codeOrTopic}`)}
                  className="px-2.5 py-1 rounded-lg bg-[#B9A1E8]/20 text-[11px] font-semibold text-[#6D4DA8] dark:text-[#B9A1E8] cursor-pointer"
                >
                  Continue in Chat
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="h-64 flex flex-col items-center justify-center gap-3 text-xs font-mono text-[#6D4DA8] dark:text-[#D5FF72]">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>Preparing beginner-friendly breakdown...</span>
              </div>
            ) : reply ? (
              <div className="prose-sm max-w-none">
                <MarkdownMessage content={reply} />
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center space-y-3 px-4">
                <BuddyMascot size="md" mood="friendly" />
                <h3 className="text-sm font-bold text-[#211A29] dark:text-[#F8F5F0]">
                  Ready when you are!
                </h3>
                <p className="text-xs text-[#6E5C8A] dark:text-[#8E7AAE] max-w-md">
                  Click &quot;Run {activeConfig.label}&quot; to see a plain-English walkthrough, or load your own code on the left.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
