import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Layers,
  Code2,
  Server,
  Database,
  Cpu,
  Wrench,
  Sparkles,
  ArrowRight,
  Monitor,
  Network,
} from 'lucide-react';

interface TechStackExplorerViewProps {
  onOpenAiBuddyWithContext: (context: string) => void;
  onNavigateTab: (tab: string) => void;
}

type StackCategory = 'All' | 'Frontend' | 'Backend' | 'Database' | 'AI / ML' | 'Tools';

interface TechItem {
  id: string;
  name: string;
  category: Exclude<StackCategory, 'All'>;
  tagline: string;
  whatItIs: string;
  whyUsed: string;
  whenToUse: string;
  howItConnects: string;
  exampleCode: string;
}

const TECH_ITEMS: TechItem[] = [
  // Frontend
  {
    id: 'react',
    name: 'React',
    category: 'Frontend',
    tagline: 'Component-driven UI library',
    whatItIs: 'A JavaScript library for building fast interactive screens out of reusable UI pieces called components.',
    whyUsed: 'Updates only the parts of the page that change when a user clicks or types.',
    whenToUse: 'Dashboards, interactive hackathon MVPs, multi-step builders, and web apps.',
    howItConnects: 'Runs in the browser, manages UI state, and calls Backend REST APIs via fetch().',
    exampleCode: `function IdeaCounter() {\n  const [votes, setVotes] = useState(0);\n  return <button onClick={() => setVotes(votes + 1)}>Votes: {votes}</button>;\n}`,
  },
  {
    id: 'html',
    name: 'HTML',
    category: 'Frontend',
    tagline: 'Page structure & semantic skeleton',
    whatItIs: 'HyperText Markup Language — defines headings, buttons, forms, and images on every web page.',
    whyUsed: 'Every browser reads HTML first to understand what content exists on screen.',
    whenToUse: 'Always — whether writing plain HTML or JSX inside React.',
    howItConnects: 'Styled visually by CSS and made interactive by JavaScript.',
    exampleCode: `<main>\n  <h1>Campus Study Match</h1>\n  <button type="button">Find Partner</button>\n</main>`,
  },
  {
    id: 'css',
    name: 'CSS / Tailwind',
    category: 'Frontend',
    tagline: 'Visual styling, grids & animations',
    whatItIs: 'Cascading Style Sheets control colors, spacing, typography, dark mode, and mobile responsiveness.',
    whyUsed: 'Turns bare bones HTML into a polished startup-grade interface rapidly.',
    whenToUse: 'Every web project — Tailwind utility classes speed up hackathon UI styling dramatically.',
    howItConnects: 'Attaches directly to HTML/React elements via class names.',
    exampleCode: `<div class="rounded-2xl p-6 bg-[#44315F] text-[#FCFAFF] border border-[#DCD2FF]/40">\n  Polished Card\n</div>`,
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Frontend',
    tagline: 'Interactive logic in browser & server',
    whatItIs: 'The programming language of the web that handles clicks, validation, timers, and API calls.',
    whyUsed: 'One language works for both Frontend UI (React) and Backend servers (Node.js).',
    whenToUse: 'Any time your page needs to respond to user actions or fetch live JSON.',
    howItConnects: 'Sends fetch() requests to your Backend and updates the screen with returned data.',
    exampleCode: `const res = await fetch('/api/sandbox/api-demo');\nconst payload = await res.json();\nconsole.log(payload.data);`,
  },
  // Backend
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'Backend',
    tagline: 'JavaScript server runtime',
    whatItIs: 'Runs JavaScript outside the browser on a server so you can handle files, databases, and secret API keys safely.',
    whyUsed: 'Lets beginners stay in one language (JS/TS) across Frontend and Backend.',
    whenToUse: 'APIs, real-time apps, AI proxy servers, and rapid 24-hour full-stack prototypes.',
    howItConnects: 'Hosts Express routes that talk to Databases and the Gemini AI API.',
    exampleCode: `import http from 'http';\n// Node executes server code securely with process.env keys`,
  },
  {
    id: 'express',
    name: 'Express',
    category: 'Backend',
    tagline: 'Lightweight Node.js API router',
    whatItIs: 'Minimal backend framework for defining clean URL routes like GET /api/ideas or POST /api/ai.',
    whyUsed: 'Takes less than 15 lines of code to spin up a working REST API endpoint.',
    whenToUse: 'Whenever your React frontend needs secure server routes or database validation.',
    howItConnects: 'Receives HTTP requests from Frontend, reads req.body, queries DB/AI, returns res.json().',
    exampleCode: `app.post('/api/hello', (req, res) => {\n  res.json({ greeting: \`Hey \${req.body.name || 'Builder'}!\` });\n});`,
  },
  {
    id: 'python',
    name: 'Python',
    category: 'Backend',
    tagline: 'Readable backend & AI scripting',
    whatItIs: 'Clean, English-like programming language famous for AI, data processing, and FastAPI/Flask backends.',
    whyUsed: 'Fast to read and backed by every major machine learning library.',
    whenToUse: 'Data science prototypes, FastAPI microservices, computer vision, or ML models.',
    howItConnects: 'Runs as an API server (FastAPI/Flask) returning JSON to your web frontend.',
    exampleCode: `def score_project(features: int) -> str:\n    return "Demo-ready MVP" if features >= 2 else "Keep scoping!"`,
  },
  // Database
  {
    id: 'firebase',
    name: 'Firebase',
    category: 'Database',
    tagline: 'Auth + real-time NoSQL Firestore',
    whatItIs: 'Cloud platform giving you Authentication, Firestore JSON database, and security rules in minutes.',
    whyUsed: 'Zero server setup — students can ship real login and persistent user data on day one.',
    whenToUse: 'Most hackathons! Ideal for user accounts, saved ideas, chat histories, and live sync.',
    howItConnects: 'Stores documents inside collections (e.g. users/{uid}/projectIdeas) guarded by rules.',
    exampleCode: `await setDoc(doc(db, 'users', uid, 'projectIdeas', id), {\n  title: 'EcoScan',\n  ownerId: uid\n});`,
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    category: 'Database',
    tagline: 'Flexible JSON document database',
    whatItIs: 'NoSQL database storing records as flexible JSON-like documents without rigid table migrations.',
    whyUsed: 'Easy to evolve schemas mid-hackathon when your idea pivots at 2 AM.',
    whenToUse: 'Node/Express or Python backends storing nested objects and user-generated feeds.',
    howItConnects: 'Your Express backend connects to MongoDB Atlas using a server-side connection URI.',
    exampleCode: `await db.collection('projects').insertOne({\n  title: 'StudyMatch',\n  stack: ['React', 'Express']\n});`,
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'Database',
    tagline: 'Structured relational SQL database',
    whatItIs: 'Powerful open-source SQL database organizing data into linked tables with strict columns and foreign keys.',
    whyUsed: 'Unmatched data integrity for transactions, analytics, and multi-table relationships.',
    whenToUse: 'FinTech, marketplace orders, leaderboards, or when strong relational queries matter.',
    howItConnects: 'Queried by Backend via parameterized SQL or ORMs like Drizzle/Prisma.',
    exampleCode: `SELECT id, title FROM projects\nWHERE status = 'demo-ready'\nORDER BY created_at DESC;`,
  },
  // AI / ML
  {
    id: 'gemini-api',
    name: 'Gemini API',
    category: 'AI / ML',
    tagline: 'Multimodal text, code & vision intelligence',
    whatItIs: 'Google’s generative AI SDK (@google/genai) accessed securely from your backend server.',
    whyUsed: 'Adds idea generation, summarization, structured JSON outputs, and code help with one call.',
    whenToUse: 'Any hackathon feature needing smart analysis, tutoring, classification, or conversational UX.',
    howItConnects: 'Frontend asks your Express /api/* route -> Backend adds GEMINI_API_KEY -> Gemini responds.',
    exampleCode: `const response = await ai.models.generateContent({\n  model: 'gemini-2.5-flash',\n  contents: 'Summarize this campus problem in 2 lines.'\n});`,
  },
  {
    id: 'machine-learning',
    name: 'Machine Learning',
    category: 'AI / ML',
    tagline: 'Predicting patterns from real datasets',
    whatItIs: 'Training models to recognize images, detect anomalies, or forecast numbers using historical examples.',
    whyUsed: 'Solves prediction or classification problems rules alone cannot code.',
    whenToUse: 'Medical screening helpers, waste image sorting, sentiment classification, or price estimation.',
    howItConnects: 'Trained in Python notebooks, then wrapped in an API endpoint your frontend calls.',
    exampleCode: `# Train a quick classifier in scikit-learn and serve predictions via JSON`,
  },
  {
    id: 'model-integration',
    name: 'Model Integration',
    category: 'AI / ML',
    tagline: 'Reliable JSON schemas, streaming & fallbacks',
    whatItIs: 'The engineering layer that turns raw AI model outputs into predictable UI cards and buttons.',
    whyUsed: 'Prevents messy wall-of-text bugs during live hackathon demos.',
    whenToUse: 'Whenever connecting an AI API to real UI dashboards, rubrics, or checklists.',
    howItConnects: 'Uses responseMimeType: "application/json", timeouts, and friendly error UI states.',
    exampleCode: `config: {\n  responseMimeType: 'application/json'\n}`,
  },
  // Tools
  {
    id: 'github',
    name: 'GitHub',
    category: 'Tools',
    tagline: 'Version control & team collaboration',
    whatItIs: 'Cloud home for your Git code history, branches, pull requests, and hackathon README showcase.',
    whyUsed: 'Lets 4 teammates edit different features without overwriting each other’s code.',
    whenToUse: 'From hour zero of every hackathon — judges routinely check your GitHub link.',
    howItConnects: 'Links directly to deployment platforms like Vercel for automatic live previews.',
    exampleCode: `git checkout -b feat/idea-lab\ngit commit -m "Add Idea Lab AI generator"\ngit push origin feat/idea-lab`,
  },
  {
    id: 'vscode',
    name: 'VS Code',
    category: 'Tools',
    tagline: 'Developer code editor & terminal',
    whatItIs: 'Free industry-standard editor with syntax highlighting, extensions, Git panel, and built-in terminal.',
    whyUsed: 'Speeds up coding with autocomplete, linting errors, and one-click formatting.',
    whenToUse: 'Whenever editing local projects outside the browser sandbox.',
    howItConnects: 'Edits the project files you commit to GitHub and run locally on port 3000.',
    exampleCode: `npm run dev   # Launches your Vite + Express workspace`,
  },
  {
    id: 'ai-studio',
    name: 'Google AI Studio',
    category: 'Tools',
    tagline: 'Prompt prototyping & Gemini experimentation',
    whatItIs: 'Interactive browser workspace for testing Gemini system instructions, JSON outputs, and model parameters.',
    whyUsed: 'Lets you perfect your AI prompt before writing backend integration code.',
    whenToUse: 'When tuning Idea Lab, Chatbot, or Evaluator prompts rapidly.',
    howItConnects: 'Exports working @google/genai TypeScript/Python snippets straight into your backend.',
    exampleCode: `// Prototype system prompt -> copy working @google/genai call to server.ts`,
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    category: 'Tools',
    tagline: 'Agentic coding & rapid prototyping workflow',
    whatItIs: 'Modern AI-assisted development workflow helping builders plan multi-file architecture and verify builds quickly.',
    whyUsed: 'Compresses repetitive boilerplate setup so beginners focus on user value.',
    whenToUse: 'Scaffolding clean components, debugging builds, and iterating fast on hackathon weekends.',
    howItConnects: 'Works alongside GitHub and VS Code to accelerate full-stack delivery.',
    exampleCode: `// Plan -> Scaffold Component -> Verify TypeScript & Live Preview`,
  },
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'Tools',
    tagline: 'One-click live web deployment',
    whatItIs: 'Cloud hosting platform that builds your GitHub repository and gives you a live HTTPS shareable URL.',
    whyUsed: 'Eliminates server setup headaches before hackathon submission deadlines.',
    whenToUse: 'Mission 08 — when you need a public link judges can click from their phones.',
    howItConnects: 'Watches your GitHub main branch and auto-redeploys on every push.',
    exampleCode: `# Connect GitHub Repo -> Add Env Vars -> Live at https://your-mvp.vercel.app`,
  },
];

