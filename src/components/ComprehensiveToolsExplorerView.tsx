import { useEffect, useState } from 'react';
import { 
  Search, Wrench, ExternalLink, Code2, Copy, Check, Bookmark, BookmarkCheck,
  Sparkles, Layers, ShieldCheck, ArrowRight, X, ChevronRight, CheckCircle2,
  AlertCircle, DollarSign, Laptop, UserPlus, PlayCircle, HelpCircle, Scale, Zap
} from 'lucide-react';
import { COMPREHENSIVE_DEV_TOOLS } from '../data/comprehensiveDevTools';
import { DevTool, ToolCategory } from '../types';
import { useAuth } from '../context/AuthContext';
import { loadWorkspaceState, saveWorkspaceStatePatch } from '../services/userDataService';

interface ComprehensiveToolsExplorerViewProps {
  onOpenAiBuddyWithContext?: (context: string) => void;
}

export function ComprehensiveToolsExplorerView({ onOpenAiBuddyWithContext }: ComprehensiveToolsExplorerViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'All'>('All');
  const [activeGuideTool, setActiveGuideTool] = useState<DevTool | null>(null);
  
  // Side-by-Side Comparison State
  const [compareTools, setCompareTools] = useState<DevTool[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid || '';

  // Per-user Bookmarks in Firestore
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

  useEffect(() => {
    if (!uid) {
      setBookmarkedIds([]);
      return;
    }
    loadWorkspaceState(uid)
      .then((ws) => setBookmarkedIds(ws.bookmarkedTools || []))
      .catch(() => {});
  }, [uid]);

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id];
      if (uid) {
        void saveWorkspaceStatePatch(uid, { bookmarkedTools: next }).catch(() => {});
      }
      return next;
    });
  };

  const categories: (ToolCategory | 'All')[] = [
    'All',
    'AI-Powered Development Platforms',
    'Website Development',
    'App Development',
    'Backend & Database',
    'UI/UX Design',
    'Version Control & Collaboration',
    'Deployment & Hosting',
    'API & Testing Tools',
    'Game Development',
    'Data Science & Machine Learning'
  ];

  const filteredTools = COMPREHENSIVE_DEV_TOOLS.filter((t) => {
    const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory;
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  const toggleCompare = (tool: DevTool) => {
    if (compareTools.some((t) => t.id === tool.id)) {
      setCompareTools(compareTools.filter((t) => t.id !== tool.id));
    } else {
      if (compareTools.length >= 2) {
        setCompareTools([compareTools[1], tool]);
      } else {
        setCompareTools([...compareTools, tool]);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-cyan-500/10 border border-purple-500/30 text-xs font-semibold text-purple-600 dark:text-cyan-300">
            <Wrench className="w-3.5 h-3.5" />
            <span>Developer Tools & Platform Explorer</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            The Complete Modern Developer Ecosystem
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Where to build, what to use, why to use it, and how to use it. Explore step-by-step setup guides, AI coding agents, frameworks, databases, and deployment cloud hosts.
          </p>
        </div>

        {/* Compare Bar Action */}
        <div className="flex items-center gap-3 shrink-0">
          {compareTools.length > 0 && (
            <button
              onClick={() => setShowCompareModal(true)}
              className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 rounded-xl flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <Scale className="w-4 h-4" />
              <span>Compare Tools ({compareTools.length}/2)</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Navigation Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isSelected
                  ? 'bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Search Input Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search AI agents, databases, frameworks, free tiers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
          Showing {filteredTools.length} Platform Guides
        </div>
      </div>

      {/* Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTools.map((tool) => {
          const isSaved = bookmarkedIds.includes(tool.id);
          const isComparing = compareTools.some((t) => t.id === tool.id);

          return (
            <div
              key={tool.id}
              className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-3xl p-6 transition-all flex flex-col justify-between space-y-4 shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-purple-600 dark:text-cyan-400 font-bold uppercase tracking-wider">
                    {tool.category}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleCompare(tool)}
                      className={`p-1.5 rounded-lg text-xs font-mono transition-colors ${
                        isComparing
                          ? 'bg-purple-500/20 text-purple-600 dark:text-purple-300 border border-purple-500/30'
                          : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                      }`}
                      title="Compare tool side by side"
                    >
                      <Scale className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => toggleBookmark(tool.id)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        isSaved ? 'text-pink-500 bg-pink-500/10' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                      }`}
                    >
                      {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-300 flex items-center justify-center font-bold text-base border border-purple-500/20 shrink-0">
                    {tool.name[0]}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">{tool.name}</h3>
                    {tool.guide && (
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                        By {tool.guide.developedBy.split(' ')[0]}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                  {tool.description}
                </p>

                {/* Free Tier Callout */}
                <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs space-y-1">
                  <span className="text-slate-500 dark:text-slate-400 font-bold text-[10px] uppercase tracking-wide">Free Tier:</span>
                  <p className="text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed">{tool.freeTierDetails}</p>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {tool.tags.map((t, i) => (
                    <span
                      key={i}
                      className="text-[10px] bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-800 font-mono"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                <button
                  onClick={() => setActiveGuideTool(tool)}
                  className="px-3 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 hover:opacity-90 rounded-xl flex items-center gap-1 cursor-pointer shadow-sm"
                >
                  <span>Explore Guide</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <a
                  href={tool.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1"
                >
                  <span>Website</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Detailed Platform Guide Drawer / Modal */}
      {activeGuideTool && activeGuideTool.guide && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-4xl w-full p-6 sm:p-8 space-y-8 relative max-h-[92vh] overflow-y-auto shadow-2xl">
            <button
              onClick={() => setActiveGuideTool(null)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* 1. Header Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-500 via-purple-600 to-cyan-500 text-white flex items-center justify-center font-extrabold text-2xl shadow-lg">
                  {activeGuideTool.name[0]}
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-mono text-purple-600 dark:text-cyan-400 font-bold uppercase">
                    {activeGuideTool.category}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                    {activeGuideTool.name}
                  </h2>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Developed by <strong className="text-slate-800 dark:text-slate-200">{activeGuideTool.guide.developedBy}</strong>
                  </div>
                </div>
              </div>

              <a
                href={activeGuideTool.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 text-xs font-bold text-white bg-cyan-600 dark:bg-cyan-500 hover:opacity-90 rounded-xl flex items-center gap-1.5 shrink-0 shadow-md"
              >
                <span>Visit Official Website</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            {/* 2. Overview & Why Created */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                <h4 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 font-mono">What is this platform?</h4>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeGuideTool.guide.whatIsIt}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                <h4 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 font-mono">Why was it created?</h4>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeGuideTool.guide.whyCreated}
                </p>
              </div>
            </div>

            {/* 3. Problems Solved & What Beginners Can Build */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Problems It Solves</span>
                </h4>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  {activeGuideTool.guide.problemsSolved.map((p, idx) => (
                    <li key={idx} className="flex items-start gap-2 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-500" />
                  <span>What Beginners Can Build</span>
                </h4>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  {activeGuideTool.guide.whatBeginnersCanBuild.map((b, idx) => (
                    <li key={idx} className="flex items-start gap-2 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                      <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 4. Pricing Plans Breakdown */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-purple-500" />
                <span>Free and Paid Plans</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeGuideTool.guide.pricingPlans.map((plan, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
                      <span>{plan.planName}</span>
                      <span className="text-cyan-600 dark:text-cyan-400 font-mono">{plan.price}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{plan.details}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. Complete Step-by-Step Setup Tutorial */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1.5">
                <PlayCircle className="w-4 h-4 text-cyan-500" />
                <span>Step-by-Step Installation & Setup Tutorial</span>
              </h4>
              <ol className="space-y-2 text-xs text-slate-700 dark:text-slate-300 font-mono">
                {activeGuideTool.guide.setupTutorial.map((step, idx) => (
                  <li key={idx} className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 font-bold flex items-center justify-center shrink-0 text-[11px]">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* 6. How to Use & Code Examples */}
            {activeGuideTool.codeSnippet && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span className="font-bold">Practical Code Snippet / Commands</span>
                  <button
                    onClick={() => handleCopy(activeGuideTool.codeSnippet!)}
                    className="flex items-center gap-1 text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
                  >
                    {copiedSnippet ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedSnippet ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="p-4 bg-slate-950 text-cyan-300 font-mono text-xs rounded-2xl border border-slate-800 overflow-x-auto">
                  {activeGuideTool.codeSnippet}
                </pre>
              </div>
            )}

            {/* 7. Beginner-Friendly Project Tutorial */}
            <div className="bg-gradient-to-br from-purple-900/40 via-slate-900 to-indigo-950 border border-purple-500/30 p-6 rounded-3xl text-white space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded font-bold uppercase">
                  Beginner Project Hands-on
                </span>
                <h4 className="text-lg font-bold">{activeGuideTool.guide.beginnerProjectTutorial.title}</h4>
                <p className="text-xs text-slate-300">{activeGuideTool.guide.beginnerProjectTutorial.description}</p>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-300 uppercase font-mono">Tutorial Steps:</span>
                <ol className="list-decimal list-inside text-xs text-slate-300 space-y-1">
                  {activeGuideTool.guide.beginnerProjectTutorial.steps.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ol>
              </div>

              <div className="p-3 bg-purple-950/50 rounded-xl border border-purple-500/20 text-xs text-purple-200">
                <strong>Expected Outcome:</strong> {activeGuideTool.guide.beginnerProjectTutorial.outcome}
              </div>
            </div>

            {/* 8. Advantages and Limitations */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl space-y-2">
                <h4 className="font-bold text-emerald-600 dark:text-emerald-300 uppercase font-mono">Advantages (Pros)</h4>
                <ul className="space-y-1 text-slate-700 dark:text-slate-300 list-disc list-inside">
                  {activeGuideTool.guide.prosAndCons.pros.map((pro, idx) => (
                    <li key={idx}>{pro}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl space-y-2">
                <h4 className="font-bold text-amber-600 dark:text-amber-300 uppercase font-mono">Limitations (Cons)</h4>
                <ul className="space-y-1 text-slate-700 dark:text-slate-300 list-disc list-inside">
                  {activeGuideTool.guide.prosAndCons.cons.map((con, idx) => (
                    <li key={idx}>{con}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 9. Alternatives & Latest News */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <div>
                <span className="font-bold text-slate-700 dark:text-slate-300">Alternative Platforms: </span>
                <span>{activeGuideTool.guide.alternatives.join(', ')}</span>
              </div>
              <div className="font-mono text-purple-600 dark:text-cyan-400">
                News: {activeGuideTool.guide.latestUpdates}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comparison Modal */}
      {showCompareModal && compareTools.length === 2 && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-4xl w-full p-6 space-y-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowCompareModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Scale className="w-5 h-5 text-purple-500" />
              <span>Platform Comparison Matrix</span>
            </h3>

            <div className="grid grid-cols-2 gap-6 text-xs border-t border-slate-200 dark:border-slate-800 pt-4">
              {compareTools.map((t) => (
                <div key={t.id} className="space-y-4 bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white">{t.name}</h4>
                  <div className="text-[11px] font-mono text-cyan-600 dark:text-cyan-400">{t.category}</div>
                  
                  <div className="space-y-1">
                    <span className="font-bold text-slate-700 dark:text-slate-300">Free Tier:</span>
                    <p className="text-slate-600 dark:text-slate-400">{t.freeTierDetails}</p>
                  </div>

                  {t.guide && (
                    <div className="space-y-2">
                      <span className="font-bold text-slate-700 dark:text-slate-300">Key Features:</span>
                      <ul className="list-disc list-inside space-y-0.5 text-slate-600 dark:text-slate-400">
                        {t.guide.mainFeatures.slice(0, 3).map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
