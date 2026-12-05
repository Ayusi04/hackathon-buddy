/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useState, useEffect, useCallback } from 'react';
import { AIBuddyDrawer } from './components/AIBuddyDrawer';
import { AnnouncementBar } from './components/AnnouncementBar';
import { AuthPortalView } from './components/auth/AuthPortalView';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { SearchModal } from './components/SearchModal';
import { Sidebar } from './components/Sidebar';
import { StudyPlanModal } from './components/StudyPlanModal';
import { WelcomeView } from './components/WelcomeView';
import { useAuth } from './context/AuthContext';
import { TECH_EVENTS } from './data/hackathons';
import { WB_EVENTS } from './data/wbInstitutions';
import { Terminal } from 'lucide-react';

const AcademyView = lazy(() => import('./components/AcademyView').then((module) => ({ default: module.AcademyView })));
const HackathonRadarView = lazy(() => import('./components/HackathonRadarView').then((module) => ({ default: module.HackathonRadarView })));
const WBInstitutionRadarView = lazy(() => import('./components/WBInstitutionRadarView').then((module) => ({ default: module.WBInstitutionRadarView })));
const MonthlyEventCalendar = lazy(() => import('./components/MonthlyEventCalendar').then((module) => ({ default: module.MonthlyEventCalendar })));
const ComprehensiveToolsExplorerView = lazy(() => import('./components/ComprehensiveToolsExplorerView').then((module) => ({ default: module.ComprehensiveToolsExplorerView })));
const PlaygroundView = lazy(() => import('./components/PlaygroundView').then((module) => ({ default: module.PlaygroundView })));
const ShowcaseView = lazy(() => import('./components/ShowcaseView').then((module) => ({ default: module.ShowcaseView })));
const ProfileDashboardView = lazy(() => import('./components/profile/ProfileDashboardView').then((module) => ({ default: module.ProfileDashboardView })));
const AdminDashboardView = lazy(() => import('./components/admin/AdminDashboardView').then((module) => ({ default: module.AdminDashboardView })));

export default function App() {
  const { firebaseUser, authReady, isAuthenticated, isVerified, role, syncThemePreference } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedAcademyPathId, setSelectedAcademyPathId] = useState<string | undefined>(undefined);
  const [pendingTabAfterAuth, setPendingTabAfterAuth] = useState<string | null>(null);
  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get('mode');
      return mode !== 'resetPassword' && mode !== 'verifyEmail';
    } catch {
      return true;
    }
  });

  // Theme state persistent in localStorage & synced to user private preferences when signed in
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('hb_theme');
      return saved ? saved === 'dark' : true;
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

  // Reset UI view state on user switch or logout so no stale account state leaks
  useEffect(() => {
    if (firebaseUser && pendingTabAfterAuth) {
      setActiveTab(pendingTabAfterAuth);
      setPendingTabAfterAuth(null);
    } else {
      setActiveTab('dashboard');
    }
    setSelectedAcademyPathId(undefined);
    setAiBuddyOpen(false);
    setStudyPlanOpen(false);
    setSearchModalOpen(false);
  }, [firebaseUser?.uid]);

  // Sync local React state with any Firestore-loaded theme after login
  useEffect(() => {
    if (isAuthenticated && isVerified) {
      const domDark = document.documentElement.classList.contains('dark');
      setIsDark(domDark);
    }
  }, [isAuthenticated, isVerified, firebaseUser?.uid]);

  const handleToggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      if (isAuthenticated && isVerified) {
        void syncThemePreference(next ? 'dark' : 'light');
      }
      return next;
    });
  }, [isAuthenticated, isVerified, syncThemePreference]);

  // Modals & Drawers state
  const [aiBuddyOpen, setAiBuddyOpen] = useState<boolean>(false);
  const [aiBuddyContext, setAiBuddyContext] = useState<string | undefined>(undefined);
  const [aiBuddyContextSeq, setAiBuddyContextSeq] = useState<number>(0);
  const [studyPlanOpen, setStudyPlanOpen] = useState<boolean>(false);
  const [searchModalOpen, setSearchModalOpen] = useState<boolean>(false);

  const handleOpenPath = (pathId: string) => {
    setSelectedAcademyPathId(pathId);
    setActiveTab('academy');
  };

  const handleOpenAiWithContext = (context: string) => {
    setAiBuddyContext(context);
    setAiBuddyContextSeq((s) => s + 1);
    setAiBuddyOpen(true);
  };

  const handleExploreFromWelcome = useCallback(
    (preferredTab?: string) => {
      if (preferredTab) {
        if (isAuthenticated && isVerified) {
          setActiveTab(preferredTab);
        } else {
          setPendingTabAfterAuth(preferredTab);
        }
      }
      setShowWelcome(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isAuthenticated, isVerified]
  );

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-500 via-purple-600 to-cyan-500 flex items-center justify-center text-white shadow-lg animate-pulse">
            <Terminal className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400">
            Restoring Hackathon Buddy session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated && showWelcome) {
    return <WelcomeView isAuthenticated={false} onExplore={handleExploreFromWelcome} />;
  }

  if (!isAuthenticated || !isVerified) {
    return <AuthPortalView isDark={isDark} onToggleTheme={handleToggleTheme} />;
  }

  return (
    <div
      key={firebaseUser?.uid || 'authenticated'}
      className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-row selection:bg-pink-500/30 selection:text-pink-300 transition-colors"
    >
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
            onToggleTheme={handleToggleTheme}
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
            <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-slate-500" role="status">Loading this section…</div>}>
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

            {activeTab === 'calendar' && (
              <MonthlyEventCalendar
                techEvents={TECH_EVENTS}
                wbEvents={WB_EVENTS}
                onOpenAiBuddyWithContext={handleOpenAiWithContext}
              />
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

            {activeTab === 'profile' && (
              <ProfileDashboardView isDark={isDark} onToggleTheme={handleToggleTheme} />
            )}

            {activeTab === 'admin' && role === 'ADMIN' && <AdminDashboardView />}
            </Suspense>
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
          contextSeq={aiBuddyContextSeq}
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
              <button onClick={() => setActiveTab('radar')} className="hover:text-slate-900 dark:hover:text-slate-200">Tech Radar</button>
              <button onClick={() => setActiveTab('calendar')} className="hover:text-slate-900 dark:hover:text-slate-200">Event Calendar</button>
              <button onClick={() => setActiveTab('tools')} className="hover:text-slate-900 dark:hover:text-slate-200">Developer Tools</button>
              <button onClick={() => setActiveTab('playground')} className="hover:text-slate-900 dark:hover:text-slate-200">Code Sandbox</button>
              <button onClick={() => setActiveTab('showcase')} className="hover:text-slate-900 dark:hover:text-slate-200">Showcase</button>
              <button onClick={() => setActiveTab('profile')} className="hover:text-slate-900 dark:hover:text-slate-200">Profile</button>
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
