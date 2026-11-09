/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { AnnouncementBar } from './components/AnnouncementBar';
import { HeroSection } from './components/HeroSection';
import { AcademyView } from './components/AcademyView';
import { HackathonRadarView } from './components/HackathonRadarView';
import { WBInstitutionRadarView } from './components/WBInstitutionRadarView';
import { ComprehensiveToolsExplorerView } from './components/ComprehensiveToolsExplorerView';
import { PlaygroundView } from './components/PlaygroundView';
import { ShowcaseView } from './components/ShowcaseView';
import { AIBuddyDrawer } from './components/AIBuddyDrawer';
import { StudyPlanModal } from './components/StudyPlanModal';
import { SearchModal } from './components/SearchModal';
import { Terminal } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedAcademyPathId, setSelectedAcademyPathId] = useState<string | undefined>(undefined);
  
  // Theme state persistent in localStorage
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('hb_theme');
      return saved ? saved === 'dark' : true; // Default dark theme as requested
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('hb_theme', isDark ? 'dark' : 'light');
    } catch (e) {
      console.error(e);
    }
  }, [isDark]);

  // Modals & Drawers state
  const [aiBuddyOpen, setAiBuddyOpen] = useState<boolean>(false);
  const [aiBuddyContext, setAiBuddyContext] = useState<string | undefined>(undefined);
  const [studyPlanOpen, setStudyPlanOpen] = useState<boolean>(false);
  const [searchModalOpen, setSearchModalOpen] = useState<boolean>(false);

  const handleOpenPath = (pathId: string) => {
    setSelectedAcademyPathId(pathId);
    setActiveTab('academy');
  };

  const handleOpenAiWithContext = (context: string) => {
    setAiBuddyContext(context);
    setAiBuddyOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-row selection:bg-pink-500/30 selection:text-pink-300 transition-colors">
      {/* Left Desktop Sidebar matching mockup layout */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAiBuddy={() => {
          setAiBuddyContext(undefined);
          setAiBuddyOpen(true);
        }}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 justify-between">
        <div>
          {/* Top Bar Header */}
          <Header
            activeTab={activeTab}
            setActiveTab={(tab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenAiBuddy={() => {
              setAiBuddyContext(undefined);
              setAiBuddyOpen(true);
            }}
            onOpenStudyPlan={() => setStudyPlanOpen(true)}
            onOpenSearch={() => setSearchModalOpen(true)}
            isDark={isDark}
            onToggleTheme={() => setIsDark(!isDark)}
          />

          {/* Scrolling Ticker */}
          <AnnouncementBar
            onNavigateToHackathons={() => {
              setActiveTab('radar');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          {/* View Container */}
          <main className="pt-6">
            {activeTab === 'dashboard' && (
              <HeroSection
                onStartLearning={() => setActiveTab('academy')}
                onExploreHackathons={() => setActiveTab('radar')}
                onOpenPath={handleOpenPath}
                onOpenAiBuddy={() => setAiBuddyOpen(true)}
                onOpenStudyPlan={() => setStudyPlanOpen(true)}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            )}

            {activeTab === 'academy' && (
              <AcademyView
                initialPathId={selectedAcademyPathId}
                onOpenAiBuddyWithContext={handleOpenAiWithContext}
              />
            )}

            {activeTab === 'radar' && (
              <HackathonRadarView onOpenAiBuddyWithContext={handleOpenAiWithContext} />
            )}

            {activeTab === 'wb-radar' && (
              <WBInstitutionRadarView onOpenAiBuddyWithContext={handleOpenAiWithContext} />
            )}

            {activeTab === 'tools' && (
              <ComprehensiveToolsExplorerView
                onOpenAiBuddyWithContext={handleOpenAiWithContext}
              />
            )}

            {activeTab === 'playground' && <PlaygroundView />}

            {activeTab === 'showcase' && <ShowcaseView />}
          </main>
        </div>

        {/* Floating AI Mentor Button */}
        <button
          onClick={() => setAiBuddyOpen(true)}
          className="fixed bottom-6 right-6 z-40 px-4 py-3 bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 text-white font-bold text-xs rounded-full shadow-2xl hover:scale-105 transition-all flex items-center gap-2 cursor-pointer glow-pink"
          title="Open AI Developer Mentor"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-pink-300 animate-pulse" />
          <span>Ask AI Buddy</span>
        </button>

        {/* Modals & Floating Drawers */}
        <AIBuddyDrawer
          isOpen={aiBuddyOpen}
          onClose={() => setAiBuddyOpen(false)}
          contextMessage={aiBuddyContext}
        />

        <StudyPlanModal
          isOpen={studyPlanOpen}
          onClose={() => setStudyPlanOpen(false)}
        />

        <SearchModal
          isOpen={searchModalOpen}
          onClose={() => setSearchModalOpen(false)}
          onSelectResult={(tab, pathId) => {
            setActiveTab(tab);
            if (pathId) setSelectedAcademyPathId(pathId);
          }}
        />

        {/* Footer */}
        <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-950 py-10 px-4 sm:px-6 lg:px-8 mt-16 text-xs text-slate-500 dark:text-slate-400">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded bg-gradient-to-tr from-pink-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
                <Terminal className="w-3.5 h-3.5" />
              </div>
              <span className="font-bold text-slate-900 dark:text-white tracking-tight">HACKATHON BUDDY</span>
              <span className="text-slate-400">·</span>
              <span>Learn. Build. Compete. Grow.</span>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <button onClick={() => setActiveTab('academy')} className="hover:text-slate-900 dark:hover:text-slate-200">Academy</button>
              <button onClick={() => setActiveTab('radar')} className="hover:text-slate-900 dark:hover:text-slate-200">Hackathon Radar</button>
              <button onClick={() => setActiveTab('tools')} className="hover:text-slate-900 dark:hover:text-slate-200">Developer Tools</button>
              <button onClick={() => setActiveTab('playground')} className="hover:text-slate-900 dark:hover:text-slate-200">Code Sandbox</button>
              <button onClick={() => setActiveTab('showcase')} className="hover:text-slate-900 dark:hover:text-slate-200">Showcase</button>
            </div>

            <div className="flex items-center gap-1 text-slate-400">
              <span>Project-Based Platform for Student Developers</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
