import { useState } from 'react';
import { motion } from 'motion/react';
import {
  GitBranch,
  GitCommit,
  GitPullRequest,
  UploadCloud,
  Sparkles,
  Loader2,
  Copy,
  Check,
  ShieldCheck,
  Terminal,
  RotateCcw,
} from 'lucide-react';
import { authFetch } from '../../utils/authFetch';

interface GitHubGuideViewProps {
  onOpenAiBuddyWithContext: (context: string) => void;
}

interface SimCommit {
  id: string;
  hash: string;
  branch: 'main' | 'feat/ui';
  message: string;
}

const GITHUB_STEPS = [
  {
    num: '01',
    title: 'Creating Repositories',
    summary: 'Initialize a cloud folder on GitHub for your team codebase with a clear .gitignore file.',
    command: 'git init && git remote add origin https://github.com/you/hackathon-mvp.git',
  },
  {
    num: '02',
    title: 'Understanding Commits',
    summary: 'A commit is a named save-point of your working code so you can always rewind safely.',
    command: 'git add . && git commit -m "Build Idea Lab card layout"',
  },
  {
    num: '03',
    title: 'Pushing Code',
    summary: 'Uploads your local commits to GitHub so teammates and deployment tools can access them.',
    command: 'git push -u origin main',
  },
  {
    num: '04',
    title: 'Branches',
    summary: 'Separate parallel timelines let you test a risky feature without breaking the working main demo.',
    command: 'git checkout -b feat/api-playground',
  },
  {
    num: '05',
    title: 'Pull Requests',
    summary: 'A checklist & review step before merging a teammate’s feature branch cleanly into main.',
    command: '# Open PR on GitHub -> Review diff -> Merge into main',
  },
  {
    num: '06',
    title: 'Team Collaboration',
    summary: 'Always run git pull before starting work so you stay synced with teammates’ latest commits.',
    command: 'git pull origin main',
  },
  {
    num: '07',
    title: 'Deployment',
    summary: 'Connect your GitHub main branch to Vercel or Cloud Run for instant live HTTPS links.',
    command: 'npm run build  # Verify zero build errors before final push',
  },
];

