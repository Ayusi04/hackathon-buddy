import { LearningPath } from '../types';

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'web-dev',
    title: 'Web Development',
    slug: 'web-development',
    iconName: 'Globe',
    shortDesc: 'Master modern frontend & full-stack web applications with HTML, CSS, JavaScript, React, and Tailwind.',
    fullIntro: 'Web Development is the gateway to creating interactive applications that run in any web browser worldwide. From landing pages to real-time hackathon apps, learning modern web development empowers you to build user interfaces, handle API state, and deploy full-stack projects in minutes.',
    color: 'from-purple-500 to-fuchsia-400',
    bgGradient: 'bg-gradient-to-r from-purple-500/10 via-fuchsia-500/10 to-transparent',
    prerequisites: ['Basic computer literacy', 'Modern Web Browser (Chrome, Firefox, Edge)', 'Text Editor (VS Code recommended)'],
    requiredSoftware: ['Node.js (v18 or higher)', 'VS Code Editor', 'Git Version Control', 'npm or pnpm package manager'],
    installationSteps: [
      'Download and install Node.js LTS from nodejs.org.',
      'Install Visual Studio Code from code.visualstudio.com.',
      'Verify installation in terminal: run `node -v` and `npm -v`.',
      'Create a new Vite React app: run `npm create vite@latest my-app -- --template react-ts`.',
      'Navigate to project folder `cd my-app`, run `npm install`, and launch dev server with `npm run dev`.'
    ],
    shortNotes: [
      {
        topic: 'Semantic HTML5 Layout',
        keyTakeaway: 'Always use semantic tags (<header>, <main>, <article>, <button>) instead of endless unsemantic <div> elements for accessibility and SEO.',
        essentialCodeOrCommand: '<main>\n  <article>\n    <h2>Project Title</h2>\n  </article>\n</main>',
        proTip: 'Buttons must always be <button> elements with type="button" to support keyboard Tab focus.',
        pitfallToAvoid: 'Never use <div onClick={...}> without role="button" or tabIndex={0}.'
      },
      {
        topic: 'Flexbox Centering Snippet',
        keyTakeaway: 'Mastering flexbox alignment lets you build responsive cards, headers, and hero banners effortlessly.',
        essentialCodeOrCommand: '.center-container {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n}',
        proTip: 'Use gap-4 in Tailwind CSS instead of manual child margins.',
        pitfallToAvoid: 'Do not forget flex-wrap: wrap on small screen mobile navigation.'
      },
      {
        topic: 'React State Immutability',
        keyTakeaway: 'In React, state must be treated as read-only. Always create a new object or array copy when updating state.',
        essentialCodeOrCommand: '// Correct React array state update:\nsetItems(prev => [...prev, newItem]);',
        proTip: 'Use array.map() to update specific items without mutating the array.',
        pitfallToAvoid: 'Never write state.push(item) — React will not re-render the screen!'
      }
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
          initialCode: `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem; background: #291B3E; color: #FCFAFF; border-radius: 12px;">
  <h2 style="color: #FFF0A8; margin-bottom: 0.5rem;">Project Title</h2>
  <p style="color: #DCD2FF; margin-bottom: 1.5rem;">Build cool things in 24 hours.</p>
  <!-- Add a button element below with style background #B8DFFF, text #44315F, padding 8px 16px -->
</div>`,
          hint: 'Use <button style="background: #B8DFFF; color: #44315F; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 700; cursor: pointer;">Join Project</button>',
          solutionCode: `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem; background: #291B3E; color: #FCFAFF; border-radius: 12px;">
  <h2 style="color: #FFF0A8; margin-bottom: 0.5rem;">Hackathon Buddy Project</h2>
  <p style="color: #DCD2FF; margin-bottom: 1.5rem;">Build cool things in 24 hours.</p>
  <button style="background: #B8DFFF; color: #44315F; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 700; cursor: pointer;">Join Project</button>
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
    ],
    videoLectures: [
      {
        id: 'yt-web-1',
        title: 'HTML & CSS Full Course for Beginners (2026)',
        youtubeId: 'kUMe1FH4CHE',
        youtubeUrl: 'https://www.youtube.com/watch?v=kUMe1FH4CHE',
        channelName: 'freeCodeCamp.org',
        duration: '4 hours 15 mins',
        level: 'Beginner',
        description: 'Master HTML5 semantic elements, CSS selectors, Flexbox, CSS Grid, and responsive web layouts from absolute scratch.',
        topicsCovered: ['HTML Elements & Semantics', 'CSS Selectors & Box Model', 'Flexbox Centering', 'CSS Grid Layouts', 'Responsive Mobile Design'],
        isPopular: true
      },
      {
        id: 'yt-web-2',
        title: 'Modern JavaScript Crash Course for Developers',
        youtubeId: 'w7ejDZ8SWv8',
        youtubeUrl: 'https://www.youtube.com/watch?v=w7ejDZ8SWv8',
        channelName: 'Traversy Media',
        duration: '1 hour 40 mins',
        level: 'Intermediate',
        description: 'Complete breakdown of modern ES6+ JavaScript, DOM events, arrow functions, promises, async/await, and Fetch API.',
        topicsCovered: ['ES6+ Arrow Functions', 'DOM Manipulation', 'Event Listeners', 'Async/Await & Promises', 'API Data Fetching']
      },
      {
        id: 'yt-web-3',
        title: 'React 19 & Tailwind CSS SaaS Architecture',
        youtubeId: 'bMknfKXIFA8',
        youtubeUrl: 'https://www.youtube.com/watch?v=bMknfKXIFA8',
        channelName: 'Fireship',
        duration: '2 hours 10 mins',
        level: 'Advanced',
        description: 'Learn modern React component composition, custom hooks, state management, Vite build tools, and Tailwind CSS v4 styling.',
        topicsCovered: ['React 19 Features', 'useState & useEffect', 'Custom Hooks', 'Tailwind CSS Utility Design', 'Production Build & Deploy'],
        isPopular: true
      }
    ]
  },
  {
    id: 'app-dev',
    title: 'App Development',
    slug: 'app-development',
    iconName: 'Smartphone',
    shortDesc: 'Build cross-platform mobile apps for iOS and Android using React Native & Flutter.',
    fullIntro: 'Mobile App Development lets you create software that lives in millions of pockets. Learn cross-platform frameworks to build native iOS and Android apps using a single unified codebase, leveraging camera, GPS, push notifications, and offline storage.',
    color: 'from-purple-500 to-pink-400',
    bgGradient: 'bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-transparent',
    prerequisites: ['Basic programming logic', 'Understanding of JSON'],
    requiredSoftware: ['Node.js', 'Android Studio / Xcode', 'Expo CLI or Flutter SDK', 'VS Code'],
    installationSteps: [
      'Install Node.js LTS.',
      'Install Expo CLI globally: `npm install -g create-expo-app`.',
      'Initialize a mobile project: `npx create-expo-app HackathonMobileApp`.',
      'Download Expo Go app on your physical iPhone or Android phone.',
      'Run `npx expo start` and scan the QR code to see your app live on mobile!'
    ],
    shortNotes: [
      {
        topic: 'React Native Text Component Rule',
        keyTakeaway: 'In React Native, all string text MUST be wrapped inside a <Text> component.',
        essentialCodeOrCommand: '// Correct React Native markup:\n<View><Text>Hello Mobile!</Text></View>',
        proTip: 'Use <TouchableOpacity> or <Pressable> for touch buttons with tactile feedback.',
        pitfallToAvoid: 'Never place raw text directly inside a <View> container.'
      },
      {
        topic: 'Expo CLI Instant Mobile Testing',
        keyTakeaway: 'Expo Go lets you test iOS and Android apps on physical phones without Xcode or Android Studio.',
        essentialCodeOrCommand: 'npx create-expo-app MyMobileApp\nnpx expo start',
        proTip: 'Press "r" in the terminal to trigger instant hot reload on your phone.',
        pitfallToAvoid: 'Make sure your phone and laptop are connected to the same WiFi network.'
      }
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
    ],
    videoLectures: [
      {
        id: 'yt-app-1',
        title: 'Flutter Mobile App Development Course for Beginners',
        youtubeId: 'VPvVD8t02U8',
        youtubeUrl: 'https://www.youtube.com/watch?v=VPvVD8t02U8',
        channelName: 'freeCodeCamp.org',
        duration: '3 hours 30 mins',
        level: 'Beginner',
        description: 'Learn Dart programming and build cross-platform mobile apps for iOS and Android using Flutter widgets.',
        topicsCovered: ['Dart Syntax', 'Stateless & Stateful Widgets', 'Material UI Layouts', 'Navigation & Routes', 'Mobile State Management'],
        isPopular: true
      },
      {
        id: 'yt-app-2',
        title: 'React Native & Expo Crash Course',
        youtubeId: '0-S5a0eXPoc',
        youtubeUrl: 'https://www.youtube.com/watch?v=0-S5a0eXPoc',
        channelName: 'Programming with Mosh',
        duration: '2 hours 15 mins',
        level: 'Intermediate',
        description: 'Build native iOS and Android mobile apps using React, Expo CLI, native components, and touch handling.',
        topicsCovered: ['Expo Go Mobile Setup', 'Native UI Components', 'Touch Feedback', 'AsyncStorage Data', 'Deploying to App Stores']
      },
      {
        id: 'yt-app-3',
        title: 'Android App Development with Kotlin & Jetpack Compose',
        youtubeId: 'x0uinJvhNxI',
        youtubeUrl: 'https://www.youtube.com/watch?v=x0uinJvhNxI',
        channelName: 'Philipp Lackner',
        duration: '3 hours 45 mins',
        level: 'Advanced',
        description: 'Master native Android development with modern Kotlin syntax, Jetpack Compose UI, Room Database, and Coroutines.',
        topicsCovered: ['Kotlin Basics', 'Jetpack Compose Declarative UI', 'Room Local Database', 'Coroutines & Flow', 'Clean Architecture'],
        isPopular: true
      }
    ]
  },
  {
    id: 'ai-ml',
    title: 'AI & Machine Learning',
    slug: 'ai-machine-learning',
    iconName: 'Cpu',
    shortDesc: 'Harness LLMs, Gemini API, PyTorch, Embeddings, and Agentic workflows for intelligent applications.',
    fullIntro: 'AI & Machine Learning is revolutionizing software. Learn how to leverage modern Foundation Models, Gemini API, Vector Embeddings, RAG (Retrieval-Augmented Generation), and Intelligent Agents to build hackathon-winning AI products.',
    color: 'from-[#B8DFFF] to-[#DCD2FF]',
    bgGradient: 'bg-gradient-to-r from-[#B8DFFF]/15 via-[#DCD2FF]/15 to-transparent',
    prerequisites: ['Basic Python or JavaScript knowledge', 'Understanding APIs'],
    requiredSoftware: ['Python 3.10+', '@google/genai SDK', 'Jupyter Notebook / VS Code'],
    installationSteps: [
      'Install Python 3.10+ from python.org.',
      'Install `@google/genai` in Node.js or `google-genai` in Python.',
      'Get a Gemini API Key from Google AI Studio.',
      'Set `GEMINI_API_KEY` in environment variables.',
      'Run your first `ai.models.generateContent({ model: "gemini-3.8-flash", contents: "Hello AI!" })` call.'
    ],
    shortNotes: [
      {
        topic: 'Gemini API Server-Side Security Rule',
        keyTakeaway: 'Always call Gemini API from server-side Express code to keep process.env.GEMINI_API_KEY secure.',
        essentialCodeOrCommand: 'import { GoogleGenAI } from "@google/genai";\nconst ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });',
        proTip: 'Set User-Agent: "aistudio-build" in httpOptions for proper request telemetry.',
        pitfallToAvoid: 'Never import @google/genai or put GEMINI_API_KEY in client React code!'
      },
      {
        topic: 'System Instruction vs User Prompt',
        keyTakeaway: 'System instructions define the AI persona and strict output constraints, while user prompts pass dynamic input.',
        essentialCodeOrCommand: 'await ai.models.generateContent({\n  model: "gemini-3.8-flash",\n  contents: userCode,\n  config: { systemInstruction: "You are a code auditor." }\n});',
        proTip: 'Use responseMimeType: "application/json" to force valid JSON output schemas.',
        pitfallToAvoid: 'Do not use deprecated gemini-1.5 or gemini-2.0 model names.'
      }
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
    ],
    videoLectures: [
      {
        id: 'yt-ai-1',
        title: 'Machine Learning & AI Course for Beginners',
        youtubeId: 'i_LwzRVP7bg',
        youtubeUrl: 'https://www.youtube.com/watch?v=i_LwzRVP7bg',
        channelName: 'freeCodeCamp.org',
        duration: '4 hours',
        level: 'Beginner',
        description: 'Learn foundational Machine Learning concepts, supervised/unsupervised learning, Scikit-Learn, classification, and regression.',
        topicsCovered: ['Machine Learning Basics', 'Scikit-Learn Python', 'Linear Regression', 'Decision Trees & Random Forests', 'Model Accuracy Evaluation'],
        isPopular: true
      },
      {
        id: 'yt-ai-2',
        title: 'PyTorch & Deep Learning Complete Bootcamp',
        youtubeId: 'PuOVqP_cjkE',
        youtubeUrl: 'https://www.youtube.com/watch?v=PuOVqP_cjkE',
        channelName: 'Aladdin Persson',
        duration: '2 hours 40 mins',
        level: 'Intermediate',
        description: 'Build neural networks from scratch using PyTorch, GPU acceleration, activation functions, loss optimizers, and image classification.',
        topicsCovered: ['PyTorch Tensors', 'Neural Network Architecture', 'Loss Functions & SGD', 'Convolutional Networks (CNN)', 'Model Saving & Inference']
      },
      {
        id: 'yt-ai-3',
        title: 'Generative AI & LLM Engineering with Gemini API',
        youtubeId: 'aircAruvnKk',
        youtubeUrl: 'https://www.youtube.com/watch?v=aircAruvnKk',
        channelName: '3Blue1Brown',
        duration: '1 hour 45 mins',
        level: 'Advanced',
        description: 'Understand Large Language Models, Transformer neural networks, Vector Embeddings, RAG architecture, and Gemini API integration.',
        topicsCovered: ['Transformer Neural Networks', 'Vector Embeddings', 'System Instructions & Function Calling', 'RAG (Retrieval-Augmented Generation)', 'Gemini SDK Server Patterns'],
        isPopular: true
      }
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
    shortNotes: [
      {
        topic: 'PEP 8 Indentation Discipline',
        keyTakeaway: 'Python uses whitespace indentation instead of curly braces. Always use 4 spaces per block level.',
        essentialCodeOrCommand: 'def check_score(score):\n    if score >= 90:\n        return "Pass"',
        proTip: 'Configure VS Code "Editor: Tab Size" to 4 and enable "Render Whitespace".',
        pitfallToAvoid: 'Never mix tabs and spaces in the same Python file (causes IndentationError).'
      },
      {
        topic: 'Python List Comprehension',
        keyTakeaway: 'List comprehensions provide a clean 1-line syntax to filter or transform lists.',
        essentialCodeOrCommand: 'prizes = [500, 1500, 2500]\nbig_prizes = [p for p in prizes if p >= 1000]',
        proTip: 'List comprehensions run faster than traditional `for` loops in CPython.',
        pitfallToAvoid: 'Do not write nested list comprehensions over 2 levels deep (hurts readability).'
      }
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
    ],
    videoLectures: [
      {
        id: 'yt-py-1',
        title: 'Python for Beginners - Complete Programming Course',
        youtubeId: 'rfscVS0vtbw',
        youtubeUrl: 'https://www.youtube.com/watch?v=rfscVS0vtbw',
        channelName: 'freeCodeCamp.org',
        duration: '4 hours 30 mins',
        level: 'Beginner',
        description: 'Learn Python programming from scratch: data types, loops, lists, dictionaries, functions, modules, and error handling.',
        topicsCovered: ['Python Syntax & Variables', 'If-Else & Loops', 'Lists, Dicts & Tuples', 'Functions & Return Values', 'File Input/Output'],
        isPopular: true
      },
      {
        id: 'yt-py-2',
        title: 'Python OOP & Advanced Data Structures',
        youtubeId: 'kqtD5dpn9C8',
        youtubeUrl: 'https://www.youtube.com/watch?v=kqtD5dpn9C8',
        channelName: 'Programming with Mosh',
        duration: '1 hour 50 mins',
        level: 'Intermediate',
        description: 'Deep dive into Object-Oriented Programming in Python: Classes, Inheritance, Encapsulation, Decorators, and Generators.',
        topicsCovered: ['Classes & Constructors (__init__)', 'Inheritance & Polymorphism', 'Python Decorators', 'Generators & Iterators', 'Custom Exceptions']
      },
      {
        id: 'yt-py-3',
        title: 'Python Web Scraping, APIs & Automation Masterclass',
        youtubeId: '_uQrJ0TkZlc',
        youtubeUrl: 'https://www.youtube.com/watch?v=_uQrJ0TkZlc',
        channelName: 'Tech With Tim',
        duration: '2 hours 15 mins',
        level: 'Advanced',
        description: 'Build web scrapers and automation bots with BeautifulSoup, Selenium, FastAPI, and asynchronous Python tasks.',
        topicsCovered: ['BeautifulSoup Web Scraping', 'FastAPI REST Services', 'Asyncio Concurrency', 'Automated Bot Scripts', 'API Authentication'],
        isPopular: true
      }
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
    shortNotes: [
      {
        topic: 'The HTML5 Canvas Clear Frame Rule',
        keyTakeaway: 'Always clear the entire canvas buffer with ctx.clearRect(0,0,width,height) before drawing the new frame position.',
        essentialCodeOrCommand: 'function loop() {\n  ctx.clearRect(0, 0, canvas.width, canvas.height);\n  drawPlayer();\n  requestAnimationFrame(loop);\n}',
        proTip: 'Use requestAnimationFrame instead of setInterval for smooth 60fps rendering.',
        pitfallToAvoid: 'Forgetting clearRect leaves visual sprite trails across the screen.'
      }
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
    ],
    videoLectures: [
      {
        id: 'yt-game-1',
        title: 'Unity 2D & 3D Game Development for Complete Beginners',
        youtubeId: 'gB1F9G0JXOo',
        youtubeUrl: 'https://www.youtube.com/watch?v=gB1F9G0JXOo',
        channelName: 'Brackeys',
        duration: '3 hours',
        level: 'Beginner',
        description: 'Create your first 2D/3D video game in Unity using C# scripts, Rigidbodies, Colliders, Physics, and Game Loop events.',
        topicsCovered: ['Unity Interface', 'C# Scripting Basics', 'Rigidbodies & Collisions', 'Game Physics', 'Creating UI & Main Menu'],
        isPopular: true
      },
      {
        id: 'yt-game-2',
        title: 'Godot 4 Engine Full Course - Build 2D & 3D Games',
        youtubeId: 'LOhfqjmasi0',
        youtubeUrl: 'https://www.youtube.com/watch?v=LOhfqjmasi0',
        channelName: 'Clear Code',
        duration: '4 hours 20 mins',
        level: 'Intermediate',
        description: 'Learn the lightweight open-source Godot 4 engine, GDScript syntax, Scene Trees, Nodes, Animations, and Audio Manager.',
        topicsCovered: ['Godot 4 Architecture', 'GDScript Syntax', 'Scene Tree & Nodes', 'Tilemaps & 2D Physics', 'Particle Effects & Sound']
      },
      {
        id: 'yt-game-3',
        title: 'Unreal Engine 5 Game Architecture & C++',
        youtubeId: 'XtQMytORBmM',
        youtubeUrl: 'https://www.youtube.com/watch?v=XtQMytORBmM',
        channelName: 'Unreal Sensei',
        duration: '5 hours',
        level: 'Advanced',
        description: 'Build AAA-grade 3D environments and gameplay in Unreal Engine 5 with Blueprints visual scripting and native C++ logic.',
        topicsCovered: ['UE5 Interface', 'Lumen Dynamic Lighting', 'Blueprint Visual Scripting', 'C++ Actor Classes', 'Landscape & Material Design']
      }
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
    shortNotes: [
      {
        topic: '60-30-10 Color Allocation Discipline',
        keyTakeaway: 'Distribute UI colors intentionally: 60% dominant neutral canvas, 30% structural cards/surfaces, 10% accent CTA buttons.',
        essentialCodeOrCommand: '/* 60-30-10 Example */\nCanvas: #291B3E (60%)\nCards:  #44315F (30%)\nCTA:    #B8DFFF / #F6C5E8 (10%)',
        proTip: 'Use WCAG AA contrast tools to verify body text has at least 4.5:1 contrast against card background.',
        pitfallToAvoid: 'Never use color alone to signal active state (always pair with explicit text or icon).'
      }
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
        cause: 'Using light gray text on white background or dark plum text on black background.',
        solutionCode: '/* Ensure contrast ratio is at least 4.5:1. Use cloud white (#FCFAFF) on deep violet background (#44315F). */'
      }
    ],
    resources: [
      { name: 'Figma Learn & Tutorials', url: 'https://help.figma.com', type: 'Documentation' },
      { name: 'Refactoring UI Guide', url: 'https://www.refactoringui.com', type: 'Course' }
    ],
    videoLectures: [
      {
        id: 'yt-ux-1',
        title: 'Figma UI/UX Design Full Course for Beginners',
        youtubeId: 'c9Wg6Cb_YlU',
        youtubeUrl: 'https://www.youtube.com/watch?v=c9Wg6Cb_YlU',
        channelName: 'Bring Your Own Laptop',
        duration: '3 hours 30 mins',
        level: 'Beginner',
        description: 'Master Figma wireframing, Auto Layout, Color Styles, Components, and interactive click-through prototypes.',
        topicsCovered: ['Figma Interface & Tools', 'Auto Layout Rules', 'Color Palette & Typography', 'Reusable Components', 'Click-Through Prototypes'],
        isPopular: true
      },
      {
        id: 'yt-ux-2',
        title: 'Modern UI/UX Design Fundamentals & Color Theory',
        youtubeId: 'JWqGZ0mH30A',
        youtubeUrl: 'https://www.youtube.com/watch?v=JWqGZ0mH30A',
        channelName: 'DesignCourse',
        duration: '2 hours 10 mins',
        level: 'Intermediate',
        description: 'Deep dive into visual hierarchy, white space discipline, typography pairing, dark mode design, and usability testing.',
        topicsCovered: ['Visual Hierarchy', 'White Space & Padding', 'Typography Pairing', 'Dark Mode Gradients', 'Usability Principles']
      },
      {
        id: 'yt-ux-3',
        title: 'Design Systems & Interactive Micro-Animations in Figma',
        youtubeId: 'FTl7gG3Z0g8',
        youtubeUrl: 'https://www.youtube.com/watch?v=FTl7gG3Z0g8',
        channelName: 'Flux Academy',
        duration: '1 hour 45 mins',
        level: 'Advanced',
        description: 'Build robust enterprise design systems, tokenized UI libraries, Smart Animate micro-interactions, and developer handoffs.',
        topicsCovered: ['Design Token Architecture', 'Component Variants', 'Figma Smart Animate', 'Micro-Interactions', 'Developer Handoff Workflow'],
        isPopular: true
      }
    ]
  },
  {
    id: 'backend-dev',
    title: 'Backend Development',
    slug: 'backend-development',
    iconName: 'Server',
    shortDesc: 'Architect robust REST & GraphQL APIs, Node.js servers, authentication, and database schemas.',
    fullIntro: 'Backend Development powers the engine behind modern applications. Master server architecture, express middleware, database CRUD operations, JWT authentication, rate limiting, and cloud deployment.',
    color: 'from-[#F6C5E8] to-[#B8DFFF]',
    bgGradient: 'bg-gradient-to-r from-[#F6C5E8]/15 via-[#B8DFFF]/15 to-transparent',
    prerequisites: ['Basic JavaScript or Python'],
    requiredSoftware: ['Node.js', 'Postman or Bruno', 'MongoDB / PostgreSQL (or Supabase)', 'VS Code'],
    installationSteps: [
      'Install Node.js LTS.',
      'Initialize server project: `npm init -y`.',
      'Install core packages: `npm install express dotenv cors`.',
      'Install dev tools: `npm install -D tsx typescript @types/express`.',
      'Create `server.ts` and run `npx tsx server.ts`.'
    ],
    shortNotes: [
      {
        topic: 'Express JSON Middleware Requirement',
        keyTakeaway: 'Always add app.use(express.json()); BEFORE your API route definitions in Express.',
        essentialCodeOrCommand: 'const app = express();\napp.use(express.json()); // Essential for req.body parsing',
        proTip: 'Use cors() middleware to allow local frontend ports to call your Express backend.',
        pitfallToAvoid: 'Forgetting express.json() causes req.body to return undefined on POST requests!'
      }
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
    ],
    videoLectures: [
      {
        id: 'yt-back-1',
        title: 'Node.js & Express.js Full Course for Beginners',
        youtubeId: 'Oe421EPjeBE',
        youtubeUrl: 'https://www.youtube.com/watch?v=Oe421EPjeBE',
        channelName: 'freeCodeCamp.org',
        duration: '4 hours',
        level: 'Beginner',
        description: 'Build backend REST APIs with Node.js modules, Express routing, HTTP request handling, middleware, and environment config.',
        topicsCovered: ['Node.js Event Loop', 'Express Router', 'HTTP Verbs (GET, POST, PUT, DELETE)', 'Custom Middleware', 'JSON Body Parsing'],
        isPopular: true
      },
      {
        id: 'yt-back-2',
        title: 'PostgreSQL & SQL Database Design Masterclass',
        youtubeId: 'HXV3zeQKqGY',
        youtubeUrl: 'https://www.youtube.com/watch?v=HXV3zeQKqGY',
        channelName: 'Hussein Nasser',
        duration: '2 hours 15 mins',
        level: 'Intermediate',
        description: 'Master relational SQL database design, normalization, foreign keys, indexing performance, and ORM integration.',
        topicsCovered: ['SQL Queries & Joins', 'Database Schema Design', 'Foreign Keys & Constraints', 'B-Tree Indexing', 'ORM Integration (Drizzle/Prisma)']
      },
      {
        id: 'yt-back-3',
        title: 'Microservices Architecture & Production Security',
        youtubeId: '7S_tz1z_54A',
        youtubeUrl: 'https://www.youtube.com/watch?v=7S_tz1z_54A',
        channelName: 'Fireship',
        duration: '1 hour 40 mins',
        level: 'Advanced',
        description: 'Learn microservices architecture, JWT authentication, Docker containerization, WebSockets, and server deployment.',
        topicsCovered: ['JWT Bearer Tokens', 'Docker Containers & Compose', 'WebSocket Realtime Server', 'Rate Limiting & CORS', 'Cloud Server Deployment'],
        isPopular: true
      }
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
    shortNotes: [
      {
        topic: 'Preventing XSS Script Injections',
        keyTakeaway: 'Never render raw untrusted user input directly via innerHTML or unescaped HTML elements.',
        essentialCodeOrCommand: '// Safe DOM rendering:\nelement.textContent = userInput; // Escapes HTML tags',
        proTip: 'Always add `.env` to `.gitignore` before committing code to public GitHub repos.',
        pitfallToAvoid: 'Never push AWS or Gemini API secret keys to public repositories.'
      }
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
    ],
    videoLectures: [
      {
        id: 'yt-sec-1',
        title: 'Introduction to Cybersecurity & Ethical Hacking',
        youtubeId: '3Kq1MIfTWCE',
        youtubeUrl: 'https://www.youtube.com/watch?v=3Kq1MIfTWCE',
        channelName: 'freeCodeCamp.org',
        duration: '3 hours',
        level: 'Beginner',
        description: 'Learn security fundamentals, networking basics, OWASP Top 10 web vulnerabilities, hashing, encryption, and Linux CLI.',
        topicsCovered: ['Cybersecurity Fundamentals', 'OWASP Top 10 Overview', 'Symmetric & Asymmetric Encryption', 'Linux Terminal Basics', 'Password Security & Hashing'],
        isPopular: true
      },
      {
        id: 'yt-sec-2',
        title: 'Web Application Penetration Testing & Bug Bounty',
        youtubeId: 'bPVaOlJ6ln0',
        youtubeUrl: 'https://www.youtube.com/watch?v=bPVaOlJ6ln0',
        channelName: 'NetworkChuck',
        duration: '2 hours 30 mins',
        level: 'Intermediate',
        description: 'Hands-on web app security testing: SQL Injection (SQLi), Cross-Site Scripting (XSS), CSRF, and Burp Suite proxy configuration.',
        topicsCovered: ['Burp Suite Proxy Setup', 'SQL Injection Exploitation', 'Cross-Site Scripting (XSS)', 'Session Hijacking', 'Vulnerability Remediation']
      },
      {
        id: 'yt-sec-3',
        title: 'Network Traffic Analysis & Defense Masterclass',
        youtubeId: 'inWWhr5tnEA',
        youtubeUrl: 'https://www.youtube.com/watch?v=inWWhr5tnEA',
        channelName: 'David Bombal',
        duration: '3 hours 45 mins',
        level: 'Advanced',
        description: 'Analyze network packets with Wireshark, configure firewall rules, implement Zero Trust architecture, and draft incident response reports.',
        topicsCovered: ['Wireshark Packet Capture', 'TCP/IP Handshake Analysis', 'Firewalls & IDS/IPS', 'Zero Trust Architecture', 'Incident Response Playbooks'],
        isPopular: true
      }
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
    shortNotes: [
      {
        topic: 'Pandas DataFrame Headers Cleaning',
        keyTakeaway: 'Always strip trailing whitespace from CSV column headers before filtering or grouping data.',
        essentialCodeOrCommand: 'import pandas as pd\ndf = pd.read_csv("data.csv")\ndf.columns = df.columns.str.strip()',
        proTip: 'Enforce font-variant-numeric: tabular-nums in CSS for data table columns.',
        pitfallToAvoid: 'Never mix string and float data types inside the same numeric column.'
      }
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
    ],
    videoLectures: [
      {
        id: 'yt-ds-1',
        title: 'Data Science for Beginners - Full Python Course',
        youtubeId: 'ua-CiDNNj30',
        youtubeUrl: 'https://www.youtube.com/watch?v=ua-CiDNNj30',
        channelName: 'freeCodeCamp.org',
        duration: '5 hours',
        level: 'Beginner',
        description: 'Master the Python data stack: NumPy N-dimensional arrays, Pandas DataFrames, and Matplotlib data visualization.',
        topicsCovered: ['Python Data Stack Overview', 'NumPy Vectorized Operations', 'Pandas DataFrame Filtering', 'Matplotlib Plotting', 'Jupyter Notebook Setup'],
        isPopular: true
      },
      {
        id: 'yt-ds-2',
        title: 'Pandas Data Cleaning & Analysis Masterclass',
        youtubeId: 'GPVsHOlRBBI',
        youtubeUrl: 'https://www.youtube.com/watch?v=GPVsHOlRBBI',
        channelName: 'Keith Galli',
        duration: '2 hours 15 mins',
        level: 'Intermediate',
        description: 'Real-world data cleaning: handling missing values, string manipulation, Groupby aggregations, and merging complex datasets.',
        topicsCovered: ['Handling NaN Missing Data', 'String Parsing & Formatting', 'Groupby Aggregations', 'Merging & Joining DataFrames', 'Exporting CSV & Excel']
      },
      {
        id: 'yt-ds-3',
        title: 'Exploratory Data Analysis & Streamlit Interactive Apps',
        youtubeId: 'LHBE6Q9XlzI',
        youtubeUrl: 'https://www.youtube.com/watch?v=LHBE6Q9XlzI',
        channelName: 'Ken Jee',
        duration: '2 hours 40 mins',
        level: 'Advanced',
        description: 'Perform EDA with Seaborn statistical plots and turn raw data into interactive live web dashboards using Streamlit.',
        topicsCovered: ['Statistical Correlation Heatmaps', 'Seaborn Distribution Plots', 'Streamlit Web App Framework', 'Deploying Data Dashboards', 'Executive Summary Insights'],
        isPopular: true
      }
    ]
  }
];
