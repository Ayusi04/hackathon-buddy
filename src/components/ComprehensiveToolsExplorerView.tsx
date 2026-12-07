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
      <div className="glass-panel-elevated rounded-3xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full y2k-3d-badge text-xs font-rounded font-bold text-[#44315F]">
            <Wrench className="w-3.5 h-3.5" />
            <span>Developer Tools & Platform Explorer</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] tracking-tight font-display">
            The Complete Modern Developer Ecosystem
          </h1>
          <p className="text-sm text-[#6A528C] dark:text-[#DCD2FF]/85 max-w-2xl">
            Where to build, what to use, why to use it, and how to use it. Explore step-by-step setup guides, AI coding agents, frameworks, databases, and deployment cloud hosts.
          </p>
        </div>

        {/* Compare Bar Action */}
        <div className="flex items-center gap-3 shrink-0">
          {compareTools.length > 0 && (
            <button
              onClick={() => setShowCompareModal(true)}
              className="px-4 py-2 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl flex items-center gap-1.5 cursor-pointer"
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
              className={`px-3.5 py-2 text-xs font-rounded font-bold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isSelected
                  ? 'y2k-holographic-btn text-[#44315F]'
                  : 'glass-panel text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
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
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6A528C] dark:text-[#DCD2FF]" />
          <input
            type="text"
            placeholder="Search AI agents, databases, frameworks, free tiers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full glass-panel rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
          />
        </div>

        <div className="text-xs text-[#6A528C] dark:text-[#DCD2FF] font-mono font-bold">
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
              className="glass-panel hover:border-[#B8DFFF] rounded-3xl p-6 transition-all flex flex-col justify-between space-y-4 hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-[#44315F] dark:text-[#FFF0A8] font-bold uppercase tracking-wider">
                    {tool.category}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleCompare(tool)}
                      className={`p-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                        isComparing
                          ? 'bg-[#B8DFFF]/45 dark:bg-[#B8DFFF]/20 text-[#44315F] dark:text-[#B8DFFF] border border-[#B8DFFF]'
                          : 'text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
                      }`}
                      title="Compare tool side by side"
                    >
                      <Scale className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => toggleBookmark(tool.id)}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isSaved ? 'text-[#44315F] dark:text-[#F6C5E8] bg-[#F6C5E8]/45 dark:bg-[#F6C5E8]/20' : 'text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
                      }`}
                    >
                      {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#DCD2FF] via-[#B8DFFF] to-[#F6C5E8] text-[#44315F] flex items-center justify-center font-extrabold text-base border border-[#FCFAFF] shrink-0 shadow-sm">
                    {tool.name[0]}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#44315F] dark:text-[#FCFAFF] font-display leading-snug">{tool.name}</h3>
                    {tool.guide && (
                      <span className="text-[10px] text-[#6A528C] dark:text-[#DCD2FF]/80 font-mono">
                        By {tool.guide.developedBy.split(' ')[0]}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85 line-clamp-3 leading-relaxed">
                  {tool.description}
                </p>

                {/* Free Tier Callout */}
                <div className="p-3 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl text-xs space-y-1">
                  <span className="text-[#44315F] dark:text-[#B8DFFF] font-bold text-[10px] uppercase tracking-wide">Free Tier:</span>
                  <p className="text-[#6A528C] dark:text-[#DCD2FF]/90 text-[11px] leading-relaxed">{tool.freeTierDetails}</p>
                </div>

                {/* Tags */}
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
                  onClick={() => setActiveGuideTool(tool)}
                  className="px-3.5 py-1.5 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl flex items-center gap-1 cursor-pointer"
                >
                  <span>Explore Guide</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <a
                  href={tool.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#6A528C] dark:text-[#B8DFFF] font-semibold hover:text-[#44315F] dark:hover:text-[#FCFAFF] flex items-center gap-1"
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
        <div className="fixed inset-0 z-50 bg-[#291B3E]/75 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="glass-panel-elevated rounded-3xl max-w-4xl w-full p-6 sm:p-8 space-y-8 relative max-h-[92vh] overflow-y-auto shadow-2xl">
            <button
              onClick={() => setActiveGuideTool(null)}
              className="absolute top-6 right-6 p-2 rounded-xl y2k-chrome-surface text-[#44315F] hover:brightness-105 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* 1. Header Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DCD2FF]/60 dark:border-[#DCD2FF]/20 pb-6 pr-10">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl y2k-holographic-btn text-[#44315F] flex items-center justify-center font-extrabold text-2xl shadow-lg shrink-0">
                  {activeGuideTool.name[0]}
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-mono text-[#44315F] dark:text-[#FFF0A8] font-bold uppercase">
                    {activeGuideTool.category}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] font-display">
                    {activeGuideTool.name}
                  </h2>
                  <div className="text-xs text-[#6A528C] dark:text-[#DCD2FF]">
                    Developed by <strong className="text-[#44315F] dark:text-[#FCFAFF]">{activeGuideTool.guide.developedBy}</strong>
                  </div>
                </div>
              </div>

              <a
                href={activeGuideTool.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl flex items-center gap-1.5 shrink-0"
              >
                <span>Visit Official Website</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            {/* 2. Overview & Why Created */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#FCFAFF] dark:bg-[#291B3E] p-5 rounded-2xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25 space-y-2">
                <h4 className="text-xs font-bold uppercase text-[#6A528C] dark:text-[#B8DFFF] font-mono">What is this platform?</h4>
                <p className="text-xs sm:text-sm text-[#44315F] dark:text-[#FCFAFF]/90 leading-relaxed">
                  {activeGuideTool.guide.whatIsIt}
                </p>
              </div>

              <div className="bg-[#FCFAFF] dark:bg-[#291B3E] p-5 rounded-2xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25 space-y-2">
                <h4 className="text-xs font-bold uppercase text-[#6A528C] dark:text-[#F6C5E8] font-mono">Why was it created?</h4>
                <p className="text-xs sm:text-sm text-[#44315F] dark:text-[#FCFAFF]/90 leading-relaxed">
                  {activeGuideTool.guide.whyCreated}
                </p>
              </div>
            </div>

            {/* 3. Problems Solved & What Beginners Can Build */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase text-[#44315F] dark:text-[#B8DFFF] font-mono flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF]" />
                  <span>Problems It Solves</span>
                </h4>
                <ul className="space-y-2 text-xs text-[#44315F] dark:text-[#FCFAFF]/90">
                  {activeGuideTool.guide.problemsSolved.map((p, idx) => (
                    <li key={idx} className="flex items-start gap-2 bg-[#FCFAFF] dark:bg-[#291B3E] p-2.5 rounded-xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25">
                      <CheckCircle2 className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF] shrink-0 mt-0.5" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase text-[#44315F] dark:text-[#FFF0A8] font-mono flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-[#44315F] dark:text-[#FFF0A8]" />
                  <span>What Beginners Can Build</span>
                </h4>
                <ul className="space-y-2 text-xs text-[#44315F] dark:text-[#FCFAFF]/90">
                  {activeGuideTool.guide.whatBeginnersCanBuild.map((b, idx) => (
                    <li key={idx} className="flex items-start gap-2 bg-[#FCFAFF] dark:bg-[#291B3E] p-2.5 rounded-xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25">
                      <Sparkles className="w-4 h-4 text-[#44315F] dark:text-[#FFF0A8] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 4. Pricing Plans Breakdown */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase text-[#44315F] dark:text-[#DCD2FF] font-mono flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-[#44315F] dark:text-[#F6C5E8]" />
                <span>Free and Paid Plans</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeGuideTool.guide.pricingPlans.map((plan, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold text-[#44315F] dark:text-[#FCFAFF]">
                      <span>{plan.planName}</span>
                      <span className="text-[#44315F] dark:text-[#FFF0A8] font-mono">{plan.price}</span>
                    </div>
                    <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85">{plan.details}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. Complete Step-by-Step Setup Tutorial */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase text-[#6A528C] dark:text-[#B8DFFF] font-mono flex items-center gap-1.5">
                <PlayCircle className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF]" />
                <span>Step-by-Step Installation & Setup Tutorial</span>
              </h4>
              <ol className="space-y-2 text-xs text-[#44315F] dark:text-[#FCFAFF] font-mono">
                {activeGuideTool.guide.setupTutorial.map((step, idx) => (
                  <li key={idx} className="bg-[#FCFAFF] dark:bg-[#291B3E] p-3 rounded-xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25 flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-[#DCD2FF]/65 dark:bg-[#44315F] text-[#44315F] dark:text-[#FFF0A8] font-bold flex items-center justify-center shrink-0 text-[11px]">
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
                <div className="flex items-center justify-between text-xs font-mono text-[#6A528C] dark:text-[#DCD2FF]">
                  <span className="font-bold">Practical Code Snippet / Commands</span>
                  <button
                    onClick={() => handleCopy(activeGuideTool.codeSnippet!)}
                    className="flex items-center gap-1 text-[#44315F] dark:text-[#FFF0A8] font-bold hover:underline cursor-pointer"
                  >
                    {copiedSnippet ? <Check className="w-3.5 h-3.5 text-[#44315F] dark:text-[#B8DFFF]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedSnippet ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="p-4 bg-[#1E1330] text-[#FFF0A8] font-mono text-xs rounded-2xl border border-[#DCD2FF]/25 overflow-x-auto">
                  {activeGuideTool.codeSnippet}
                </pre>
              </div>
            )}

            {/* 7. Beginner-Friendly Project Tutorial */}
            <div className="bg-gradient-to-br from-[#44315F] via-[#291B3E] to-[#44315F] border border-[#DCD2FF]/35 p-6 rounded-3xl text-[#FCFAFF] space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-[#44315F] bg-[#FFF0A8] px-2.5 py-0.5 rounded-full font-bold uppercase">
                  Beginner Project Hands-on
                </span>
                <h4 className="text-lg font-bold font-display pt-1">{activeGuideTool.guide.beginnerProjectTutorial.title}</h4>
                <p className="text-xs text-[#DCD2FF]">{activeGuideTool.guide.beginnerProjectTutorial.description}</p>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold text-[#FFF0A8] uppercase font-mono">Tutorial Steps:</span>
                <ol className="list-decimal list-inside text-xs text-[#FCFAFF]/90 space-y-1">
                  {activeGuideTool.guide.beginnerProjectTutorial.steps.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ol>
              </div>

              <div className="p-3 bg-[#1E1330]/80 rounded-xl border border-[#B8DFFF]/30 text-xs text-[#B8DFFF]">
                <strong>Expected Outcome:</strong> {activeGuideTool.guide.beginnerProjectTutorial.outcome}
              </div>
            </div>

            {/* 8. Advantages and Limitations */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="p-4 bg-[#B8DFFF]/30 dark:bg-[#B8DFFF]/15 border border-[#B8DFFF] dark:border-[#B8DFFF]/30 rounded-2xl space-y-2">
                <h4 className="font-bold text-[#44315F] dark:text-[#B8DFFF] uppercase font-mono">Advantages (Pros)</h4>
                <ul className="space-y-1 text-[#44315F] dark:text-[#FCFAFF]/90 list-disc list-inside">
                  {activeGuideTool.guide.prosAndCons.pros.map((pro, idx) => (
                    <li key={idx}>{pro}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-[#FFF0A8]/35 dark:bg-[#FFF0A8]/15 border border-[#FFF0A8] dark:border-[#FFF0A8]/30 rounded-2xl space-y-2">
                <h4 className="font-bold text-[#44315F] dark:text-[#FFF0A8] uppercase font-mono">Limitations (Cons)</h4>
                <ul className="space-y-1 text-[#44315F] dark:text-[#FCFAFF]/90 list-disc list-inside">
                  {activeGuideTool.guide.prosAndCons.cons.map((con, idx) => (
                    <li key={idx}>{con}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 9. Alternatives & Latest News */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/20 text-xs text-[#6A528C] dark:text-[#DCD2FF]">
              <div>
                <span className="font-bold text-[#44315F] dark:text-[#FCFAFF]">Alternative Platforms: </span>
                <span>{activeGuideTool.guide.alternatives.join(', ')}</span>
              </div>
              <div className="font-mono font-bold text-[#44315F] dark:text-[#FFF0A8]">
                News: {activeGuideTool.guide.latestUpdates}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comparison Modal */}
      {showCompareModal && compareTools.length === 2 && (
        <div className="fixed inset-0 z-50 bg-[#291B3E]/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel-elevated rounded-3xl max-w-4xl w-full p-6 space-y-6 relative max-h-[90vh] overflow-y-auto shadow-2xl">
            <button
              onClick={() => setShowCompareModal(false)}
              className="absolute top-4 right-4 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-[#44315F] dark:text-[#FCFAFF] font-display flex items-center gap-2">
              <Scale className="w-5 h-5 text-[#44315F] dark:text-[#B8DFFF]" />
              <span>Platform Comparison Matrix</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/20 pt-4">
              {compareTools.map((t) => (
                <div key={t.id} className="space-y-4 bg-[#FCFAFF] dark:bg-[#291B3E] p-5 rounded-2xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25">
                  <h4 className="text-lg font-bold text-[#44315F] dark:text-[#FCFAFF] font-display">{t.name}</h4>
                  <div className="text-[11px] font-mono font-bold text-[#44315F] dark:text-[#FFF0A8]">{t.category}</div>
                  
                  <div className="space-y-1">
                    <span className="font-bold text-[#44315F] dark:text-[#FCFAFF]">Free Tier:</span>
                    <p className="text-[#6A528C] dark:text-[#DCD2FF]/85">{t.freeTierDetails}</p>
                  </div>

                  {t.guide && (
                    <div className="space-y-2">
                      <span className="font-bold text-[#44315F] dark:text-[#FCFAFF]">Key Features:</span>
                      <ul className="list-disc list-inside space-y-0.5 text-[#6A528C] dark:text-[#DCD2FF]/85">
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
