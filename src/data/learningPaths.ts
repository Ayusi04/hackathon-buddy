import { LearningPath } from '../types';

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'web-dev',
    title: 'Web Development',
    slug: 'web-development',
    iconName: 'Globe',
    shortDesc: 'Master modern frontend & full-stack web applications with HTML, CSS, JavaScript, React, and Tailwind.',
    fullIntro: 'Web Development is the gateway to creating interactive applications that run in any web browser worldwide. From landing pages to real-time hackathon apps, learning modern web development empowers you to build user interfaces, handle API state, and deploy full-stack projects in minutes.',
    color: 'from-blue-500 to-cyan-400',
    bgGradient: 'bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-transparent',
    prerequisites: ['Basic computer literacy', 'Modern Web Browser (Chrome, Firefox, Edge)', 'Text Editor (VS Code recommended)'],
    requiredSoftware: ['Node.js (v18 or higher)', 'VS Code Editor', 'Git Version Control', 'npm or pnpm package manager'],
    installationSteps: [
      'Download and install Node.js LTS from nodejs.org.',
      'Install Visual Studio Code from code.visualstudio.com.',
      'Verify installation in terminal: run `node -v` and `npm -v`.',
      'Create a new Vite React app: run `npm create vite@latest my-app -- --template react-ts`.',
      'Navigate to project folder `cd my-app`, run `npm install`, and launch dev server with `npm run dev`.'
    ],
    lessons: [
      {
        id: 'web-101',
        title: 'HTML5 & Responsive Layouts',
        level: 'Beginner',
        duration: '35 mins',
        summary: 'Understand semantic HTML structure, headings, buttons, forms, and responsive CSS Flexbox/Grid fundamentals.',
        prerequisites: ['Basic browser usage'],
        requiredTools: ['Browser DevTools', 'VS Code'],
        installationGuide: 'Open VS Code, create `index.html`, and press `!` then TAB for Emmet starter layout.',
        contentMarkdown: `### 1. What is Semantic HTML?
Semantic HTML tags describe their meaning to both the browser and the developer. Using elements like \`<header>\`, \`<main>\`, \`<article>\`, and \`<button>\` improves accessibility and SEO.

### 2. Basic Structure
\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Hackathon Project</title>
</head>
<body>
  <header>
    <h1>My Hackathon App</h1>
  </header>
  <main>
    <button id="cta-btn">Click Me</button>
  </main>
</body>
</html>
\`\`\`

### 3. CSS Flexbox Quick Reference
- \`display: flex;\` enables flex layout.
- \`justify-content: center;\` aligns items horizontally.
- \`align-items: center;\` aligns items vertically.`,
        exercise: {
          id: 'ex-web-1',
          title: 'Build a Hackathon Project Header Card',
          description: 'Modify the HTML and CSS to create a centered flexbox hero card with a title and an interactive CTA button.',
          initialCode: `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem; background: #0f172a; color: white; border-radius: 12px;">
  <h2 style="color: #38bdf8; margin-bottom: 0.5rem;">Project Title</h2>
  <p style="color: #94a3b8; margin-bottom: 1.5rem;">Build cool things in 24 hours.</p>
  <!-- Add a button element below with style background #0284c7, text white, padding 8px 16px -->
</div>`,
          hint: 'Use <button style="background: #0284c7; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Join Project</button>',
          solutionCode: `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem; background: #0f172a; color: white; border-radius: 12px;">
  <h2 style="color: #38bdf8; margin-bottom: 0.5rem;">Hackathon Buddy Project</h2>
  <p style="color: #94a3b8; margin-bottom: 1.5rem;">Build cool things in 24 hours.</p>
  <button style="background: #0284c7; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">Join Project</button>
</div>`
        },
        commonErrors: [
          {
            errorTitle: 'Flexbox elements wrapping unexpectedly',
            symptom: 'Items break to a new line even when space is available.',
            cause: 'Container width is too narrow or `flex-wrap: wrap` is set without specifying child basis.',
            solutionCode: '/* Ensure parent container has flex-direction: row and whitespace-nowrap or flex-shrink: 0 on children */\n.container { display: flex; flex-direction: row; flex-wrap: nowrap; }'
          }
        ]
      },
      {
        id: 'web-102',
        title: 'JavaScript DOM & Modern State Management',
        level: 'Intermediate',
        duration: '45 mins',
        summary: 'Learn ES6+, async/await API fetching, event listeners, and dynamic UI state updates.',
        prerequisites: ['HTML5 & Responsive Layouts'],
        requiredTools: ['Browser Console', 'Node.js'],
        contentMarkdown: `### Modern JavaScript Essentials
Learn arrow functions, destructuring, template literals, and \`async/await\`.

\`\`\`javascript
// Fetching API data in modern JS
async function fetchHackathons() {
  try {
    const response = await fetch('/api/hackathons');
    const data = await response.json();
    console.log('Hackathons:', data);
  } catch (error) {
    console.error('Failed to load:', error);
  }
}
\`\`\``,
        exercise: {
          id: 'ex-web-2',
          title: 'Implement an Event Counter for Pitch Likes',
          description: 'Write a JavaScript function that increments a count and updates the DOM text.',
          initialCode: `let likes = 0;
function handleLike() {
  // Increment likes by 1
  // Return the string "Likes: X"
}
console.log(handleLike());`,
          hint: 'Use likes += 1 and return `Likes: ${likes}`',
          solutionCode: `let likes = 0;
function handleLike() {
  likes += 1;
  return \`Likes: \${likes}\`;
}
console.log(handleLike());`
        }
      },
      {
        id: 'web-103',
        title: 'React 19 & Tailwind CSS SaaS Architecture',
        level: 'Advanced',
        duration: '60 mins',
        summary: 'Master component composition, custom hooks, context state, and Tailwind v4 utility styling.',
        prerequisites: ['JavaScript DOM'],
        requiredTools: ['Vite', 'React DevTools'],
        contentMarkdown: `### React Hooks & Composition
React components are JavaScript functions that return JSX. Custom hooks encapsulate reusable state logic.

\`\`\`tsx
import { useState, useEffect } from 'react';

export function useHackathonTimer(targetDate: string) {
  const [timeLeft, setTimeLeft] = useState('');
  useEffect(() => {
    const interval = setInterval(() => {
      // Calculate remaining time
    }, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);
  return timeLeft;
}
\`\`\``
      }
    ],
    miniProjects: [
      {
        id: 'mp-web-1',
        title: 'Hackathon Countdown & Checklist App',
        description: 'Build a single-page interactive web app that counts down to a submission deadline and lets team members check off progress tasks.',
        difficulty: 'Beginner',
        estimatedTime: '2 hours',
        techStack: ['HTML5', 'CSS Flexbox', 'JavaScript', 'localStorage'],
        steps: [
          'Create index.html with a countdown clock layout and task form.',
          'Write JavaScript logic for countdown interval.',
          'Save checked items to localStorage so state persists after page refresh.',
          'Add dark mode styles with smooth hover effects.'
        ]
      }
    ],
    realWorldProjects: [
      {
        title: 'Hackathon Project Submission Portal',
        description: 'Full-stack dashboard for hackathon organizers to accept team video submissions, assign judges, and calculate leaderboards.',
        features: ['Real-time leaderboard updates', 'Video demo upload/embed', 'Judge rubric scoring modal', 'Team member invitation link'],
        hackathonIdea: 'Build an open-source transparent judging platform for college & community hackathons.'
      }
    ],
    commonErrors: [
      {
        errorTitle: 'React state update not triggering re-render',
        symptom: 'Array or object changes but the screen does not update.',
        cause: 'Mutating original object/array directly without creating a new reference.',
        solutionCode: '// ❌ Wrong: state.push(newItem);\n// ✅ Correct:\nsetItems(prev => [...prev, newItem]);'
      }
    ],
    resources: [
      { name: 'MDN Web Docs — HTML & CSS', url: 'https://developer.mozilla.org', type: 'Documentation' },
      { name: 'React Official Documentation', url: 'https://react.dev', type: 'Documentation' },
      { name: 'Tailwind CSS Documentation', url: 'https://tailwindcss.com', type: 'Documentation' }
    ]
  },
  {
    id: 'app-dev',
    title: 'App Development',
    slug: 'app-development',
    iconName: 'Smartphone',
    shortDesc: 'Build cross-platform mobile apps for iOS and Android using React Native & Flutter.',
    fullIntro: 'Mobile App Development lets you create software that lives in millions of pockets. Learn cross-platform frameworks to build native iOS and Android apps using a single unified codebase, leveraging camera, GPS, push notifications, and offline storage.',
    color: 'from-purple-500 to-indigo-400',
    bgGradient: 'bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-transparent',
    prerequisites: ['Basic programming logic', 'Understanding of JSON'],
    requiredSoftware: ['Node.js', 'Android Studio / Xcode', 'Expo CLI or Flutter SDK', 'VS Code'],
    installationSteps: [
      'Install Node.js LTS.',
      'Install Expo CLI globally: `npm install -g create-expo-app`.',
      'Initialize a mobile project: `npx create-expo-app HackathonMobileApp`.',
      'Download Expo Go app on your physical iPhone or Android phone.',
      'Run `npx expo start` and scan the QR code to see your app live on mobile!'
    ],
    lessons: [
      {
        id: 'app-101',
        title: 'Mobile UI Layouts & Touch Interactions',
        level: 'Beginner',
        duration: '40 mins',
        summary: 'Learn core view components, touch feedback, scrolling lists, and screen navigation.',
        prerequisites: ['Basic JavaScript'],
        requiredTools: ['Expo Go', 'VS Code'],
        contentMarkdown: `### React Native / Expo Core Controls
Use \`<View>\`, \`<Text>\`, \`<TouchableOpacity>\`, and \`<FlatList>\` for touch-friendly mobile UX.`
      }
    ],
    miniProjects: [
      {
        id: 'mp-app-1',
        title: 'Hackathon Team SOS & Location Tracker App',
        description: 'Build a mobile app for hackathon teams to ping venue location, coordinate meal breaks, and share emergency alerts.',
        difficulty: 'Intermediate',
        estimatedTime: '3 hours',
        techStack: ['React Native / Expo', 'Geolocation API', 'AsyncStorage'],
        steps: [
          'Setup Expo application with tabs.',
          'Integrate Expo Location API for GPS coordinates.',
          'Render member pins on interactive map view.'
        ]
      }
    ],
    realWorldProjects: [
      {
        title: 'Student Hackathon Companion App',
        description: 'Native mobile app providing offline schedule, QR badge scanner, live announcement notifications, and instant mentor help tickets.',
        features: ['Offline schedule caching', 'QR code check-in scanner', 'Push notification alerts', 'Mentor request ping'],
        hackathonIdea: 'Create the ultimate companion app for physical hackathon events.'
      }
    ],
    commonErrors: [
      {
        errorTitle: 'Raw text rendered outside <Text> component',
        symptom: 'Red error screen: "Text strings must be rendered within a <Text> component".',
        cause: 'Placing string literals directly inside a <View> wrapper.',
        solutionCode: '// ❌ <View>Hello</View>\n// ✅ <View><Text>Hello</Text></View>'
      }
    ],
    resources: [
      { name: 'Expo Documentation', url: 'https://docs.expo.dev', type: 'Documentation' },
      { name: 'React Native Docs', url: 'https://reactnative.dev', type: 'Documentation' }
    ]
  },
  {
    id: 'ai-ml',
    title: 'AI & Machine Learning',
    slug: 'ai-machine-learning',
    iconName: 'Cpu',
    shortDesc: 'Harness LLMs, Gemini API, PyTorch, Embeddings, and Agentic workflows for intelligent applications.',
    fullIntro: 'AI & Machine Learning is revolutionizing software. Learn how to leverage modern Foundation Models, Gemini API, Vector Embeddings, RAG (Retrieval-Augmented Generation), and Intelligent Agents to build hackathon-winning AI products.',
    color: 'from-cyan-500 to-emerald-400',
    bgGradient: 'bg-gradient-to-r from-cyan-500/10 via-emerald-500/10 to-transparent',
    prerequisites: ['Basic Python or JavaScript knowledge', 'Understanding APIs'],
    requiredSoftware: ['Python 3.10+', '@google/genai SDK', 'Jupyter Notebook / VS Code'],
    installationSteps: [
      'Install Python 3.10+ from python.org.',
      'Install `@google/genai` in Node.js or `google-genai` in Python.',
      'Get a Gemini API Key from Google AI Studio.',
      'Set `GEMINI_API_KEY` in environment variables.',
      'Run your first `ai.models.generateContent({ model: "gemini-3.8-flash", contents: "Hello AI!" })` call.'
    ],
    lessons: [
      {
        id: 'ai-101',
        title: 'Gemini API & Prompt Engineering Mastery',
        level: 'Beginner',
        duration: '45 mins',
        summary: 'Understand system instructions, structured JSON schema output, streaming responses, and multimodal text/image prompts.',
        prerequisites: ['Basic API concepts'],
        requiredTools: ['Node.js', '@google/genai'],
        contentMarkdown: `### Gemini 3.8 Flash SDK Setup
Google AI Studio provides the modern \`@google/genai\` SDK. Always initialize on the server!

\`\`\`typescript
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const response = await ai.models.generateContent({
  model: 'gemini-3.8-flash',
  contents: 'Analyze this hackathon project concept',
});
console.log(response.text);
\`\`\``,
        exercise: {
          id: 'ex-ai-1',
          title: 'Format a Gemini System Instruction Prompt',
          description: 'Write a TypeScript function snippet that calls Gemini API with a system instruction specifying a code reviewer persona.',
          initialCode: `function getPromptConfig(userCode) {
  return {
    model: 'gemini-3.8-flash',
    contents: userCode,
    config: {
      // Add systemInstruction here stating "You are an expert security auditor"
    }
  };
}`,
          hint: 'Set systemInstruction: "You are an expert security auditor"',
          solutionCode: `function getPromptConfig(userCode) {
  return {
    model: 'gemini-3.8-flash',
    contents: userCode,
    config: {
      systemInstruction: 'You are an expert security auditor'
    }
  };
}`
        }
      }
    ],
    miniProjects: [
      {
        id: 'mp-ai-1',
        title: 'AI Hackathon Pitch Refiner & Judge Simulator',
        description: 'Build an AI application that evaluates a project submission link, extracts main features, and generates simulated judge questions.',
        difficulty: 'Intermediate',
        estimatedTime: '2 hours',
        techStack: ['Node.js', '@google/genai', 'Gemini 3.8 Flash'],
        steps: [
          'Create Express backend route for AI pitch feedback.',
          'Craft system instruction to simulate a tough hackathon judge.',
          'Render score report and feedback on frontend.'
        ]
      }
    ],
    realWorldProjects: [
      {
        title: 'Multimodal AI Study & Debug Assistant',
        description: 'Full-stack web application where students snap photos of whiteboards or code errors, and receive step-by-step audio/visual explanations powered by Gemini.',
        features: ['Multimodal vision processing', 'Interactive chat memory', 'Audio speech output synthesis', 'Export study summary'],
        hackathonIdea: 'Build an accessible AI tutor for STEM students in under-resourced schools.'
      }
    ],
    commonErrors: [
      {
        errorTitle: 'Calling Gemini API from client-side code',
        symptom: 'API key exposed in browser devtools or missing header error.',
        cause: 'Importing `@google/genai` directly in React components instead of Express backend.',
        solutionCode: '// Always call Gemini API from server.ts and return JSON to frontend.'
      }
    ],
    resources: [
      { name: 'Google GenAI SDK Docs', url: 'https://github.com/google-gemini/deprecations', type: 'Documentation' },
      { name: 'Google AI Studio Console', url: 'https://aistudio.google.com', type: 'Interactive' }
    ]
  },
  {
    id: 'python-dev',
    title: 'Python Programming',
    slug: 'python-programming',
    iconName: 'Code',
    shortDesc: 'Learn clean, versatile Python for automation, scripting, data handling, and backend APIs.',
    fullIntro: 'Python is one of the most beginner-friendly yet powerful programming languages in the world. It is the language of choice for AI, machine learning, web scraping, data science, and rapid hackathon prototyping.',
    color: 'from-amber-500 to-yellow-400',
    bgGradient: 'bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-transparent',
    prerequisites: ['No prior experience required!'],
    requiredSoftware: ['Python 3.11+', 'VS Code or PyCharm', 'pip package manager'],
    installationSteps: [
      'Download Python from python.org (check "Add Python to PATH" during install).',
      'Verify in terminal: `python --version` or `python3 --version`.',
      'Create virtual environment: `python -m venv venv`.',
      'Activate venv: `source venv/bin/activate` (Mac/Linux) or `venv\\Scripts\\activate` (Windows).',
      'Install essential packages: `pip install requests flask pandas`.'
    ],
    lessons: [
      {
        id: 'py-101',
        title: 'Python Syntax, Variables & Control Flow',
        level: 'Beginner',
        duration: '30 mins',
        summary: 'Learn variables, lists, dictionaries, conditionals, loops, and function definitions.',
        prerequisites: ['None'],
        requiredTools: ['Python IDLE', 'VS Code'],
        contentMarkdown: `### Python Fundamentals
Python uses clean indentation instead of curly braces.

\`\`\`python
# Hackathon participant dictionary
dev = {
    "name": "Alex",
    "role": "Frontend Specialist",
    "skills": ["React", "Tailwind", "Python"],
    "hackathons_won": 3
}

def announce_developer(developer):
    if developer["hackathons_won"] > 0:
        return f"🔥 {developer['name']} is a seasoned veteran!"
    return f"🚀 Welcome {developer['name']} to their first hackathon!"

print(announce_developer(dev))
\`\`\``,
        exercise: {
          id: 'ex-py-1',
          title: 'Filter Hackathon Prize Money',
          description: 'Write a Python function `get_big_prizes(prizes)` that takes a list of integers and returns only prizes >= $1000.',
          initialCode: `def get_big_prizes(prizes):
    # Use list comprehension to filter prizes >= 1000
    pass

print(get_big_prizes([500, 1500, 2500, 800]))`,
          hint: 'return [p for p in prizes if p >= 1000]',
          solutionCode: `def get_big_prizes(prizes):
    return [p for p in prizes if p >= 1000]

print(get_big_prizes([500, 1500, 2500, 800]))`
        }
      }
    ],
    miniProjects: [
      {
        id: 'mp-py-1',
        title: 'Automated Hackathon Scraper & Discord Bot',
        description: 'Build a Python script that fetches upcoming hackathons from web APIs and posts daily reminders to Discord.',
        difficulty: 'Intermediate',
        estimatedTime: '2.5 hours',
        techStack: ['Python 3', 'requests', 'discord.py', 'BeautifulSoup'],
        steps: [
          'Create a Discord Webhook in your server settings.',
          'Write Python script using requests to fetch hackathon JSON data.',
          'Format message payload with markdown links and prize info.',
          'Schedule script with Python schedule or cron.'
        ]
      }
    ],
    realWorldProjects: [
      {
        title: 'Python FastApi Microservice for Code Evaluation',
        description: 'High-performance microservice that accepts code submissions, executes them in isolated environments, and returns pass/fail test results.',
        features: ['Rest API endpoints', 'Async execution', 'Subprocess security boundaries', 'JSON test reports'],
        hackathonIdea: 'Build an automated competitive programming judge server for student coding clubs.'
      }
    ],
    commonErrors: [
      {
        errorTitle: 'IndentationError: unexpected indent',
        symptom: 'Python refuses to run code with IndentationError.',
        cause: 'Mixing tabs and spaces or misaligning code blocks under `def` or `if`.',
        solutionCode: '# Make sure all indentation within a block uses exactly 4 spaces.'
      }
    ],
    resources: [
      { name: 'Official Python Tutorial', url: 'https://docs.python.org/3/tutorial/', type: 'Documentation' },
      { name: 'Automate the Boring Stuff with Python', url: 'https://automatetheboringstuff.com', type: 'Course' }
    ]
  },
  {
    id: 'game-dev',
    title: 'Game Development',
    slug: 'game-development',
    iconName: 'Gamepad2',
    shortDesc: 'Build 2D and 3D web/desktop games with HTML5 Canvas, Phaser, Three.js, and Unity.',
    fullIntro: 'Game Development combines creativity, storytelling, mathematics, audio, and physics programming. Hackathons often feature game jams where you have 48 hours to create a memorable game prototype.',
    color: 'from-pink-500 to-rose-400',
    bgGradient: 'bg-gradient-to-r from-pink-500/10 via-rose-500/10 to-transparent',
    prerequisites: ['Basic JavaScript or C# logic'],
    requiredSoftware: ['VS Code or Unity Hub', 'Node.js', 'Browser DevTools'],
    installationSteps: [
      'Install Node.js.',
      'For Web Games: install Phaser or Three.js (`npm install phaser three`).',
      'For 2D Canvas: no installation needed! Open any browser HTML file.',
      'For Unity: Install Unity Hub from unity.com and select 2D/3D LTS version.'
    ],
    lessons: [
      {
        id: 'game-101',
        title: '2D Canvas Game Loop & Sprite Mechanics',
        level: 'Beginner',
        duration: '45 mins',
        summary: 'Learn requestAnimationFrame, velocity vectors, collision detection, and score rendering.',
        prerequisites: ['JavaScript fundamentals'],
        requiredTools: ['Web Browser'],
        contentMarkdown: `### The Core Game Loop
A game loop updates object positions 60 times per second and renders the scene.`
      }
    ],
    miniProjects: [
      {
        id: 'mp-game-1',
        title: '2D Space Defender Hackathon Game',
        description: 'Build a retro space shooter game in HTML5 Canvas where players blast falling bugs and collect power-ups.',
        difficulty: 'Beginner',
        estimatedTime: '3 hours',
        techStack: ['HTML5 Canvas', 'JavaScript', 'Web Audio API'],
        steps: [
          'Set up HTML5 canvas element with 800x600 resolution.',
          'Write game loop updating player X position with arrow keys.',
          'Implement AABB (Axis-Aligned Bounding Box) collision check.',
          'Add high score tracker in localStorage.'
        ]
      }
    ],
    realWorldProjects: [
      {
        title: 'Multiplayer Educational Arcade Game',
        description: 'Web-based real-time multiplayer game where developers compete to answer algorithmic puzzles and race sprites across a track.',
        features: ['Real-time WebSockets', 'Custom sprite animations', 'Leaderboards', 'Sound effects'],
        hackathonIdea: 'Make learning algorithms fun through competitive arcade games.'
      }
    ],
    commonErrors: [
      {
        errorTitle: 'Canvas drawing trailing ghosts',
        symptom: 'Sprites leave behind trails across the screen when moving.',
        cause: 'Forgot to clear the canvas buffer before drawing the new frame.',
        solutionCode: 'function update() {\n  ctx.clearRect(0, 0, canvas.width, canvas.height); // Always clear first!\n  drawPlayer();\n}'
      }
    ],
    resources: [
      { name: 'Phaser 3 Documentation', url: 'https://phaser.io', type: 'Documentation' },
      { name: 'MDN 2D Game Development', url: 'https://developer.mozilla.org', type: 'Documentation' }
    ]
  },
  {
    id: 'ui-ux',
    title: 'UI/UX Design',
    slug: 'ui-ux-design',
    iconName: 'Palette',
    shortDesc: 'Design high-converting, accessible user interfaces, wireframes, and prototypes in Figma.',
    fullIntro: 'Great code with terrible UI fails at hackathons. Learning UI/UX design gives you the superpowers to create stunning visual hierarchies, intuitive navigation flows, dark-mode SaaS layouts, and pitch decks that captivate judges.',
    color: 'from-violet-500 to-fuchsia-400',
    bgGradient: 'bg-gradient-to-r from-violet-500/10 via-fuchsia-500/10 to-transparent',
    prerequisites: ['Design curiosity & empathy'],
    requiredSoftware: ['Figma (Free Web Account)', 'Coolors / Tailwind Palette generator', 'Lucide Icon Library'],
    installationSteps: [
      'Create a free account on figma.com.',
      'Download Figma Desktop app or use directly in browser.',
      'Install Figma plugins: Unsplash, Lucide Icons, Auto Layout utilities.',
      'Learn the shortcut keys: `F` for Frame, `R` for Rectangle, `T` for Text, `Shift + A` for Auto Layout.'
    ],
    lessons: [
      {
        id: 'ui-101',
        title: 'Visual Hierarchy & Auto Layout Principles',
        level: 'Beginner',
        duration: '35 mins',
        summary: 'Learn typography pairing, 60-30-10 color rule, padding math, and responsive auto layout.',
        prerequisites: ['None'],
        requiredTools: ['Figma'],
        contentMarkdown: `### The 60-30-10 Color Discipline
- **60% Canvas**: Background slate/neutral
- **30% Surfaces**: Card backgrounds, dividers, headers
- **10% Accent**: Primary call to action buttons & active states`
      }
    ],
    miniProjects: [
      {
        id: 'mp-ui-1',
        title: 'Hackathon Landing Page Design in Figma',
        description: 'Design a complete responsive SaaS landing page hero section with auto-layout cards, custom badges, and hero mockup.',
        difficulty: 'Beginner',
        estimatedTime: '2 hours',
        techStack: ['Figma', 'Auto Layout', 'Design Tokens'],
        steps: [
          'Create a 1440px desktop artboard in Figma.',
          'Set up a 12-column grid layout.',
          'Design navigation bar with wordmark, links, and CTA button.',
          'Create hero headline, subtext, and feature cards using Auto Layout.'
        ]
      }
    ],
    realWorldProjects: [
      {
        title: 'Complete Hackathon Product Design System',
        description: 'Production-ready Figma UI Kit containing color tokens, dark mode variants, button component states, input controls, and modal wireframes.',
        features: ['Tokenized color variables', 'Interactive prototypes', 'Responsive mobile & desktop frames', 'Developer handoff specs'],
        hackathonIdea: 'Create a reusable UI kit for student developers to build apps 10x faster.'
      }
    ],
    commonErrors: [
      {
        errorTitle: 'Low text contrast ratio',
        symptom: 'Text is unreadable for users or fails WCAG accessibility audit.',
        cause: 'Using light gray text on white background or dark blue text on black background.',
        solutionCode: '/* Ensure contrast ratio is at least 4.5:1. Use crisp off-white (#F8FAFC) on dark background (#0F172A). */'
      }
    ],
    resources: [
      { name: 'Figma Learn & Tutorials', url: 'https://help.figma.com', type: 'Documentation' },
      { name: 'Refactoring UI Guide', url: 'https://www.refactoringui.com', type: 'Course' }
    ]
  },
  {
    id: 'backend-dev',
    title: 'Backend Development',
    slug: 'backend-development',
    iconName: 'Server',
    shortDesc: 'Architect robust REST & GraphQL APIs, Node.js servers, authentication, and database schemas.',
    fullIntro: 'Backend Development powers the engine behind modern applications. Master server architecture, express middleware, database CRUD operations, JWT authentication, rate limiting, and cloud deployment.',
    color: 'from-emerald-500 to-teal-400',
    bgGradient: 'bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent',
    prerequisites: ['Basic JavaScript or Python'],
    requiredSoftware: ['Node.js', 'Postman or Bruno', 'MongoDB / PostgreSQL (or Supabase)', 'VS Code'],
    installationSteps: [
      'Install Node.js LTS.',
      'Initialize server project: `npm init -y`.',
      'Install core packages: `npm install express dotenv cors`.',
      'Install dev tools: `npm install -D tsx typescript @types/express`.',
      'Create `server.ts` and run `npx tsx server.ts`.'
    ],
    lessons: [
      {
        id: 'back-101',
        title: 'RESTful API Design & Express Middleware',
        level: 'Beginner',
        duration: '40 mins',
        summary: 'Understand HTTP methods (GET, POST, PUT, DELETE), status codes, request params, and JSON responses.',
        prerequisites: ['JavaScript fundamentals'],
        requiredTools: ['Node.js', 'Express', 'Postman'],
        contentMarkdown: `### Creating REST API Endpoints
\`\`\`typescript
import express from 'express';
const app = express();
app.use(express.json());

const hackathons = [
  { id: '1', title: 'AI Clash 2026', prize: '$10,000' }
];

app.get('/api/hackathons', (req, res) => {
  res.json({ success: true, data: hackathons });
});

app.post('/api/hackathons', (req, res) => {
  const newHackathon = req.body;
  hackathons.push(newHackathon);
  res.status(201).json({ success: true, message: 'Created' });
});
\`\`\``
      }
    ],
    miniProjects: [
      {
        id: 'mp-back-1',
        title: 'Hackathon Team Matchmaker Backend API',
        description: 'Build a Node.js/Express API service with endpoints to create team listings, filter by needed skill, and send join requests.',
        difficulty: 'Intermediate',
        estimatedTime: '2.5 hours',
        techStack: ['Node.js', 'Express', 'SQLite/PostgreSQL', 'JWT'],
        steps: [
          'Design DB schema for Users, Teams, and Applications.',
          'Implement JWT auth middleware for protected endpoints.',
          'Create CRUD routes for team posts.'
        ]
      }
    ],
    realWorldProjects: [
      {
        title: 'Scalable Real-time WebSockets API Server',
        description: 'Production backend architecture supporting real-time chat, collaborative whiteboards, and instant notifications using Socket.io and Redis.',
        features: ['WebSocket event handlers', 'Redis Pub/Sub', 'Token authentication', 'Connection rate limiting'],
        hackathonIdea: 'Power real-time collaboration tools for hackathon teams.'
      }
    ],
    commonErrors: [
      {
        errorTitle: 'req.body is undefined in Express',
        symptom: 'API crashes or returns empty data when handling POST requests.',
        cause: 'Forgot to add `express.json()` middleware before route definitions.',
        solutionCode: '// Always add app.use(express.json()); at top of server.ts!'
      }
    ],
    resources: [
      { name: 'Express.js Documentation', url: 'https://expressjs.com', type: 'Documentation' },
      { name: 'Node.js Documentation', url: 'https://nodejs.org', type: 'Documentation' }
    ]
  },
  {
    id: 'cyber-sec',
    title: 'Cybersecurity',
    slug: 'cybersecurity',
    iconName: 'ShieldAlert',
    shortDesc: 'Understand web vulnerabilities, OWASP Top 10, penetration testing, and secure code practices.',
    fullIntro: 'Cybersecurity is vital for protecting user data and ensuring hackathon applications are resilient against attacks. Learn ethical hacking fundamentals, SQL injection prevention, XSS mitigation, CORS, and encryption standard practices.',
    color: 'from-red-500 to-rose-400',
    bgGradient: 'bg-gradient-to-r from-red-500/10 via-rose-500/10 to-transparent',
    prerequisites: ['Basic web & networking concepts'],
    requiredSoftware: ['Burp Suite Community Edition', 'Wireshark', 'Python', 'VS Code'],
    installationSteps: [
      'Download Burp Suite from portswigger.net.',
      'Install Python for writing security scripts.',
      'Practice on OWASP Juice Shop or TryHackMe rooms.'
    ],
    lessons: [
      {
        id: 'sec-101',
        title: 'OWASP Top 10: Preventing XSS & SQL Injection',
        level: 'Beginner',
        duration: '45 mins',
        summary: 'Learn how attackers exploit unauthenticated inputs and how to sanitize strings and use parameterized queries.',
        prerequisites: ['Basic HTML/JS'],
        requiredTools: ['Browser DevTools', 'Burp Suite'],
        contentMarkdown: `### 1. Cross-Site Scripting (XSS)
XSS occurs when untrusted user input is rendered directly into the DOM as executable HTML script tags.

\`\`\`javascript
// ❌ Dangerous (Vulnerable to XSS):
element.innerHTML = userInput;

// ✅ Secure (Sanitized):
element.textContent = userInput;
\`\`\``
      }
    ],
    miniProjects: [
      {
        id: 'mp-sec-1',
        title: 'Hackathon Code Security Scanner CLI Tool',
        description: 'Build a Python CLI tool that scans project source files for hardcoded API keys, exposed secrets, and vulnerable dependencies.',
        difficulty: 'Intermediate',
        estimatedTime: '2 hours',
        techStack: ['Python', 'regex', 'argparse'],
        steps: [
          'Write regex patterns to detect AWS keys, Gemini keys, and private tokens.',
          'Recursively scan directory files.',
          'Output security audit report in terminal with color codes.'
        ]
      }
    ],
    realWorldProjects: [
      {
        title: 'Automated Vulnerability Scanner & Report Generator',
        description: 'Full-stack application that performs automated HTTP security header analysis, SSL certificate checks, and CORS misconfiguration alerts.',
        features: ['Automated security audit', 'PDF report export', 'Severity scoring', 'Remediation code snippets'],
        hackathonIdea: 'Provide instant security audits for student web applications.'
      }
    ],
    commonErrors: [
      {
        errorTitle: 'Hardcoding API secret keys in GitHub repo',
        symptom: 'GitHub sends automated Secret Scanning alert email.',
        cause: 'Pushing `.env` file containing live secrets to public repository.',
        solutionCode: '// Add .env to your .gitignore file immediately!\n// Use .env.example with placeholder strings.'
      }
    ],
    resources: [
      { name: 'OWASP Top Ten Web Application Risks', url: 'https://owasp.org/www-project-top-ten/', type: 'Documentation' },
      { name: 'PortSwigger Web Security Academy', url: 'https://portswigger.net/web-security', type: 'Course' }
    ]
  },
  {
    id: 'data-sci',
    title: 'Data Science',
    slug: 'data-science',
    iconName: 'BarChart3',
    shortDesc: 'Analyze complex datasets, visualize metrics, and build predictive statistical models with Pandas & Recharts.',
    fullIntro: 'Data Science transforms raw information into actionable insights. Learn how to clean messy data, run exploratory data analysis (EDA), generate stunning visualizations, and present data-backed narratives for hackathons.',
    color: 'from-orange-500 to-amber-400',
    bgGradient: 'bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-transparent',
    prerequisites: ['Basic Python logic', 'High school math/algebra'],
    requiredSoftware: ['Python 3.10+', 'Jupyter Notebook / Google Colab', 'Pandas, NumPy, Matplotlib'],
    installationSteps: [
      'Install Python 3.10+.',
      'Install Data Science toolkit: `pip install pandas numpy matplotlib seaborn jupyter`.',
      'Start Jupyter Notebook server: `jupyter notebook` in your project folder.'
    ],
    lessons: [
      {
        id: 'ds-101',
        title: 'Data Wrangling with Pandas & Data Visuals',
        level: 'Beginner',
        duration: '40 mins',
        summary: 'Learn DataFrames, filtering rows, handling missing values, calculating aggregations, and plotting charts.',
        prerequisites: ['Python basics'],
        requiredTools: ['Jupyter Notebook', 'Pandas'],
        contentMarkdown: `### Pandas DataFrames Essentials
\`\`\`python
import pandas as pd

# Load dataset
df = pd.read_csv('hackathon_projects.csv')

# Top 5 highest rated projects
top_projects = df[df['score'] > 90].sort_values(by='votes', ascending=False)
print(top_projects.head())
\`\`\``
      }
    ],
    miniProjects: [
      {
        id: 'mp-ds-1',
        title: 'Hackathon Participation & Prize Analytics Dashboard',
        description: 'Build an interactive web dashboard analyzing 5 years of hackathon data to uncover winning tech stacks and team size correlations.',
        difficulty: 'Intermediate',
        estimatedTime: '2.5 hours',
        techStack: ['Python', 'Pandas', 'React', 'Recharts'],
        steps: [
          'Clean raw CSV hackathon data with Pandas.',
          'Export aggregate metrics as JSON.',
          'Render interactive bar charts and pie charts in React.'
        ]
      }
    ],
    realWorldProjects: [
      {
        title: 'Predictive Hackathon Winner Analytics Engine',
        description: 'Machine learning web app that analyzes project descriptions, GitHub commit activity, and tech stack novelty to predict judging scores.',
        features: ['Sentiment analysis', 'Feature importance visualizer', 'GitHub activity chart', 'Tech stack comparison'],
        hackathonIdea: 'Give hackathon teams data-driven insights to optimize their project presentation.'
      }
    ],
    commonErrors: [
      {
        errorTitle: 'KeyError when accessing DataFrame column',
        symptom: 'Python raises KeyError: "column_name".',
        cause: 'Typo in column name or trailing spaces in header row.',
        solutionCode: '# Strip whitespaces from headers:\ndf.columns = df.columns.str.strip()'
      }
    ],
    resources: [
      { name: 'Pandas Official Documentation', url: 'https://pandas.pydata.org', type: 'Documentation' },
      { name: 'Kaggle Datasets & Courses', url: 'https://www.kaggle.com', type: 'Interactive' }
    ]
  }
];
