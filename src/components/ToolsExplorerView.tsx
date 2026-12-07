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
      <div className="border-b border-[#E2D9EC] dark:border-[#B9A1E8]/20 pb-6 space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B9A1E8]/15 border border-[#B9A1E8]/35 text-xs text-[#6D4DA8] dark:text-[#D5FF72]">
          <Wrench className="w-3.5 h-3.5" />
          <span>Developer Tools Explorer</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#211A29] dark:text-[#F8F5F0] tracking-tight">
          Curated Developer Ecosystem Directory
        </h1>
        <p className="text-sm text-[#6E5C8A] dark:text-[#B9A1E8] max-w-2xl">
          Discover essential developer tools, APIs, free tiers, databases, and hosting platforms with instant setup snippets.
        </p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#D5FF72] text-[#211A29] border border-[#B9A1E8]/50 font-bold'
                  : 'bg-white dark:bg-[#30253A] border border-[#E2D9EC] dark:border-[#B9A1E8]/20 text-[#6E5C8A] dark:text-[#B9A1E8] hover:text-[#211A29] dark:hover:text-[#F8F5F0]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#8E7AAE]" />
          <input
            type="text"
            placeholder="Search tools, tags, APIs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-[#30253A] border border-[#E2D9EC] dark:border-[#B9A1E8]/20 rounded-xl pl-9 pr-4 py-2 text-xs text-[#211A29] dark:text-[#F8F5F0] focus:outline-none focus:border-[#B9A1E8]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTools.map((tool) => {
          const isSaved = bookmarkedTools.includes(tool.id);

          return (
            <div
              key={tool.id}
              className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl p-6 transition-all flex flex-col justify-between space-y-4 shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-[#6D4DA8] dark:text-[#D5FF72] uppercase tracking-wide">
                    {tool.category}
                  </span>
                  <button
                    onClick={() => toggleBookmark(tool.id)}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      isSaved ? 'text-[#6D4DA8] dark:text-[#D5FF72] bg-[#B9A1E8]/15' : 'text-[#8E7AAE] hover:text-[#6D4DA8] dark:hover:text-[#D5FF72]'
                    }`}
                  >
                    {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  </button>
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{tool.name}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                  {tool.description}
                </p>

                <div className="p-3 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-lg text-xs space-y-1">
                  <span className="text-slate-500 dark:text-slate-400 font-semibold text-[11px]">Free Tier Offering:</span>
                  <p className="text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed">{tool.freeTierDetails}</p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {tool.tags.map((t, i) => (
                    <span
                      key={i}
                      className="text-[10px] bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800 font-mono"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                <button
                  onClick={() => setSelectedTool(tool)}
                  className="text-[#6D4DA8] dark:text-[#D5FF72] hover:underline flex items-center gap-1 cursor-pointer font-medium"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Setup Snippet & Guide</span>
                </button>

                <a
                  href={tool.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors flex items-center gap-1"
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
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-5 relative">
            <button
              onClick={() => setSelectedTool(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              ✕
            </button>

            <div className="space-y-1">
              <span className="text-xs font-mono text-[#6D4DA8] dark:text-[#D5FF72] uppercase">{selectedTool.category}</span>
              <h3 className="text-xl font-bold text-[#211A29] dark:text-[#F8F5F0]">{selectedTool.name}</h3>
              <p className="text-xs text-[#6E5C8A] dark:text-[#B9A1E8]">{selectedTool.description}</p>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#211A29] dark:text-[#F8F5F0] uppercase">Quick Setup Instructions</span>
              <p className="text-xs text-[#6E5C8A] dark:text-[#B9A1E8] leading-relaxed bg-[#F8F5F0] dark:bg-[#211A29] p-3 rounded-lg border border-[#E2D9EC] dark:border-[#B9A1E8]/20">
                {selectedTool.quickSetupGuide}
              </p>
            </div>

            {selectedTool.codeSnippet && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#6E5C8A] dark:text-[#B9A1E8]">
                  <span>Code Snippet</span>
                  <button
                    onClick={() => handleCopyCode(selectedTool.codeSnippet!)}
                    className="flex items-center gap-1 text-[#6D4DA8] dark:text-[#D5FF72] hover:underline cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Copied!' : 'Copy Code'}</span>
                  </button>
                </div>
                <pre className="p-3 bg-[#211A29] text-[#D5FF72] font-mono text-xs rounded-lg border border-[#B9A1E8]/25 overflow-x-auto">
                  {selectedTool.codeSnippet}
                </pre>
              </div>
            )}

            <div className="pt-3 border-t border-[#E2D9EC] dark:border-[#B9A1E8]/20 flex justify-end">
              <a
                href={selectedTool.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 text-xs font-bold text-[#211A29] bg-gradient-to-r from-[#D5FF72] to-[#B9A1E8] hover:opacity-90 rounded-lg flex items-center gap-1"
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
