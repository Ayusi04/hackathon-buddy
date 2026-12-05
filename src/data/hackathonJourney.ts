export interface HackathonStage {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  beginnerSummary: string;
  deliverable: string;
  xp: number;
  recommendedTab: 'academy' | 'playground' | 'ai-features' | 'prep' | 'tools';
  recommendedPathId?: string;
  aiPrompt: string;
}

export const HACKATHON_STAGES: HackathonStage[] = [
  {
    id: 'stage-1-problem',
    order: 1,
    title: 'Problem Understanding',
    shortTitle: 'Problem',
    subtitle: 'Analyze user pain points & judging rubrics',
    beginnerSummary:
      'Break down a real-world challenge into a focused 1-sentence problem statement and target user persona.',
    deliverable: 'Clear 1-sentence problem statement & target user',
    xp: 100,
    recommendedTab: 'prep',
    aiPrompt:
      'Help me break down a beginner-friendly hackathon problem statement and identify the top 3 user pain points.',
  },
  {
    id: 'stage-2-ideation',
    order: 2,
    title: 'Idea Generation',
    shortTitle: 'Ideation',
    subtitle: 'Scope a realistic 24-hour MVP concept',
    beginnerSummary:
      'Pick 1 core workflow that can be built and demoed live rather than 10 half-finished features.',
    deliverable: 'Scoped MVP feature list (Must-have vs Nice-to-have)',
    xp: 120,
    recommendedTab: 'ai-features',
    aiPrompt:
      'Brainstorm 3 feasible 24-hour hackathon MVP ideas for a beginner student team with clear tech stacks.',
  },
  {
    id: 'stage-3-design',
    order: 3,
    title: 'UI/UX Design',
    shortTitle: 'UI / UX',
    subtitle: 'Wireframe key screens & user flow',
    beginnerSummary:
      'Sketch your landing screen, primary interactive dashboard, and demo flow before writing complex code.',
    deliverable: '3-screen wireframe flow & layout hierarchy',
    xp: 120,
    recommendedTab: 'academy',
    recommendedPathId: 'ui-ux',
    aiPrompt:
      'Create a beginner-friendly 3-screen UI/UX wireframe plan and component list for a hackathon web app.',
  },
  {
    id: 'stage-4-frontend',
    order: 4,
    title: 'Frontend Engineering',
    shortTitle: 'Frontend',
    subtitle: 'Build responsive interactive UI components',
    beginnerSummary:
      'Turn your wireframes into clean HTML/CSS/React screens with working inputs, loading states, and dark/light contrast.',
    deliverable: 'Interactive responsive UI running in Project Workspace',
    xp: 150,
    recommendedTab: 'academy',
    recommendedPathId: 'web-dev',
    aiPrompt:
      'Walk me through structuring a clean React + Tailwind frontend component architecture for a hackathon demo.',
  },
  {
    id: 'stage-5-backend',
    order: 5,
    title: 'Backend & APIs',
    shortTitle: 'Backend',
    subtitle: 'Create server endpoints & validation logic',
    beginnerSummary:
      'Build REST routes (Node/Express or FastAPI) so your frontend talks to real server handlers securely.',
    deliverable: 'Working REST API route returning validated JSON',
    xp: 150,
    recommendedTab: 'playground',
    aiPrompt:
      'Explain how to design a simple Express or Python FastAPI backend endpoint for my hackathon MVP.',
  },
  {
    id: 'stage-6-database',
    order: 6,
    title: 'Database & Persistence',
    shortTitle: 'Database',
    subtitle: 'Store users & project records reliably',
    beginnerSummary:
      'Model collections/tables and security rules so user progress and demo data survive page refreshes.',
    deliverable: 'Persistent data schema with owner access rules',
    xp: 150,
    recommendedTab: 'tools',
    aiPrompt:
      'Help me design a simple Firestore or SQL database schema for a student hackathon project.',
  },
  {
    id: 'stage-7-ai-api',
    order: 7,
    title: 'AI & API Integration',
    shortTitle: 'AI / APIs',
    subtitle: 'Connect Gemini or live external APIs',
    beginnerSummary:
      'Add smart summarization, code assistance, or live external data through server-side API calls.',
    deliverable: 'End-to-end AI or external API feature working live',
    xp: 180,
    recommendedTab: 'academy',
    recommendedPathId: 'ai-ml',
    aiPrompt:
      'Show me a beginner-friendly pattern to call Gemini API safely from a backend route for my hackathon app.',
  },
  {
    id: 'stage-8-github',
    order: 8,
    title: 'GitHub & Documentation',
    shortTitle: 'GitHub',
    subtitle: 'Commit clean code & README pitch docs',
    beginnerSummary:
      'Push modular commits, remove secrets, and write a crystal-clear README with setup steps and screenshots.',
    deliverable: 'Clean GitHub repository with README & architecture',
    xp: 130,
    recommendedTab: 'ai-features',
    aiPrompt:
      'Give me a checklist for structuring a winning hackathon GitHub repository and README file.',
  },
  {
    id: 'stage-9-deploy',
    order: 9,
    title: 'Deployment & Pitch',
    shortTitle: 'Deploy',
    subtitle: 'Ship live URL & deliver a 2-minute demo',
    beginnerSummary:
      'Host your frontend/backend live, verify no console errors, and rehearse a crisp 2-minute problem-solution-demo pitch.',
    deliverable: 'Live deployed URL + 2-minute pitch script',
    xp: 200,
    recommendedTab: 'playground',
    aiPrompt:
      'Help me prepare a crisp 2-minute hackathon demo pitch script covering problem, solution, tech stack, and live impact.',
  },
];