const ARCHITECTURE_LAYERS = [
  {
    id: 'frontend',
    title: '1. Frontend UI',
    subtitle: 'React + HTML + Tailwind CSS',
    icon: Monitor,
    color: 'from-[#DCD2FF]/45 to-[#B8DFFF]/30 border-[#B8DFFF]',
    payload: 'User clicks "Save Idea" -> React validates form & sends HTTPS POST /api/ideas',
    role: 'Everything the user sees and clicks in their browser. Never holds secret API keys.',
  },
  {
    id: 'backend',
    title: '2. Backend Server',
    subtitle: 'Node.js + Express / Python',
    icon: Server,
    color: 'from-[#B8DFFF]/40 to-[#F6C5E8]/25 border-[#F6C5E8]',
    payload: 'Express checks Firebase auth token, sanitizes input, and routes request safely',
    role: 'Security gatekeeper and business logic layer running safely on the server.',
  },
  {
    id: 'database',
    title: '3. Database Memory',
    subtitle: 'Firebase / MongoDB / PostgreSQL',
    icon: Database,
    color: 'from-[#F6C5E8]/35 to-[#FFF0A8]/30 border-[#FFF0A8]',
    payload: 'Firestore writes { title, ownerId, createdAt } into users/{uid}/projectIdeas',
    role: 'Stores accounts, saved ideas, and project files so nothing disappears on refresh.',
  },
  {
    id: 'ai',
    title: '4. AI & External APIs',
    subtitle: 'Gemini API + REST Services',
    icon: Cpu,
    color: 'from-[#FFF0A8]/35 to-[#DCD2FF]/35 border-[#DCD2FF]',
    payload: 'Server calls Gemini with system prompt -> returns structured JSON ideas to UI',
    role: 'Supercharges your app with intelligence, live weather/maps, or payment integrations.',
  },
];

