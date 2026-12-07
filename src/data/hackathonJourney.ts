export type UniverseTabId =
  | 'dashboard'
  | 'academy'
  | 'playground'
  | 'idea-lab'
  | 'tech-explorer'
  | 'uiux-studio'
  | 'code-companion'
  | 'api-playground'
  | 'github-guide'
  | 'pitch-builder'
  | 'ai-features'
  | 'radar'
  | 'calendar'
  | 'wb-radar'
  | 'tools'
  | 'community'
  | 'prep'
  | 'showcase'
  | 'profile'
  | 'admin';

export interface MissionTask {
  id: string;
  label: string;
}

export interface MissionResource {
  label: string;
  tab?: UniverseTabId;
  pathId?: string;
}

export interface HackathonStage {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  intro: string;
  beginnerExplanation: string;
  beginnerSummary: string;
  steps: string[];
  recommendedTools: string[];
  learningResources: MissionResource[];
  tasks: MissionTask[];
  deliverable: string;
  xp: number;
  recommendedTab: UniverseTabId;
  recommendedPathId?: string;
  aiPrompt: string;
}

export const HACKATHON_STAGES: HackathonStage[] = [
  {
    id: 'stage-1-problem',
    order: 1,
    title: 'Find Your Idea.',
    shortTitle: 'Find Idea',
    subtitle: 'Spot a real problem worth solving',
    intro:
      'Every great hackathon project begins with one clear, relatable problem — not a giant list of complicated features.',
    beginnerExplanation:
      'Instead of trying to build the next Facebook in 24 hours, pick one specific everyday frustration faced by students, commuters, or local communities and solve it with one memorable core workflow.',
    beginnerSummary:
      'Generate 3 beginner-friendly MVP concepts and pick one clear 1-sentence problem statement.',
    steps: [
      'Pick a domain you care about (Campus Life, Health, Sustainability, EdTech, or FinTech).',
      'Ask Idea Lab to brainstorm 3 focused 24-hour MVP ideas for beginners.',
      'Write a 1-sentence problem statement explaining who is struggling and why.',
      'Save your favorite concept to My Ideas so you can build on it later.',
    ],
    recommendedTools: ['Idea Lab', 'AI Buddy', 'Hackathon Radar'],
    learningResources: [
      { label: 'Generate concepts in Idea Lab', tab: 'idea-lab' },
      { label: 'Review hackathon themes & tracks', tab: 'radar' },
    ],
    tasks: [
      { id: 'm1-t1', label: 'Explore or generate 3 project concepts in Idea Lab' },
      { id: 'm1-t2', label: 'Save 1 focused hackathon idea to your workspace' },
    ],
    deliverable: 'Saved 1-sentence hackathon idea',
    xp: 100,
    recommendedTab: 'idea-lab',
    aiPrompt:
      'Help me brainstorm 3 realistic, beginner-friendly hackathon project ideas I can build in 24 hours.',
  },
  {
    id: 'stage-2-ideation',
    order: 2,
    title: 'Research the Problem.',
    shortTitle: 'Research',
    subtitle: 'Understand target users & real-world impact',
    intro:
      'Judges love teams who deeply understand who they are building for before jumping straight into code.',
    beginnerExplanation:
      'Problem research means narrowing down who your target audience is, why current solutions fall short for them, and what 2 must-have features will prove your solution works during a 2-minute live demo.',
    beginnerSummary:
      'Define your target audience, real-world impact, and exact 24-hour MVP scope.',
    steps: [
      'Identify the exact target audience (e.g., first-year hostel students or rural clinics).',
      'List 3 pain points your user currently runs into.',
      'Separate Must-Have Demo Features (max 2) from Nice-to-Have Extras.',
      'Use Idea Lab Refiner to validate feasibility and AI/ML opportunities.',
    ],
    recommendedTools: ['Idea Lab Refiner', 'Prep Guide', 'AI Buddy'],
    learningResources: [
      { label: 'Refine problem & impact in Idea Lab', tab: 'idea-lab' },
      { label: 'Read beginner judging rubric guide', tab: 'prep' },
    ],
    tasks: [
      { id: 'm2-t1', label: 'Write down your primary target user persona' },
      { id: 'm2-t2', label: 'Define 2 Must-Have MVP features for demo day' },
    ],
    deliverable: 'Target audience & scoped 2-feature MVP plan',
    xp: 120,
    recommendedTab: 'idea-lab',
    aiPrompt:
      'Help me identify the target audience, top 3 user pain points, and realistic 24-hour MVP scope for my hackathon idea.',
  },
  {
    id: 'stage-3-design',
    order: 3,
    title: 'Choose Your Tech Stack.',
    shortTitle: 'Tech Stack',
    subtitle: 'Pick frontend, backend, database & AI tools',
    intro:
      'A tech stack is simply the set of tools that work together to run your app — frontend screens, backend logic, database memory, and AI intelligence.',
    beginnerExplanation:
      'Choose familiar, fast tools rather than chasing complex enterprise setups. For beginners, React + Tailwind (Frontend), Node/Express or Python (Backend), Firebase/MongoDB (Database), and Gemini API cover 95% of winning projects.',
    beginnerSummary:
      'Understand how Frontend, Backend, Database, and AI layers connect and lock in your stack.',
    steps: [
      'Open Tech Stack Explorer to compare Frontend, Backend, Database, and AI options.',
      'Trace the Frontend <-> Backend <-> Database visual flow diagram.',
      'Select 1 frontend framework, 1 backend runtime, and 1 database you can set up quickly.',
      'Bookmark your chosen starter tools in Tools Explorer.',
    ],
    recommendedTools: ['Tech Stack Explorer', 'React', 'Node.js / Express', 'Firebase', 'Gemini API'],
    learningResources: [
      { label: 'Compare layers in Tech Stack Explorer', tab: 'tech-explorer' },
      { label: 'Inspect interactive developer tools', tab: 'tools' },
    ],
    tasks: [
      { id: 'm3-t1', label: 'Inspect the Frontend-Backend-Database flow diagram' },
      { id: 'm3-t2', label: 'Pick your 4-part hackathon stack (UI, API, DB, AI)' },
    ],
    deliverable: 'Confirmed 4-layer project tech stack',
    xp: 120,
    recommendedTab: 'tech-explorer',
    aiPrompt:
      'Recommend a clean, beginner-friendly tech stack (Frontend, Backend, Database, AI) for my hackathon MVP and explain why each fits.',
  },
  {
    id: 'stage-4-frontend',
    order: 4,
    title: 'Design Your UI/UX.',
    shortTitle: 'UI / UX',
    subtitle: 'Wireframe layouts, colors, typography & flows',
    intro:
      'First impressions matter on demo day. Clean typography, readable colors, and an intuitive user flow make beginners look like seasoned product teams.',
    beginnerExplanation:
      'Before coding every button, test a simple wireframe, choose a crisp dark/light color palette with readable contrast, and trace how a judge will click through your app in 30 seconds.',
    beginnerSummary:
      'Sketch wireframes, pick a harmonious color & font system, and verify mobile responsiveness.',
    steps: [
      'Explore wireframe skeletons and layout grids inside UI/UX Studio.',
      'Preview a harmonious color palette and typography pairing.',
      'Test your core screen across Desktop, Tablet, and Mobile views.',
      'Map out the 4-step User Journey from landing to core result.',
    ],
    recommendedTools: ['UI/UX Studio', 'Tailwind CSS', 'Figma'],
    learningResources: [
      { label: 'Experiment inside UI/UX Studio', tab: 'uiux-studio' },
      { label: 'Study UI/UX Design Learning Path', tab: 'academy', pathId: 'ui-ux' },
    ],
    tasks: [
      { id: 'm4-t1', label: 'Preview a responsive layout in UI/UX Studio' },
      { id: 'm4-t2', label: 'Plan the 3 primary screens of your user journey' },
    ],
    deliverable: '3-screen wireframe flow & design system',
    xp: 140,
    recommendedTab: 'uiux-studio',
    recommendedPathId: 'ui-ux',
    aiPrompt:
      'Design a beginner-friendly 3-screen UI/UX wireframe and color/typography hierarchy for a hackathon web app.',
  },
  {
    id: 'stage-5-backend',
    order: 5,
    title: 'Build the Frontend.',
    shortTitle: 'Frontend',
    subtitle: 'Turn designs into working interactive screens',
    intro:
      'Now bring your wireframes to life with real interactive HTML, CSS, JavaScript, and React components.',
    beginnerExplanation:
      'Start with clean structure and working interactive inputs — forms, cards, and instant feedback states — rather than worrying about every edge case upfront.',
    beginnerSummary:
      'Write working UI components in Code Sandbox and use Code Companion whenever you hit a snag.',
    steps: [
      'Open Project Workspace to launch an HTML/CSS/JS or React starter template.',
      'Build your main hero, input form, and live output card.',
      'Use Code Companion to generate clean beginner component snippets or explain syntax.',
      'Verify there are no broken layouts on mobile screen widths.',
    ],
    recommendedTools: ['Project Workspace', 'Code Companion', 'Web Dev Track'],
    learningResources: [
      { label: 'Code live in Project Workspace', tab: 'playground' },
      { label: 'Ask Code Companion for UI snippets', tab: 'code-companion' },
      { label: 'Practice Web Dev interactive exercises', tab: 'academy', pathId: 'web-dev' },
    ],
    tasks: [
      { id: 'm5-t1', label: 'Run or edit a frontend starter in Project Workspace' },
      { id: 'm5-t2', label: 'Generate or explain a UI component in Code Companion' },
    ],
    deliverable: 'Interactive working frontend prototype',
    xp: 160,
    recommendedTab: 'playground',
    recommendedPathId: 'web-dev',
    aiPrompt:
      'Show me how to build a clean interactive React or HTML/CSS/JS frontend prototype step-by-step for beginners.',
  },
  {
    id: 'stage-6-database',
    order: 6,
    title: 'Connect the Backend.',
    shortTitle: 'Backend',
    subtitle: 'Store data & run server-side logic safely',
    intro:
      'A real application remembers user actions and processes requests securely on a server or cloud database.',
    beginnerExplanation:
      'The backend receives requests from your frontend, checks inputs, saves or fetches records from a database like Firestore or MongoDB, and returns clean JSON back to your screen.',
    beginnerSummary:
      'Test Python/Node backend code in Sandbox and design clean database collections.',
    steps: [
      'Review how Express/Python routes connect to Firestore or MongoDB in Tech Stack Explorer.',
      'Test server logic in Project Workspace using Python or JavaScript execution.',
      'Define the main fields of your database records (e.g., title, ownerId, createdAt).',
      'Always keep API keys and admin secrets on the server, never in frontend code.',
    ],
    recommendedTools: ['Project Workspace', 'Code Companion', 'Node.js / Express', 'Firebase'],
    learningResources: [
      { label: 'Run Node/Python in Project Workspace', tab: 'playground' },
      { label: 'Debug backend errors in Code Companion', tab: 'code-companion' },
    ],
    tasks: [
      { id: 'm6-t1', label: 'Execute a Node/JS or Python script in Project Workspace' },
      { id: 'm6-t2', label: 'Draft your primary database document or table fields' },
    ],
    deliverable: 'Working server handler & data model',
    xp: 160,
    recommendedTab: 'code-companion',
    aiPrompt:
      'Explain how to connect a frontend form to a Node/Express backend and save data safely in Firebase Firestore or MongoDB.',
  },
  {
    id: 'stage-7-ai-api',
    order: 7,
    title: 'Integrate APIs.',
    shortTitle: 'APIs & AI',
    subtitle: 'Master GET/POST requests, JSON & Gemini AI',
    intro:
      'APIs let your app talk to external data sources and AI models like Gemini without building everything from scratch.',
    beginnerExplanation:
      'Think of an API like a waiter in a restaurant: your frontend sends a GET or POST request, the server prepares the result, and sends back structured JSON data.',
    beginnerSummary:
      'Send live GET/POST/PUT/DELETE requests in API Playground and inspect real JSON payloads.',
    steps: [
      'Open API Playground to walk through the Request -> Server -> JSON Response cycle.',
      'Send a live GET and POST request against the interactive demo endpoint.',
      'Copy the generated JavaScript fetch() pattern into your project.',
      'Connect at least one smart Gemini AI or REST API action cleanly with loading states.',
    ],
    recommendedTools: ['API Playground', 'Gemini API', 'REST JSON'],
    learningResources: [
      { label: 'Test live requests in API Playground', tab: 'api-playground' },
      { label: 'Explore AI & ML Learning Path', tab: 'academy', pathId: 'ai-ml' },
    ],
    tasks: [
      { id: 'm7-t1', label: 'Run a live GET and POST request in API Playground' },
      { id: 'm7-t2', label: 'Inspect a JSON response and status code (200 / 201)' },
    ],
    deliverable: 'End-to-end live API / AI integration',
    xp: 180,
    recommendedTab: 'api-playground',
    recommendedPathId: 'ai-ml',
    aiPrompt:
      'Walk me through calling an external REST or Gemini API endpoint from my app with proper error handling and JSON parsing.',
  },
  {
    id: 'stage-8-github',
    order: 8,
    title: 'Deploy Your Project.',
    shortTitle: 'GitHub & Ship',
    subtitle: 'Push clean commits, README & go live',
    intro:
      'Judges and teammates inspect your GitHub repo and live URL — shipping cleanly turns code into a real product.',
    beginnerExplanation:
      'Git tracks every snapshot (commit) of your code, branches keep team edits safe, and platforms like Vercel or Render turn your repo into a shareable live link in minutes.',
    beginnerSummary:
      'Practice commits & branches in GitHub Guide, generate a crisp README, and deploy live.',
    steps: [
      'Follow the 7-step visual workflow in GitHub Guide (Repo -> Commit -> Push -> PR).',
      'Double-check that .env secrets are in .gitignore before pushing.',
      'Generate a clear README.md with setup instructions and architecture notes.',
      'Deploy your frontend/backend and verify the live URL works with zero console errors.',
    ],
    recommendedTools: ['GitHub Guide', 'Vercel', 'Doc Generator'],
    learningResources: [
      { label: 'Walk through branches & PRs in GitHub Guide', tab: 'github-guide' },
      { label: 'Audit repo readiness in AI Suite', tab: 'ai-features' },
    ],
    tasks: [
      { id: 'm8-t1', label: 'Simulate init, commit, branch & PR in GitHub Guide' },
      { id: 'm8-t2', label: 'Generate or draft your project README.md' },
    ],
    deliverable: 'Clean GitHub repo + deployed live URL',
    xp: 180,
    recommendedTab: 'github-guide',
    aiPrompt:
      'Give me a beginner-friendly checklist for pushing clean commits to GitHub, writing a winning README, and deploying my app.',
  },
  {
    id: 'stage-9-deploy',
    order: 9,
    title: 'Prepare Your Pitch.',
    shortTitle: 'Pitch Demo',
    subtitle: 'Craft your 8-slide story & ace Q&A',
    intro:
      'A brilliant build still needs a clear, confident story. Winning pitches connect human impact to a memorable live demo.',
    beginnerExplanation:
      'Structure your presentation into 8 crisp beats: Problem, Solution, Innovation, Tech Stack, Architecture, Feasibility, Impact, and Future Scope — then polish it with AI feedback.',
    beginnerSummary:
      'Complete the 8-section Pitch Builder, preview your slides, and score judge readiness.',
    steps: [
      'Open Pitch Builder and fill in the 8 structured pitch sections.',
      'Click AI Pitch Polish to sharpen your 2-minute speaker script.',
      'Preview your presentation deck flow and rehearse a smooth live demo transition.',
      'Run Judge Evaluator to uncover potential Q&A questions before stepping on stage.',
    ],
    recommendedTools: ['Pitch Builder', 'AI Project Evaluator', 'AI Buddy'],
    learningResources: [
      { label: 'Build your deck in Pitch Builder', tab: 'pitch-builder' },
      { label: 'Rehearse Mock Arena Q&A in AI Suite', tab: 'ai-features' },
    ],
    tasks: [
      { id: 'm9-t1', label: 'Complete key sections inside Pitch Builder' },
      { id: 'm9-t2', label: 'Run AI Pitch Polish or preview presentation slides' },
    ],
    deliverable: '8-section pitch deck & 2-minute demo script',
    xp: 200,
    recommendedTab: 'pitch-builder',
    aiPrompt:
      'Help me turn my hackathon project into a crisp 2-minute demo pitch with an unforgettable opening hook and judge Q&A answers.',
  },
];

