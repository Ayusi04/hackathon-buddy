import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  BookOpen,
  Trophy,
  Wrench,
  Sparkles,
  Users,
  Code2,
  ArrowRight,
  Lightbulb,
  Layers,
  Palette,
  Terminal,
  Globe,
  GitBranch,
  Presentation,
} from 'lucide-react';
import { LEARNING_PATHS } from '../data/learningPaths';
import { HACKATHONS } from '../data/hackathons';
import { DEV_TOOLS } from '../data/devTools';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult: (tab: string, itemPathId?: string) => void;
}

const QUICK_WORKSPACES = [
  { tab: 'idea-lab', label: 'Idea Lab (Brainstorm, Refine & Save Ideas)', tag: 'Build', icon: Lightbulb },
  { tab: 'tech-explorer', label: 'Tech Stack Explorer & Architecture Flow', tag: 'Learn', icon: Layers },
  { tab: 'uiux-studio', label: 'UI/UX Studio (Wireframes, Colors & Layouts)', tag: 'Design', icon: Palette },
  { tab: 'code-companion', label: 'Code Companion (Explain, Generate & Debug)', tag: 'AI Code', icon: Terminal },
  { tab: 'api-playground', label: 'API Playground (Live GET/POST/JSON Tester)', tag: 'API Lab', icon: Globe },
  { tab: 'github-guide', label: 'GitHub Guide (Commits, Branches & PRs)', tag: 'Git', icon: GitBranch },
  { tab: 'pitch-builder', label: 'Pitch Builder (8-Slide Hackathon Deck)', tag: 'Pitch', icon: Presentation },
  { tab: 'playground', label: 'My Projects & Live Code Sandbox', tag: 'Workspace', icon: Code2 },
  { tab: 'ai-features', label: 'AI Suite (Readiness, GitHub, Evaluator)', tag: 'AI Tools', icon: Sparkles },
  { tab: 'community', label: 'Team Finder & Project Ideas', tag: 'Community', icon: Users },
];

export function SearchModal({ isOpen, onClose, onSelectResult }: SearchModalProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const q = query.trim().toLowerCase();

  const matchedPaths = LEARNING_PATHS.filter(
    (p) => p.title.toLowerCase().includes(q) || p.shortDesc.toLowerCase().includes(q)
  );

  const matchedHackathons = HACKATHONS.filter(
    (h) =>
      h.title.toLowerCase().includes(q) ||
      h.tags.some((t) => t.toLowerCase().includes(q))
  );

  const matchedTools = DEV_TOOLS.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q)
  );

  const matchedWorkspaces = QUICK_WORKSPACES.filter((w) =>
    w.label.toLowerCase().includes(q)
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#291B3E]/75 backdrop-blur-md flex items-start justify-center pt-16 sm:pt-20 p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-elevated rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl space-y-4 p-4"
          >
            <div className="flex items-center justify-between border-b border-[#DCD2FF]/75 dark:border-[#DCD2FF]/20 pb-3 gap-3">
              <div className="flex items-center gap-2.5 flex-1">
                <Search className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF] shrink-0" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Search roadmaps, hackathons, tools, workspaces..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-transparent text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none placeholder:text-[#6A528C] dark:placeholder:text-[#DCD2FF]/60"
                />
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-[#44315F] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FFF0A8] text-[11px] font-mono px-2 py-1 rounded-lg bg-[#DCD2FF]/45 dark:bg-[#44315F]/65 cursor-pointer"
              >
                ESC
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto space-y-4 text-xs pr-1">
              {matchedWorkspaces.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-rounded font-semibold text-[#6A528C] dark:text-[#B8DFFF] uppercase tracking-wider">
                    Workspaces
                  </div>
                  {matchedWorkspaces.map((w) => {
                    const Icon = w.icon;
                    return (
                      <button
                        key={w.tab}
                        type="button"
                        onClick={() => {
                          onSelectResult(w.tab);
                          onClose();
                        }}
                        className="w-full p-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E]/70 hover:border-[#B8DFFF] border border-[#DCD2FF]/50 dark:border-[#DCD2FF]/15 cursor-pointer flex items-center justify-between text-[#44315F] dark:text-[#FCFAFF] transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="w-3.5 h-3.5 text-[#44315F] dark:text-[#B8DFFF]" />
                          <span className="font-semibold">{w.label}</span>
                        </div>
                        <span className="text-[10px] font-rounded text-[#44315F] dark:text-[#FFF0A8] font-bold">{w.tag}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {matchedPaths.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-rounded font-semibold text-[#6A528C] dark:text-[#F6C5E8] uppercase tracking-wider">
                    Learning Paths
                  </div>
                  {matchedPaths.slice(0, 3).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSelectResult('academy', p.id);
                        onClose();
                      }}
                      className="w-full p-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E]/70 hover:border-[#F6C5E8] border border-[#DCD2FF]/50 dark:border-[#DCD2FF]/15 cursor-pointer flex items-center justify-between text-[#44315F] dark:text-[#FCFAFF] transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <BookOpen className="w-3.5 h-3.5 text-[#44315F] dark:text-[#F6C5E8]" />
                        <span className="font-semibold">{p.title}</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#6A528C] dark:text-[#DCD2FF]" />
                    </button>
                  ))}
                </div>
              )}

              {matchedHackathons.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-rounded font-semibold text-[#6A528C] dark:text-[#FFF0A8] uppercase tracking-wider">
                    Hackathons
                  </div>
                  {matchedHackathons.slice(0, 3).map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => {
                        onSelectResult('radar');
                        onClose();
                      }}
                      className="w-full p-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E]/70 hover:border-[#FFF0A8] border border-[#DCD2FF]/50 dark:border-[#DCD2FF]/15 cursor-pointer flex items-center justify-between text-[#44315F] dark:text-[#FCFAFF] transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <Trophy className="w-3.5 h-3.5 text-[#44315F] dark:text-[#FFF0A8]" />
                        <span className="font-semibold truncate">{h.title}</span>
                      </div>
                      <span className="text-[#44315F] dark:text-[#FFF0A8] font-mono text-[11px] shrink-0">
                        {h.prizePool}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {matchedTools.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-rounded font-semibold text-[#6A528C] dark:text-[#DCD2FF] uppercase tracking-wider">
                    Developer Tools
                  </div>
                  {matchedTools.slice(0, 3).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        onSelectResult('tools');
                        onClose();
                      }}
                      className="w-full p-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E]/70 hover:border-[#B8DFFF] border border-[#DCD2FF]/50 dark:border-[#DCD2FF]/15 cursor-pointer flex items-center justify-between text-[#44315F] dark:text-[#FCFAFF] transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <Wrench className="w-3.5 h-3.5 text-[#44315F] dark:text-[#B8DFFF]" />
                        <span className="font-semibold">{t.name}</span>
                      </div>
                      <span className="text-[#6A528C] dark:text-[#DCD2FF] text-[11px] font-mono">
                        {t.category}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