export function GitHubGuideView({ onOpenAiBuddyWithContext }: GitHubGuideViewProps) {
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  // Interactive Branch & Commit Graph Simulator
  const [currentBranch, setCurrentBranch] = useState<'main' | 'feat/ui'>('main');
  const [featureCreated, setFeatureCreated] = useState(false);
  const [pushedCount, setPushedCount] = useState(1);
  const [commits, setCommits] = useState<SimCommit[]>([
    { id: 'c1', hash: 'a1b2c3', branch: 'main', message: 'Initial hackathon starter' },
  ]);
  const [lastCommand, setLastCommand] = useState('git init && git commit -m "Initial hackathon starter"');

  // Quick README Generator using /api/ai/doc-generator
  const [projName, setProjName] = useState('Campus Study Match');
  const [projSummary, setProjSummary] = useState('AI companion connecting college learners for peer study sprints.');
  const [projStack, setProjStack] = useState('React, Tailwind CSS, Express, Firebase, Gemini API');
  const [readmeLoading, setReadmeLoading] = useState(false);
  const [readmeOutput, setReadmeOutput] = useState('');
  const [copiedReadme, setCopiedReadme] = useState(false);

  const makeHash = () => Math.random().toString(16).slice(2, 8);

  const simCreateBranch = () => {
    setFeatureCreated(true);
    setCurrentBranch('feat/ui');
    setLastCommand('git checkout -b feat/ui');
  };

  const simCommit = () => {
    const msg =
      currentBranch === 'main'
        ? `Update core layout #${commits.length + 1}`
        : `Add responsive UI card #${commits.length + 1}`;
    setCommits((prev) => [
      ...prev,
      { id: `c-${Date.now()}`, hash: makeHash(), branch: currentBranch, message: msg },
    ]);
    setLastCommand(`git add . && git commit -m "${msg}"`);
  };

  const simMergePr = () => {
    if (!featureCreated) return;
    setCurrentBranch('main');
    setCommits((prev) => [
      ...prev,
      { id: `c-${Date.now()}`, hash: makeHash(), branch: 'main', message: 'Merge PR: feat/ui -> main' },
    ]);
    setLastCommand('git checkout main && git merge feat/ui');
  };

  const simPush = () => {
    setPushedCount(commits.length);
    setLastCommand(`git push origin ${currentBranch}`);
  };

  const simReset = () => {
    setCurrentBranch('main');
    setFeatureCreated(false);
    setPushedCount(1);
    setCommits([{ id: 'c1', hash: 'a1b2c3', branch: 'main', message: 'Initial hackathon starter' }]);
    setLastCommand('git init && git commit -m "Initial hackathon starter"');
  };

  const handleGenerateReadme = async () => {
    setReadmeLoading(true);
    try {
      const res = await authFetch('/api/ai/doc-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectName: projName,
          summary: projSummary,
          techStack: projStack,
          features: 'AI Idea helper, interactive live workflow, persistent cloud save',
        }),
      });
      const data = await res.json();
      if (res.ok && data.markdownContent) {
        setReadmeOutput(data.markdownContent);
      }
    } finally {
      setReadmeLoading(false);
    }
  };

  const activeStep = GITHUB_STEPS[activeStepIdx];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* Header */}
      <div className="border-b border-[#DCD2FF] dark:border-[#DCD2FF]/20 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-rounded uppercase tracking-widest text-[#44315F] dark:text-[#FFF0A8]">
            <GitBranch className="w-3.5 h-3.5" />
            <span>Mission 08 · Visual GitHub &amp; Deployment Guide</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] tracking-tight">
            Master Commits, Branches &amp; Shipping Without Fear
          </h1>
          <p className="text-sm text-[#6A528C] dark:text-[#DCD2FF]/85 max-w-2xl">
            Walk through the 7 essential GitHub steps visually, practice commits and pull requests in the interactive simulator, and generate a judge-ready README.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onOpenAiBuddyWithContext(
              'Give me a quick emergency guide on fixing common GitHub push conflicts during a team hackathon.'
            )
          }
          className="px-4 py-2.5 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-extrabold flex items-center gap-2 cursor-pointer shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Ask Buddy Git Help</span>
        </button>
      </div>

      {/* 7-Step Interactive Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {GITHUB_STEPS.map((st, idx) => (
          <button
            key={st.num}
            type="button"
            onClick={() => setActiveStepIdx(idx)}
            className={`p-3 rounded-2xl border text-left cursor-pointer transition-all space-y-1 ${
              activeStepIdx === idx
                ? 'bg-gradient-to-br from-[#DCD2FF]/50 to-[#B8DFFF]/40 border-[#B8DFFF] text-[#44315F] dark:text-[#FCFAFF]'
                : 'glass-panel text-[#44315F] dark:text-[#DCD2FF] hover:border-[#B8DFFF]'
            }`}
          >
            <div className="text-[10px] font-rounded font-bold text-[#44315F] dark:text-[#FFF0A8]">{st.num}</div>
            <div className="text-xs font-bold leading-snug">{st.title}</div>
          </button>
        ))}
      </div>

      <motion.div
        key={activeStep.num}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel-elevated rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <div className="text-sm font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
            {activeStep.num}. {activeStep.title}
          </div>
          <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85">{activeStep.summary}</p>
        </div>
        <div className="px-4 py-2.5 rounded-xl bg-[#291B3E] border border-[#DCD2FF]/25 font-mono text-xs text-[#B8DFFF] shrink-0 overflow-x-auto">
          {activeStep.command}
        </div>
      </motion.div>

      {/* Interactive Commit & Branch Graph Simulator + README Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Visual Git Simulator */}
        <div className="lg:col-span-7 glass-panel-elevated rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
                Interactive Git Branch &amp; Commit Visualizer
              </h2>
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
                Active branch: <span className="font-mono font-bold text-[#44315F] dark:text-[#FFF0A8]">{currentBranch}</span> · Synced to GitHub: {pushedCount}/{commits.length} commits
              </p>
            </div>
            <button
              type="button"
              onClick={simReset}
              className="p-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FFF0A8] cursor-pointer"
              title="Reset simulator"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={simCommit}
              className="px-3.5 py-2 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <GitCommit className="w-3.5 h-3.5" />
              <span>Commit on {currentBranch}</span>
            </button>
            <button
              type="button"
              onClick={simCreateBranch}
              disabled={featureCreated && currentBranch === 'feat/ui'}
              className="px-3.5 py-2 rounded-xl bg-[#DCD2FF]/45 dark:bg-[#44315F] border border-[#DCD2FF] dark:border-[#DCD2FF]/35 text-[#44315F] dark:text-[#FCFAFF] text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Branch feat/ui</span>
            </button>
            <button
              type="button"
              onClick={simMergePr}
              disabled={!featureCreated}
              className="px-3.5 py-2 rounded-xl bg-[#B8DFFF]/45 dark:bg-[#B8DFFF]/20 border border-[#B8DFFF] text-[#44315F] dark:text-[#B8DFFF] text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
            >
              <GitPullRequest className="w-3.5 h-3.5" />
              <span>Merge Pull Request</span>
            </button>
            <button
              type="button"
              onClick={simPush}
              className="px-3.5 py-2 rounded-xl y2k-chrome-surface text-xs font-bold text-[#44315F] flex items-center gap-1.5 cursor-pointer"
            >
              <UploadCloud className="w-3.5 h-3.5 text-[#44315F]" />
              <span>Push</span>
            </button>
          </div>

          {/* Commit Visual Timeline */}
          <div className="p-4 rounded-2xl bg-[#291B3E] border border-[#DCD2FF]/25 space-y-2.5 max-h-64 overflow-y-auto">
            {commits.map((c, idx) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex items-center justify-between gap-3 p-2.5 rounded-xl border ${
                  c.branch === 'feat/ui'
                    ? 'ml-6 bg-[#F6C5E8]/15 border-[#F6C5E8]/40'
                    : 'bg-[#44315F]/75 border-[#DCD2FF]/20'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      c.branch === 'feat/ui' ? 'bg-[#F6C5E8]' : 'bg-[#B8DFFF]'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#FCFAFF] truncate">{c.message}</div>
                    <div className="text-[10px] font-mono text-[#DCD2FF]/75">
                      {c.branch} · #{c.hash}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-[#FFF0A8] shrink-0">
                  {idx < pushedCount ? 'On GitHub' : 'Local'}
                </span>
              </motion.div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E]/85 border border-[#DCD2FF] dark:border-[#DCD2FF]/20 flex items-center gap-2 font-mono text-xs text-[#44315F] dark:text-[#B8DFFF]">
            <Terminal className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">$ {lastCommand}</span>
          </div>

          <div className="p-3 rounded-xl bg-[#FFF0A8]/35 dark:bg-[#FFF0A8]/15 border border-[#FFF0A8] dark:border-[#FFF0A8]/40 flex items-center gap-2 text-xs text-[#44315F] dark:text-[#FFF0A8]">
            <ShieldCheck className="w-4 h-4 text-[#44315F] dark:text-[#FFF0A8] shrink-0" />
            <span>Always ensure `.env` and `node_modules` are listed in `.gitignore` before running `git push`.</span>
          </div>
        </div>

        {/* AI README Generator */}
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
              AI README.md Generator
            </h2>
            <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
              Generate a clean project README judges love reading in seconds.
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <input
              type="text"
              value={projName}
              onChange={(e) => setProjName(e.target.value)}
              placeholder="Project Title"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[#44315F] dark:text-[#FCFAFF]"
            />
            <input
              type="text"
              value={projSummary}
              onChange={(e) => setProjSummary(e.target.value)}
              placeholder="1-sentence project summary"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[#44315F] dark:text-[#FCFAFF]"
            />
            <input
              type="text"
              value={projStack}
              onChange={(e) => setProjStack(e.target.value)}
              placeholder="Tech stack"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[#44315F] dark:text-[#FCFAFF]"
            />
            <button
              type="button"
              onClick={() => void handleGenerateReadme()}
              disabled={readmeLoading}
              className="w-full py-2.5 rounded-2xl y2k-holographic-btn text-[#44315F] font-extrabold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {readmeLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{readmeLoading ? 'Writing README...' : 'Generate README.md'}</span>
            </button>
          </div>

          {readmeOutput && (
            <div className="space-y-2">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(readmeOutput);
                    setCopiedReadme(true);
                    window.setTimeout(() => setCopiedReadme(false), 1800);
                  }}
                  className="text-xs font-semibold text-[#44315F] dark:text-[#FFF0A8] flex items-center gap-1 cursor-pointer"
                >
                  {copiedReadme ? <Check className="w-3.5 h-3.5 text-[#44315F] dark:text-[#B8DFFF]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedReadme ? 'Copied Markdown' : 'Copy README'}</span>
                </button>
              </div>
              <pre className="max-h-56 overflow-y-auto p-3.5 rounded-2xl bg-[#291B3E] border border-[#DCD2FF]/25 font-mono text-[11px] text-[#FCFAFF] whitespace-pre-wrap">
                {readmeOutput}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
