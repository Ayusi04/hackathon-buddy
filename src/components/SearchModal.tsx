import { useState, useEffect } from 'react';
import { Search, X, BookOpen, Trophy, Wrench, Code2, ArrowRight } from 'lucide-react';
import { LEARNING_PATHS } from '../data/learningPaths';
import { HACKATHONS } from '../data/hackathons';
import { DEV_TOOLS } from '../data/devTools';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectResult: (tab: string, itemPathId?: string) => void;
}

export function SearchModal({ isOpen, onClose, onSelectResult }: SearchModalProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const matchedPaths = LEARNING_PATHS.filter(p =>
    p.title.toLowerCase().includes(query.toLowerCase()) ||
    p.shortDesc.toLowerCase().includes(query.toLowerCase())
  );

  const matchedHackathons = HACKATHONS.filter(h =>
    h.title.toLowerCase().includes(query.toLowerCase()) ||
    h.tags.some(t => t.toLowerCase().includes(query.toLowerCase()))
  );

  const matchedTools = DEV_TOOLS.filter(t =>
    t.name.toLowerCase().includes(query.toLowerCase()) ||
    t.description.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-20 p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl relative space-y-4 p-4">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2 flex-1">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              autoFocus
              placeholder="Search learning paths, hackathons, tools..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 focus:outline-none placeholder:text-slate-400"
            />
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs px-2 py-1 rounded bg-slate-100 dark:bg-slate-800"
          >
            ESC
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto space-y-4 text-xs">
          {/* Learning Paths */}
          {matchedPaths.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-mono font-semibold text-slate-400 uppercase">Learning Paths</div>
              <div className="space-y-1">
                {matchedPaths.slice(0, 3).map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      onSelectResult('academy', p.id);
                      onClose();
                    }}
                    className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer flex items-center justify-between text-slate-900 dark:text-white"
                  >
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-3.5 h-3.5 text-cyan-500" />
                      <span className="font-bold">{p.title}</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hackathons */}
          {matchedHackathons.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-mono font-semibold text-slate-400 uppercase">Hackathons</div>
              <div className="space-y-1">
                {matchedHackathons.slice(0, 3).map((h) => (
                  <div
                    key={h.id}
                    onClick={() => {
                      onSelectResult('radar');
                      onClose();
                    }}
                    className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer flex items-center justify-between text-slate-900 dark:text-white"
                  >
                    <div className="flex items-center gap-2">
                      <Trophy className="w-3.5 h-3.5 text-amber-500" />
                      <span className="font-bold">{h.title}</span>
                    </div>
                    <span className="text-emerald-600 dark:text-emerald-400 font-mono text-[11px]">{h.prizePool}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tools */}
          {matchedTools.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-mono font-semibold text-slate-400 uppercase">Developer Tools</div>
              <div className="space-y-1">
                {matchedTools.slice(0, 3).map((t) => (
                  <div
                    key={t.id}
                    onClick={() => {
                      onSelectResult('tools');
                      onClose();
                    }}
                    className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer flex items-center justify-between text-slate-900 dark:text-white"
                  >
                    <div className="flex items-center gap-2">
                      <Wrench className="w-3.5 h-3.5 text-purple-500" />
                      <span className="font-bold">{t.name}</span>
                    </div>
                    <span className="text-slate-500 text-[11px] font-mono">{t.category}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
