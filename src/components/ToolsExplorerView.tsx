import { useEffect, useState } from 'react';
import { Search, Wrench, ExternalLink, Code2, Copy, Check, Bookmark, BookmarkCheck } from 'lucide-react';
import { DEV_TOOLS } from '../data/devTools';
import { DevTool } from '../types';
import { useAuth } from '../context/AuthContext';
import { loadWorkspaceState, saveWorkspaceStatePatch } from '../services/userDataService';

export function ToolsExplorerView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedTool, setSelectedTool] = useState<DevTool | null>(null);
  const [copied, setCopied] = useState(false);

  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid || '';
  const [bookmarkedTools, setBookmarkedTools] = useState<string[]>([]);

  useEffect(() => {
    if (!uid) {
      setBookmarkedTools([]);
      return;
    }
    loadWorkspaceState(uid)
      .then((ws) => setBookmarkedTools(ws.bookmarkedTools || []))
      .catch(() => {});
  }, [uid]);

  const toggleBookmark = (id: string) => {
    setBookmarkedTools((prev) => {
      const next = prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id];
      if (uid) {
        void saveWorkspaceStatePatch(uid, { bookmarkedTools: next }).catch(() => {});
      }
      return next;
    });
  };

  const categories = ['All', 'Hosting & Cloud', 'AI & ML', 'Frontend UI', 'Databases', 'APIs & Utilities', 'Design & Assets'];

  const filteredTools = DEV_TOOLS.filter((t) => {
    const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory;
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      <div className="border-b border-[#DCD2FF]/70 dark:border-[#DCD2FF]/20 pb-6 space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full y2k-3d-badge text-xs font-rounded font-bold text-[#44315F]">
          <Wrench className="w-3.5 h-3.5" />
          <span>Developer Tools Explorer</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] tracking-tight font-display">
          Curated Developer Ecosystem Directory
        </h1>
        <p className="text-sm text-[#6A528C] dark:text-[#DCD2FF]/85 max-w-2xl">
          Discover essential developer tools, APIs, free tiers, databases, and hosting platforms with instant setup snippets.
        </p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-rounded font-bold rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'y2k-holographic-btn text-[#44315F]'
                  : 'glass-panel text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6A528C] dark:text-[#DCD2FF]" />
          <input
            type="text"
            placeholder="Search tools, tags, APIs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl pl-9 pr-4 py-2 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTools.map((tool) => {
          const isSaved = bookmarkedTools.includes(tool.id);

          return (
            <div
              key={tool.id}
              className="glass-panel hover:border-[#B8DFFF] rounded-3xl p-6 transition-all flex flex-col justify-between space-y-4 shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold text-[#44315F] dark:text-[#FFF0A8] uppercase tracking-wide">
                    {tool.category}
                  </span>
                  <button
                    onClick={() => toggleBookmark(tool.id)}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      isSaved ? 'text-[#44315F] dark:text-[#FFF0A8] bg-[#FFF0A8]/45 dark:bg-[#FFF0A8]/20' : 'text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FFF0A8]'
                    }`}
                  >
                    {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  </button>
                </div>

                <h3 className="text-lg font-bold text-[#44315F] dark:text-[#FCFAFF] font-display">{tool.name}</h3>
                <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85 line-clamp-3 leading-relaxed">
                  {tool.description}
                </p>

                <div className="p-3 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl text-xs space-y-1">
                  <span className="text-[#44315F] dark:text-[#B8DFFF] font-semibold text-[11px]">Free Tier Offering:</span>
                  <p className="text-[#6A528C] dark:text-[#DCD2FF]/90 text-[11px] leading-relaxed">{tool.freeTierDetails}</p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {tool.tags.map((t, i) => (
                    <span
                      key={i}
                      className="text-[10px] bg-[#DCD2FF]/45 dark:bg-[#291B3E] text-[#44315F] dark:text-[#DCD2FF] px-2 py-0.5 rounded-lg border border-[#DCD2FF]/60 dark:border-[#DCD2FF]/20 font-mono"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/20 flex items-center justify-between text-xs">
                <button
                  onClick={() => setSelectedTool(tool)}
                  className="text-[#44315F] dark:text-[#FFF0A8] hover:underline flex items-center gap-1 cursor-pointer font-bold"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Setup Snippet & Guide</span>
                </button>

                <a
                  href={tool.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 text-xs font-bold text-[#44315F] y2k-chrome-surface hover:brightness-105 rounded-xl transition-colors flex items-center gap-1"
                >
                  <span>Website</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {selectedTool && (
        <div className="fixed inset-0 z-50 bg-[#291B3E]/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel-elevated rounded-3xl max-w-lg w-full p-6 space-y-5 relative shadow-2xl">
            <button
              onClick={() => setSelectedTool(null)}
              className="absolute top-4 right-4 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] cursor-pointer"
            >
              ✕
            </button>

            <div className="space-y-1">
              <span className="text-xs font-mono text-[#44315F] dark:text-[#FFF0A8] font-bold uppercase">{selectedTool.category}</span>
              <h3 className="text-xl font-bold text-[#44315F] dark:text-[#FCFAFF] font-display">{selectedTool.name}</h3>
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/90">{selectedTool.description}</p>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#44315F] dark:text-[#FCFAFF] uppercase">Quick Setup Instructions</span>
              <p className="text-xs text-[#44315F] dark:text-[#DCD2FF] leading-relaxed bg-[#FCFAFF] dark:bg-[#291B3E] p-3 rounded-xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25">
                {selectedTool.quickSetupGuide}
              </p>
            </div>

            {selectedTool.codeSnippet && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#6A528C] dark:text-[#DCD2FF]">
                  <span>Code Snippet</span>
                  <button
                    onClick={() => handleCopyCode(selectedTool.codeSnippet!)}
                    className="flex items-center gap-1 text-[#44315F] dark:text-[#FFF0A8] font-bold hover:underline cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3 text-[#44315F] dark:text-[#B8DFFF]" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Copied!' : 'Copy Code'}</span>
                  </button>
                </div>
                <pre className="p-3 bg-[#1E1330] text-[#FFF0A8] font-mono text-xs rounded-xl border border-[#DCD2FF]/25 overflow-x-auto">
                  {selectedTool.codeSnippet}
                </pre>
              </div>
            )}

            <div className="pt-3 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/20 flex justify-end">
              <a
                href={selectedTool.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl flex items-center gap-1"
              >
                <span>Visit Official Docs</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