export function TechStackExplorerView({
  onOpenAiBuddyWithContext,
  onNavigateTab,
}: TechStackExplorerViewProps) {
  const [category, setCategory] = useState<StackCategory>('All');
  const [selectedTechId, setSelectedTechId] = useState<string>('react');
  const [activeLayerId, setActiveLayerId] = useState<string>('frontend');

  const filteredTech = TECH_ITEMS.filter((item) =>
    category === 'All' ? true : item.category === category
  );
  const selectedTech =
    TECH_ITEMS.find((t) => t.id === selectedTechId) || filteredTech[0] || TECH_ITEMS[0];
  const activeLayer =
    ARCHITECTURE_LAYERS.find((l) => l.id === activeLayerId) || ARCHITECTURE_LAYERS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* Header */}
      <div className="border-b border-[#DCD2FF] dark:border-[#DCD2FF]/20 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-rounded uppercase tracking-widest text-[#44315F] dark:text-[#FFF0A8]">
            <Layers className="w-3.5 h-3.5" />
            <span>Mission 03 · Tech Stack Explorer</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] tracking-tight">
            Understand Every Layer Before You Code
          </h1>
          <p className="text-sm text-[#6A528C] dark:text-[#DCD2FF]/85 max-w-2xl">
            Click any technology to learn what it is, why developers use it, when to pick it, and how Frontend, Backend, Database, and AI fit together.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('tools')}
          className="px-4 py-2.5 rounded-xl y2k-chrome-surface text-xs font-bold text-[#44315F] flex items-center gap-2 cursor-pointer shrink-0"
        >
          <Wrench className="w-3.5 h-3.5 text-[#44315F]" />
          <span>Full Tools Directory</span>
        </button>
      </div>

      {/* Interactive Full-Stack Flow Diagram */}
      <section className="glass-panel-elevated rounded-3xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Network className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF]" />
            <h2 className="text-base font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
              Visual Architecture: How Full-Stack Apps Communicate
            </h2>
          </div>
          <span className="text-[11px] font-rounded text-[#6A528C] dark:text-[#DCD2FF]/75">
            Click any layer to inspect live data flow
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {ARCHITECTURE_LAYERS.map((layer, idx) => {
            const Icon = layer.icon;
            const isSelected = layer.id === activeLayer.id;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setActiveLayerId(layer.id)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer relative ${
                  isSelected
                    ? `bg-gradient-to-br ${layer.color} ring-1 ring-[#B8DFFF] shadow-lg`
                    : 'bg-[#FCFAFF] dark:bg-[#291B3E]/70 border-[#DCD2FF] dark:border-[#DCD2FF]/20 hover:border-[#B8DFFF]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Icon className={`w-5 h-5 ${isSelected ? 'text-[#44315F] dark:text-[#FFF0A8]' : 'text-[#6A528C] dark:text-[#DCD2FF]/75'}`} />
                  {idx < 3 && (
                    <ArrowRight className="w-3.5 h-3.5 text-[#6A528C] dark:text-[#DCD2FF]/70 hidden lg:block" />
                  )}
                </div>
                <div className="text-xs font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
                  {layer.title}
                </div>
                <div className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF]/80 mt-0.5">
                  {layer.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        <motion.div
          key={activeLayer.id}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E]/90 border border-[#DCD2FF] dark:border-[#DCD2FF]/25 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="text-xs font-bold text-[#44315F] dark:text-[#FCFAFF]">
              {activeLayer.title}: {activeLayer.role}
            </div>
            <div className="text-xs font-mono text-[#44315F] dark:text-[#B8DFFF]">
              Flow: {activeLayer.payload}
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onOpenAiBuddyWithContext(
                `Explain how "${activeLayer.title} (${activeLayer.subtitle})" connects with the rest of a hackathon web app in beginner-friendly terms.`
              )
            }
            className="px-3.5 py-2 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-bold cursor-pointer shrink-0 flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ask Buddy</span>
          </button>
        </motion.div>
      </section>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(['All', 'Frontend', 'Backend', 'Database', 'AI / ML', 'Tools'] as StackCategory[]).map(
          (cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                category === cat
                  ? 'y2k-holographic-btn text-[#44315F]'
                  : 'glass-panel text-[#44315F] dark:text-[#DCD2FF] hover:border-[#B8DFFF]'
              }`}
            >
              {cat}
            </button>
          )
        )}
      </div>

      {/* Interactive Cards Grid + Deep Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {filteredTech.map((tech) => {
            const isSelected = tech.id === selectedTech.id;
            return (
              <motion.button
                key={tech.id}
                type="button"
                whileHover={{ y: -2 }}
                onClick={() => setSelectedTechId(tech.id)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-1.5 ${
                  isSelected
                    ? 'bg-gradient-to-br from-[#DCD2FF]/45 to-[#B8DFFF]/35 border-[#B8DFFF] ring-1 ring-[#B8DFFF] shadow-lg'
                    : 'glass-panel hover:border-[#F6C5E8]'
                }`}
              >
                <div className="text-[10px] font-rounded uppercase tracking-wider text-[#44315F] dark:text-[#FFF0A8]">
                  {tech.category}
                </div>
                <div className="text-sm font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
                  {tech.name}
                </div>
                <div className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF]/80 line-clamp-2">
                  {tech.tagline}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Beginner Deep-Dive Panel */}
        <motion.div
          key={selectedTech.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-5 glass-panel-elevated rounded-3xl p-6 space-y-5 sticky top-24"
        >
          <div className="space-y-1">
            <span className="text-[10px] font-rounded uppercase tracking-widest text-[#44315F] dark:text-[#FFF0A8] font-bold">
              {selectedTech.category} Deep Dive
            </span>
            <h3 className="text-2xl font-extrabold text-[#44315F] dark:text-[#FCFAFF]">
              {selectedTech.name}
            </h3>
            <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">{selectedTech.tagline}</p>
          </div>

          <div className="space-y-3 text-xs leading-relaxed">
            <div>
              <span className="font-bold text-[#44315F] dark:text-[#FCFAFF] block">What it is</span>
              <span className="text-[#44315F]/85 dark:text-[#DCD2FF]/90">{selectedTech.whatItIs}</span>
            </div>
            <div>
              <span className="font-bold text-[#44315F] dark:text-[#FCFAFF] block">Why it is used</span>
              <span className="text-[#44315F]/85 dark:text-[#DCD2FF]/90">{selectedTech.whyUsed}</span>
            </div>
            <div>
              <span className="font-bold text-[#44315F] dark:text-[#FCFAFF] block">When to pick it</span>
              <span className="text-[#44315F]/85 dark:text-[#DCD2FF]/90">{selectedTech.whenToUse}</span>
            </div>
            <div>
              <span className="font-bold text-[#44315F] dark:text-[#FCFAFF] block">
                How it connects to other layers
              </span>
              <span className="text-[#44315F]/85 dark:text-[#DCD2FF]/90">{selectedTech.howItConnects}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[10px] font-rounded uppercase tracking-wider text-[#6A528C] dark:text-[#DCD2FF]/80 flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-[#44315F] dark:text-[#FFF0A8]" />
              <span>Practical Example</span>
            </div>
            <pre className="p-3.5 rounded-2xl bg-[#291B3E] border border-[#DCD2FF]/25 text-[11px] font-mono text-[#B8DFFF] overflow-x-auto leading-relaxed">
              <code>{selectedTech.exampleCode}</code>
            </pre>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() =>
                onOpenAiBuddyWithContext(
                  `Give me a super simple beginner tutorial and 1 small practice exercise for using ${selectedTech.name} in a hackathon project.`
                )
              }
              className="py-2.5 px-3 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Learn With Buddy</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('playground')}
              className="py-2.5 px-3 rounded-xl y2k-chrome-surface text-xs font-bold text-[#44315F] cursor-pointer"
            >
              Try in Sandbox →
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