export interface DailyChallenge {
  id: string;
  title: string;
  track: string;
  duration: string;
  prompt: string;
  hint: string;
  actionTab: 'playground' | 'academy' | 'ai-features';
}

export const DAILY_CHALLENGES: DailyChallenge[] = [
  {
    id: 'dc-1',
    title: 'Build a Responsive Hackathon Timer Card',
    track: 'Frontend · UI',
    duration: '15 min',
    prompt:
      'Open Project Workspace and create a clean countdown banner displaying hours, minutes, and a start/pause toggle.',
    hint: 'Use setInterval inside useEffect and clean up the interval on unmount.',
    actionTab: 'playground',
  },
  {
    id: 'dc-2',
    title: 'Craft Your 60-Second Problem & Solution Hook',
    track: 'Pitch · Ideation',
    duration: '10 min',
    prompt:
      'Write a 3-sentence pitch: who has the problem, why current options fail, and what your MVP changes immediately.',
    hint: 'Ask AI Buddy or test your pitch in AI Suite -> Project Evaluator.',
    actionTab: 'ai-features',
  },
  {
    id: 'dc-3',
    title: 'Practice Safe JSON Error Handling',
    track: 'Backend · APIs',
    duration: '15 min',
    prompt:
      'Write an async JavaScript function in Sandbox that wraps fetch() in try/catch and surfaces readable user messages.',
    hint: 'Check response.ok before calling response.json() and handle non-JSON payloads cleanly.',
    actionTab: 'playground',
  },
  {
    id: 'dc-4',
    title: 'Score Your Hackathon Readiness',
    track: 'Skills · Assessment',
    duration: '10 min',
    prompt:
      'Run the AI Readiness Assessment with your current skills to discover your strongest role and top 2 focus areas.',
    hint: 'Open AI Suite -> Readiness Score and review the prioritized prep steps.',
    actionTab: 'ai-features',
  },
  {
    id: 'dc-5',
    title: 'Complete 1 Interactive Coding Exercise',
    track: 'Learning · Core',
    duration: '12 min',
    prompt:
      'Pick any track inside Learning Roadmap and run at least 1 coding exercise until all test assertions pass.',
    hint: 'Switch to the Lessons & Exercises tab inside Academy.',
    actionTab: 'academy',
  },
];

export function getDailyChallengeForToday(): DailyChallenge {
  const now = new Date();
  const dayIndex = Math.floor(now.getTime() / 86400000);
  return DAILY_CHALLENGES[dayIndex % DAILY_CHALLENGES.length];
}

export function loadManualStageIds(uid?: string): string[] {
  if (!uid) return [];
  try {
    const raw = localStorage.getItem(`hb_journey_stages_${uid}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveManualStageIds(uid: string, stageIds: string[]): void {
  try {
    localStorage.setItem(`hb_journey_stages_${uid}`, JSON.stringify(stageIds));
  } catch {
    // ignore storage errors
  }
}

export function getAutoCompletedStageIds(metrics: {
  completedLessonsCount: number;
  watchedVideosCount: number;
  roadmapsCount: number;
  sandboxCount: number;
  projectIdeasCount: number;
  conversationsCount: number;
  savedEventsCount: number;
}): string[] {
  const auto: string[] = [];
  if (metrics.projectIdeasCount > 0 || metrics.savedEventsCount > 0) {
    auto.push('stage-1-problem');
  }
  if (metrics.projectIdeasCount > 0 || metrics.roadmapsCount > 0) {
    auto.push('stage-2-ideation');
  }
  if (metrics.completedLessonsCount >= 1) {
    auto.push('stage-4-frontend');
  }
  if (metrics.sandboxCount >= 1) {
    auto.push('stage-5-backend');
  }
  if (metrics.conversationsCount >= 1) {
    auto.push('stage-7-ai-api');
  }
  return auto;
}