export interface DailyChallenge {
  id: string;
  title: string;
  track: string;
  duration: string;
  prompt: string;
  hint: string;
  actionTab: UniverseTabId;
}

export const DAILY_CHALLENGES: DailyChallenge[] = [
  {
    id: 'dc-1',
    title: 'Build a Responsive Hackathon Timer Card',
    track: 'Frontend · UI',
    duration: '15 min',
    prompt:
      'Open My Projects and create a clean countdown banner displaying hours, minutes, and a start/pause toggle.',
    hint: 'Use setInterval inside useEffect and clean up the interval on unmount.',
    actionTab: 'playground',
  },
  {
    id: 'dc-2',
    title: 'Craft Your 60-Second Problem & Solution Hook',
    track: 'Pitch · Ideation',
    duration: '10 min',
    prompt:
      'Open Pitch Builder and draft your first 2 sections: who has the problem, why current tools fail, and what your MVP changes.',
    hint: 'Use the AI Pitch Polish button to sharpen clarity for judges.',
    actionTab: 'pitch-builder',
  },
  {
    id: 'dc-3',
    title: 'Test a Live POST Request & JSON Payload',
    track: 'Backend · APIs',
    duration: '12 min',
    prompt:
      'Open API Playground, send a POST request to /api/sandbox/api-demo, and inspect the 201 JSON response.',
    hint: 'Include a "title" field inside your JSON request body.',
    actionTab: 'api-playground',
  },
  {
    id: 'dc-4',
    title: 'Generate & Refine 3 Beginner MVP Ideas',
    track: 'Ideation · AI',
    duration: '10 min',
    prompt:
      'Open Idea Lab, pick a domain like EdTech or Sustainability, and generate 3 tailored hackathon concepts.',
    hint: 'Save your favorite concept so it shows up on your Mission Control Dashboard.',
    actionTab: 'idea-lab',
  },
  {
    id: 'dc-5',
    title: 'Practice Branches & Pull Requests Visually',
    track: 'GitHub · Workflow',
    duration: '12 min',
    prompt:
      'Open GitHub Guide and run through init, commit, branch creation, and merge simulation in the visual commit graph.',
    hint: 'Switch branches before committing so you see parallel feature work clearly.',
    actionTab: 'github-guide',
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

export function loadCompletedMissionTasks(uid?: string): string[] {
  if (!uid) return [];
  try {
    const raw = localStorage.getItem(`hb_mission_tasks_${uid}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCompletedMissionTasks(uid: string, taskIds: string[]): void {
  try {
    localStorage.setItem(`hb_mission_tasks_${uid}`, JSON.stringify(taskIds));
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
    auto.push('stage-5-backend');
  }
  if (metrics.sandboxCount >= 1) {
    auto.push('stage-6-database');
  }
  if (metrics.conversationsCount >= 1) {
    auto.push('stage-7-ai-api');
  }
  return auto;
}
