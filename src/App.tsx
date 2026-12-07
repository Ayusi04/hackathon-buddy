/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { AnnouncementBar } from './components/AnnouncementBar';
import { HeroSection } from './components/HeroSection';
import { AcademyView } from './components/AcademyView';
import { HackathonRadarView } from './components/HackathonRadarView';
import { WBInstitutionRadarView } from './components/WBInstitutionRadarView';
import { MonthlyEventCalendar } from './components/MonthlyEventCalendar';
import { TECH_EVENTS, HACKATHONS } from './data/hackathons';
import { WB_EVENTS } from './data/wbInstitutions';
import { ComprehensiveToolsExplorerView } from './components/ComprehensiveToolsExplorerView';
import { PlaygroundView } from './components/PlaygroundView';
import { ShowcaseView } from './components/ShowcaseView';
import { AIFeaturesHub } from './components/ai-features/AIFeaturesHub';
import { TeamFinderCommunityView } from './components/community/TeamFinderCommunityView';
import { HackathonPrepCenterView } from './components/prep/HackathonPrepCenterView';
import { AIBuddyDrawer } from './components/AIBuddyDrawer';
import { StudyPlanModal } from './components/StudyPlanModal';
import { SearchModal } from './components/SearchModal';
import { NotificationsModal, NotificationItem } from './components/NotificationsModal';
import { AuthPortalView } from './components/auth/AuthPortalView';
import { ProfileDashboardView } from './components/profile/ProfileDashboardView';
import { AdminDashboardView } from './components/admin/AdminDashboardView';
import { WelcomeView } from './components/WelcomeView';
import { CosmicBackdrop, CursorAura, GlowingOrb, PageTransition } from './components/ui/MotionPrimitives';
import { BuddyMascot } from './components/ui/BuddyMascot';
import { IdeaLabView } from './components/universe/IdeaLabView';
import { TechStackExplorerView } from './components/universe/TechStackExplorerView';
import { UiUxStudioView } from './components/universe/UiUxStudioView';
import { CodeCompanionView } from './components/universe/CodeCompanionView';
import { ApiPlaygroundView } from './components/universe/ApiPlaygroundView';
import { GitHubGuideView } from './components/universe/GitHubGuideView';
import { PitchBuilderView } from './components/universe/PitchBuilderView';
import { useAuth } from './context/AuthContext';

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

  // Modals & Drawers state
  const [aiBuddyOpen, setAiBuddyOpen] = useState<boolean>(false);
  const [aiBuddyContext, setAiBuddyContext] = useState<string | undefined>(undefined);
  const [aiBuddyContextSeq, setAiBuddyContextSeq] = useState<number>(0);
  const [studyPlanOpen, setStudyPlanOpen] = useState<boolean>(false);
  const [searchModalOpen, setSearchModalOpen] = useState<boolean>(false);
  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false);
  const [readNotifIds, setReadNotifIds] = useState<string[]>([]);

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
    setNotificationsOpen(false);

    if (firebaseUser?.uid) {
      try {
        const stored = localStorage.getItem(`hb_read_notifs_${firebaseUser.uid}`);
        setReadNotifIds(stored ? JSON.parse(stored) : []);
      } catch {
        setReadNotifIds([]);
      }
    } else {
      setReadNotifIds([]);
    }
  }, [firebaseUser?.uid]);

  // Sync local React state with any Firestore-loaded theme after login
  useEffect(() => {
    if (isAuthenticated && isVerified) {
      const domDark = document.documentElement.classList.contains('dark');
      setIsDark(domDark);
    }
  }, [isAuthenticated, isVerified, firebaseUser?.uid]);

  // Keyboard shortcut Cmd/Ctrl + K for global Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      if (isAuthenticated && isVerified) {
        void syncThemePreference(next ? 'dark' : 'light');
      }
      return next;
    });
  }, [isAuthenticated, isVerified, syncThemePreference]);

  const notifications = useMemo<NotificationItem[]>(() => {
    const featuredHackathon = HACKATHONS[0];
    const secondHackathon = HACKATHONS[1];
    const base: NotificationItem[] = [
      ...(featuredHackathon
        ? [
            {
              id: `hack-${featuredHackathon.id}`,
              title: featuredHackathon.title,
              message: `${featuredHackathon.mode} · ${featuredHackathon.prizePool}. Check checklist and submission deadlines on Hackathon Radar.`,
              time: 'Upcoming',
              type: 'hackathon' as const,
              read: false,
            },
          ]
        : []),
      ...(secondHackathon
        ? [
            {
              id: `hack-${secondHackathon.id}`,
              title: secondHackathon.title,
              message: `Hosted by ${secondHackathon.organizer}. Review eligibility and save it to your calendar.`,
              time: 'Radar',
              type: 'reminder' as const,
              read: false,
            },
          ]
        : []),
      {
        id: 'ai-suite-launch',
        title: 'AI Suite Workspace Ready',
        message:
          'Test your Hackathon Readiness Score, analyse GitHub profiles, or generate starter project docs inside AI Suite.',
        time: 'Workspace',
        type: 'ai',
        read: false,
      },
      {
        id: 'community-teaming',
        title: 'Team Finder & Project Board',
        message:
          'Browse sample teammate roles or post your own team invite for upcoming college hackathons.',
        time: 'Community',
        type: 'team',
        read: false,
      },
    ];
    return base.map((item) => ({
      ...item,
      read: readNotifIds.includes(item.id),
    }));
  }, [readNotifIds]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const persistReadIds = (ids: string[]) => {
    setReadNotifIds(ids);
    if (firebaseUser?.uid) {
      try {
        localStorage.setItem(`hb_read_notifs_${firebaseUser.uid}`, JSON.stringify(ids));
      } catch {
        // ignore storage quota errors
      }
    }
  };

  const handleMarkAllRead = () => {
    persistReadIds(notifications.map((n) => n.id));
  };

  const handleToggleRead = (id: string) => {
    if (readNotifIds.includes(id)) return;
    persistReadIds([...readNotifIds, id]);
  };

  const handleOpenPath = (pathId: string) => {
    setSelectedAcademyPathId(pathId);
    setActiveTab('academy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const navigateTab = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!authReady) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-[#FCFAFF] dark:bg-[#291B3E] text-[#44315F] dark:text-[#FCFAFF] flex items-center justify-center relative overflow-hidden">
          <CosmicBackdrop />
          <div className="relative z-10 flex flex-col items-center gap-4">
            <GlowingOrb size="md" active={true} />
            <p className="text-xs font-rounded tracking-widest uppercase text-[#44315F] dark:text-[#B8DFFF]">
              Entering Hackathon Buddy Wonderland...
            </p>
          </div>
        </div>
      </MotionConfig>
    );
  }

  if (showWelcome && (!isAuthenticated || !isVerified)) {
    return (
      <MotionConfig reducedMotion="user">
        <WelcomeView isAuthenticated={false} onExplore={handleExploreFromWelcome} />
      </MotionConfig>
    );
  }

  if (showWelcome && isAuthenticated && isVerified) {
    return (
      <MotionConfig reducedMotion="user">
        <WelcomeView isAuthenticated={true} onExplore={handleExploreFromWelcome} />
      </MotionConfig>
    );
  }

  if (!isAuthenticated || !isVerified) {
    return (
      <MotionConfig reducedMotion="user">
        <AuthPortalView isDark={isDark} onToggleTheme={handleToggleTheme} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        key={firebaseUser?.uid || 'authenticated'}
        className="min-h-screen relative bg-[#FCFAFF] dark:bg-[#291B3E] text-[#44315F] dark:text-[#FCFAFF] flex flex-row selection:bg-[#F6C5E8]/45 selection:text-[#44315F] dark:selection:bg-[#B8DFFF]/35 dark:selection:text-[#FCFAFF] transition-colors"
      >
        <CosmicBackdrop />
        <CursorAura />

        {/* Left Desktop Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={navigateTab}
          onOpenAiBuddy={() => {
            setAiBuddyContext(undefined);
            setAiBuddyOpen(true);
          }}
        />

        {/* Main Container */}
        <div className="relative z-10 flex-1 flex flex-col min-w-0 justify-between">
          <div>
            <Header
              activeTab={activeTab}
              setActiveTab={navigateTab}
              onOpenAiBuddy={() => {
                setAiBuddyContext(undefined);
                setAiBuddyOpen(true);
              }}
              onOpenStudyPlan={() => setStudyPlanOpen(true)}
              onOpenSearch={() => setSearchModalOpen(true)}
              onOpenNotifications={() => setNotificationsOpen(true)}
              onOpenWelcome={() => setShowWelcome(true)}
              unreadNotificationsCount={unreadCount}
              isDark={isDark}
              onToggleTheme={handleToggleTheme}
            />

            <AnnouncementBar onNavigateToHackathons={() => navigateTab('radar')} />

            {/* View Container with Motion Page Transitions */}
            <main className="pt-6">
              <AnimatePresence mode="wait">
                <PageTransition transitionKey={activeTab}>
                  {activeTab === 'dashboard' && (
                    <HeroSection
                      onStartLearning={() => navigateTab('academy')}
                      onExploreHackathons={() => navigateTab('radar')}
                      onOpenPath={handleOpenPath}
                      onOpenAiBuddy={() => setAiBuddyOpen(true)}
                      onOpenStudyPlan={() => setStudyPlanOpen(true)}
                      onNavigateTab={navigateTab}
                    />
                  )}

                  {activeTab === 'idea-lab' && (
                    <IdeaLabView
                      onOpenAiBuddyWithContext={handleOpenAiWithContext}
                      onNavigateTab={navigateTab}
                    />
                  )}

                  {activeTab === 'tech-explorer' && (
                    <TechStackExplorerView
                      onOpenAiBuddyWithContext={handleOpenAiWithContext}
                      onNavigateTab={navigateTab}
                    />
                  )}

                  {activeTab === 'uiux-studio' && (
                    <UiUxStudioView
                      onOpenAiBuddyWithContext={handleOpenAiWithContext}
                      onNavigateTab={navigateTab}
                    />
                  )}

                  {activeTab === 'code-companion' && (
                    <CodeCompanionView
                      onOpenAiBuddyWithContext={handleOpenAiWithContext}
                      onNavigateTab={navigateTab}
                    />
                  )}

                  {activeTab === 'api-playground' && (
                    <ApiPlaygroundView onOpenAiBuddyWithContext={handleOpenAiWithContext} />
                  )}

                  {activeTab === 'github-guide' && (
                    <GitHubGuideView onOpenAiBuddyWithContext={handleOpenAiWithContext} />
                  )}

                  {activeTab === 'pitch-builder' && (
                    <PitchBuilderView onOpenAiBuddyWithContext={handleOpenAiWithContext} />
                  )}

                  {activeTab === 'academy' && (
                    <AcademyView
                      initialPathId={selectedAcademyPathId}
                      onOpenAiBuddyWithContext={handleOpenAiWithContext}
                      onNavigateTab={navigateTab}
                    />
                  )}

                  {activeTab === 'playground' && (
                    <PlaygroundView onNavigateTab={navigateTab} />
                  )}

                  {activeTab === 'ai-features' && <AIFeaturesHub />}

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

                  {activeTab === 'community' && (
                    <TeamFinderCommunityView onOpenAiBuddyWithContext={handleOpenAiWithContext} />
                  )}

                  {activeTab === 'prep' && (
                    <HackathonPrepCenterView
                      onOpenAiBuddyWithContext={handleOpenAiWithContext}
                    />
                  )}

                  {activeTab === 'showcase' && <ShowcaseView />}

                  {activeTab === 'profile' && (
                    <ProfileDashboardView isDark={isDark} onToggleTheme={handleToggleTheme} />
                  )}

                  {activeTab === 'admin' && role === 'ADMIN' && <AdminDashboardView />}
                </PageTransition>
              </AnimatePresence>
            </main>
          </div>

          {/* Floating AI Companion Launcher */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.06, y: -2 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setAiBuddyOpen(true)}
            className="fixed bottom-6 right-6 z-40 pl-1.5 pr-4 py-1.5 y2k-chrome-surface text-[#44315F] font-rounded font-bold text-xs rounded-full shadow-2xl transition-all flex items-center gap-2.5 cursor-pointer glow-y2k"
            title="Open Buddy AI Mentor"
          >
            <BuddyMascot size="xs" mood={aiBuddyOpen ? 'thinking' : 'friendly'} interactive={false} />
            <span>Ask Buddy</span>
          </motion.button>

          {/* Modals & Drawers */}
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
              navigateTab(tab);
              if (pathId) setSelectedAcademyPathId(pathId);
            }}
          />

          <NotificationsModal
            isOpen={notificationsOpen}
            onClose={() => setNotificationsOpen(false)}
            notifications={notifications}
            onMarkAllRead={handleMarkAllRead}
            onToggleRead={handleToggleRead}
            onNavigateTab={navigateTab}
          />

          {/* Footer */}
          <footer className="border-t border-[#DCD2FF]/70 dark:border-[#DCD2FF]/20 bg-[#FCFAFF]/85 dark:bg-[#2D1E45]/85 backdrop-blur-xl py-8 px-4 sm:px-6 lg:px-8 mt-14 text-xs text-[#6A528C] dark:text-[#DCD2FF]/85">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/aistudio/image_e5aee975.png"
                  alt="Hackathon Buddy Logo"
                  className="w-7 h-7 rounded-lg object-cover border border-[#DDE0EB] bg-[#FCFAFF] shadow-sm"
                />
                <span className="font-bold text-[#44315F] dark:text-[#FCFAFF] tracking-tight font-display">
                  HACKATHON BUDDY
                </span>
                <span className="text-[#F6C5E8] dark:text-[#FFF0A8]">✦</span>
                <span>Your Mission to Build &amp; Launch</span>
              </div>

              <div className="flex flex-wrap items-center gap-5">
                <button type="button" onClick={() => navigateTab('academy')} className="hover:text-[#44315F] dark:hover:text-[#B8DFFF] cursor-pointer transition-colors">
                  Roadmap
                </button>
                <button type="button" onClick={() => navigateTab('playground')} className="hover:text-[#44315F] dark:hover:text-[#B8DFFF] cursor-pointer transition-colors">
                  Workspace
                </button>
                <button type="button" onClick={() => navigateTab('ai-features')} className="hover:text-[#44315F] dark:hover:text-[#B8DFFF] cursor-pointer transition-colors">
                  AI Suite
                </button>
                <button type="button" onClick={() => navigateTab('radar')} className="hover:text-[#44315F] dark:hover:text-[#B8DFFF] cursor-pointer transition-colors">
                  Hackathon Radar
                </button>
                <button type="button" onClick={() => navigateTab('community')} className="hover:text-[#44315F] dark:hover:text-[#B8DFFF] cursor-pointer transition-colors">
                  Team Finder
                </button>
                <button type="button" onClick={() => navigateTab('prep')} className="hover:text-[#44315F] dark:hover:text-[#B8DFFF] cursor-pointer transition-colors">
                  Prep Guide
                </button>
              </div>

              <div className="text-[#6A528C] dark:text-[#B8DFFF] font-rounded text-[11px]">
                Y2K 3D Wonderland Edition
              </div>
            </div>
          </footer>
        </div>
      </div>
    </MotionConfig>
  );
}
