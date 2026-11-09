import { DevTool } from '../types';

export const COMPREHENSIVE_DEV_TOOLS: DevTool[] = [
  // A. AI-POWERED DEVELOPMENT PLATFORMS
  {
    id: 'ai-antigravity',
    name: 'Google Antigravity',
    category: 'AI-Powered Development Platforms',
    description: 'Autonomous multi-agent development environment that turns natural language instructions into complete full-stack web and mobile apps.',
    freeTierDetails: 'Free tier with generous quota during developer preview.',
    tags: ['AI Agent', 'Autonomous Coding', 'Full-Stack', 'Google AI'],
    websiteUrl: 'https://antigravity.google.com',
    quickSetupGuide: 'Install Google Antigravity extension or standalone client, authenticate with Google account, select model (Gemini 3.8 Flash or Gemini 4 Argon), and prompt your project goals.',
    codeSnippet: `antigravity create "Build a real-time hackathon team finder app with React, Tailwind and Express"`,
    featured: true,
    guide: {
      whatIsIt: 'Google Antigravity is an autonomous multi-agent development environment built by Google. It allows developers to describe application requirements in natural language and automatically generates, tests, and refines full-stack code.',
      developedBy: 'Google AI Studio & Google Labs Division',
      whyCreated: 'Created to eliminate mechanical boilerplate and allow developers to focus on high-level architecture, user experience, and domain problem solving.',
      problemsSolved: [
        'Eliminates hours of manual boilerplate configuration.',
        'Prevents syntax and import errors through self-correcting agent loops.',
        'Generates full-stack code across frontend, Express backend, and databases.'
      ],
      whatBeginnersCanBuild: [
        'SaaS Dashboards with real-time data',
        'AI Chatbots and Document Summarizers',
        'Hackathon MVP Apps in under 30 minutes',
        'Responsive Mobile-first Web Apps'
      ],
      mainFeatures: [
        'Autonomous multi-agent planning and execution loop',
        'Gemini 3.8 Flash & Gemini 4 Argon model integration',
        'Automated live terminal command execution and error self-healing',
        'Built-in browser preview with interactive element selector'
      ],
      pricingPlans: [
        { planName: 'Developer Preview Free', price: '$0/mo', details: 'Access to Gemini 3.8 Flash with generous daily request caps.' },
        { planName: 'Pro Tier', price: '$20/user/mo', details: 'Priority access to Gemini 4 Argon, infinite background workspace agents.' }
      ],
      systemRequirements: 'Modern web browser (Chrome, Edge, Firefox) or VS Code extension host.',
      accountCreationGuide: 'Navigate to antigravity.google.com, click "Sign in with Google", accept developer terms, and launch your first workspace agent.',
      setupTutorial: [
        'Open Google Antigravity in browser or VS Code.',
        'Select target framework (React + Express or Next.js).',
        'Configure workspace permissions and Gemini API Key in Secrets.',
        'Type your prompt in natural language and hit "Generate Workspace".',
        'Review planned file modifications and test running application.'
      ],
      howToUse: 'Type high-level product goals into the agent prompt bar. Review file diffs before saving. Use the built-in browser inspector to click UI elements and instruct the agent to make surgical edits.',
      beginnerProjectTutorial: {
        title: 'Build a Live Hackathon Leaderboard App',
        description: 'Create a full-stack leaderboard app with real-time upvoting and judge scoring.',
        steps: [
          'Prompt Antigravity: "Build a hackathon leaderboard app with React and Express."',
          'Review the generated file structure (`/server.ts`, `/src/App.tsx`).',
          'Test interactive upvote button and add sample hackathon projects.',
          'Click "Deploy" to publish to Cloud Run in one click.'
        ],
        outcome: 'A live full-stack web app running on a public Cloud Run URL!'
      },
      prosAndCons: {
        pros: ['Extremely fast MVP creation', 'Native Gemini 3.8 Flash integration', 'Self-healing build loop'],
        cons: ['Requires active internet connection', 'Complex edge cases benefit from code review']
      },
      alternatives: ['Bolt.new', 'Cursor', 'Windsurf', 'Lovable'],
      latestUpdates: 'Added support for Gemini 4 Argon reasoning models and automatic database schema migration.'
    }
  },
  {
    id: 'ai-aistudio',
    name: 'Google AI Studio',
    category: 'AI-Powered Development Platforms',
    description: 'Prototyping environment for developers to experiment with Gemini models, system instructions, structured JSON, and API keys.',
    freeTierDetails: 'Generous free tier for prototyping and API key generation.',
    tags: ['Gemini API', 'Prompting', 'Multimodal', 'SDK'],
    websiteUrl: 'https://aistudio.google.com',
    quickSetupGuide: 'Sign in to Google AI Studio, click "Get API key", select or create a Cloud project, and copy your GEMINI_API_KEY into environment variables.',
    codeSnippet: `import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const response = await ai.models.generateContent({
  model: "gemini-3.8-flash",
  contents: "Explain code bug in 2 sentences"
});`,
    featured: true,
    guide: {
      whatIsIt: 'Google AI Studio is a web-based developer workspace for building, testing, and fine-tuning prompts using Google Gemini models.',
      developedBy: 'Google DeepMind & Google Cloud',
      whyCreated: 'To provide a fast, friction-free playground for developers to test LLM capabilities before writing production code.',
      problemsSolved: [
        'Instant testing of system prompts and temperature settings.',
        'One-click API key generation.',
        'Exporting working code snippets in TypeScript, Python, and Curl.'
      ],
      whatBeginnersCanBuild: [
        'AI Customer Support Chatbots',
        'Multimodal Vision Image Analyzers',
        'Automated Text Summarizers and Translation Tools'
      ],
      mainFeatures: [
        'Chat, Freeform, and Structured Prompt modes',
        'JSON Schema enforcement with responseMimeType: "application/json"',
        'Multimodal file uploads (images, audio, video, PDFs)',
        'Model selection: Gemini 3.8 Flash, Gemini 4 Argon, Gemini Flash Lite'
      ],
      pricingPlans: [
        { planName: 'Free Tier', price: '$0/mo', details: '15 RPM / 1 million TPM free cap for Gemini 3.8 Flash.' },
        { planName: 'Pay-as-you-go', price: 'Usage based', details: 'Scaled production pricing via Google Cloud Vertex AI.' }
      ],
      systemRequirements: 'Web browser with Google account.',
      accountCreationGuide: 'Go to aistudio.google.com, sign in with Google, accept developer agreement, and click "Get API Key".',
      setupTutorial: [
        'Go to aistudio.google.com.',
        'Click "Create New Prompt".',
        'Add a System Instruction (e.g., "You are a code reviewer").',
        'Test input prompt and evaluate output.',
        'Click "Get Code" and copy the Node.js `@google/genai` snippet.'
      ],
      howToUse: 'Craft system instructions in the left panel, add sample user messages, test output, and copy the auto-generated code into your Express backend server.',
      beginnerProjectTutorial: {
        title: 'Multimodal Image Analysis API',
        description: 'Build an API route that accepts receipt photos and extracts total amounts.',
        steps: [
          'Create a Structured Prompt in Google AI Studio.',
          'Set response schema to JSON format.',
          'Test uploading sample image.',
          'Export code to Node.js backend.'
        ],
        outcome: 'Working AI vision parser endpoint.'
      },
      prosAndCons: {
        pros: ['Free API key', 'Zero setup playground', 'Clean code export'],
        cons: ['Free tier queries logged for quality improvements']
      },
      alternatives: ['OpenAI Playground', 'Anthropic Console'],
      latestUpdates: 'Added support for Gemini 3.8 Flash and live streaming JSON responses.'
    }
  },
  {
    id: 'ai-cursor',
    name: 'Cursor',
    category: 'AI-Powered Development Platforms',
    description: 'AI-first code editor built as a fork of VS Code with codebase indexing, inline multi-file editing (Composer), and terminal AI.',
    freeTierDetails: 'Hobby plan: 2 weeks free trial + 2000 completions/mo.',
    tags: ['AI IDE', 'VS Code Fork', 'Composer', 'Codebase Index'],
    websiteUrl: 'https://cursor.com',
    quickSetupGuide: 'Download Cursor app for Mac/Windows/Linux, import your VS Code extensions in one click, press Cmd+K for inline edit or Cmd+I for Composer multi-file edit.',
    codeSnippet: `Cmd + K  -> Inline AI edit in current file
Cmd + I  -> Composer multi-file creation & refactoring
Cmd + L  -> AI Chat sidebar with codebase context`,
    featured: true,
    guide: {
      whatIsIt: 'Cursor is an AI-powered code editor built on top of VS Code that deeply indexes local codebases for intelligent code generation.',
      developedBy: 'Anysphere (Backed by OpenAI)',
      whyCreated: 'Created to rebuild the code editor from scratch around AI models rather than treating AI as a side panel plugin.',
      problemsSolved: [
        'Edits multiple files simultaneously across large projects.',
        'Understands complex multi-file repo relationships through semantic search.',
        'Fixes terminal compilation errors with one click.'
      ],
      whatBeginnersCanBuild: [
        'Full-stack Web Applications',
        'Complex React component systems',
        'Backend APIs with database schemas'
      ],
      mainFeatures: [
        'Composer multi-file editor',
        'Full codebase indexing with vector embeddings',
        'Terminal AI error diagnostic button',
        'Model selection (Claude 3.5 Sonnet, GPT-4o, Cursor Small)'
      ],
      pricingPlans: [
        { planName: 'Hobby Free', price: '$0/mo', details: 'Includes 2,000 completions and 50 slow premium requests.' },
        { planName: 'Pro', price: '$20/mo', details: '500 fast premium requests per month + unlimited slow requests.' }
      ],
      systemRequirements: 'macOS 10.15+, Windows 10/11, or Linux.',
      accountCreationGuide: 'Download installer from cursor.com, open app, sign up with GitHub/Google, and click "Import VS Code Extensions".',
      setupTutorial: [
        'Download and install Cursor.',
        'Open your project folder.',
        'Wait 30 seconds for local codebase indexing.',
        'Press Cmd+I to open Composer and prompt multi-file edits.'
      ],
      howToUse: 'Use Cmd+K on highlighted code to refactor inline. Use Cmd+I to generate new components across multiple files.',
      beginnerProjectTutorial: {
        title: 'Create a Tailwind Dashboard in Cursor',
        description: 'Use Composer to create a multi-component dashboard in under 5 minutes.',
        steps: [
          'Open empty project folder in Cursor.',
          'Press Cmd+I and type: "Create a React + Tailwind dashboard with header, sidebar, and chart cards."',
          'Click Accept All on generated files.'
        ],
        outcome: 'Complete React component directory created automatically.'
      },
      prosAndCons: {
        pros: ['Familiar VS Code interface', 'Fast Composer multi-file edits', 'Great codebase indexing'],
        cons: ['Requires Pro subscription for heavy daily usage']
      },
      alternatives: ['Windsurf', 'GitHub Copilot Workspace', 'Google Antigravity'],
      latestUpdates: 'Introduced Agent Mode with terminal command execution.'
    }
  },
  {
    id: 'ai-bolt',
    name: 'Bolt.new',
    category: 'AI-Powered Development Platforms',
    description: 'Browser-based AI web development agent powered by WebContainers that installs packages, runs servers, and deploys full-stack apps.',
    freeTierDetails: 'Free plan: 150,000 tokens/day.',
    tags: ['WebContainers', 'In-Browser IDE', 'Full-Stack Agent'],
    websiteUrl: 'https://bolt.new',
    quickSetupGuide: 'Go to bolt.new, type your application prompt, wait as WebContainer boots Node.js in the browser, review live preview, and deploy to Netlify.',
    codeSnippet: `Prompt Bolt.new: "Build a real-time collaborative whiteboarding app with React, Lucide Icons and Tailwind CSS"`,
    featured: true,
    guide: {
      whatIsIt: 'Bolt.new is an in-browser AI development platform created by StackBlitz that uses WebContainers to execute Node.js directly inside browser memory.',
      developedBy: 'StackBlitz',
      whyCreated: 'To enable full-stack development with live terminal execution and package installation without needing local environment setup.',
      problemsSolved: [
        'Eliminates local environment setup headaches.',
        'Executes terminal commands and installs npm packages in browser memory.',
        'Provides instant live iframe preview.'
      ],
      whatBeginnersCanBuild: ['Full-stack Web Apps', 'Interactive Tools', 'API Integration Demos'],
      mainFeatures: ['WebContainers in-browser Node.js runtime', 'Instant Netlify deployment', 'Package auto-installer'],
      pricingPlans: [
        { planName: 'Free', price: '$0/mo', details: '150K daily tokens.' },
        { planName: 'Pro', price: '$20/mo', details: '10 million monthly tokens + GitHub syncing.' }
      ],
      systemRequirements: 'Web browser (Chrome/Edge recommended).',
      accountCreationGuide: 'Go to bolt.new and sign in with GitHub.',
      setupTutorial: ['Visit site', 'Type prompt', 'Watch WebContainer build project', 'Deploy to Netlify.'],
      howToUse: 'Prompt product requirements into chat sidebar, test live app in preview pane, click Deploy.',
      beginnerProjectTutorial: {
        title: 'Quiz Master App',
        description: 'Build an interactive quiz app with score tracking.',
        steps: ['Prompt Bolt.new', 'Test quiz logic', 'Click Deploy.'],
        outcome: 'Live published quiz app.'
      },
      prosAndCons: { pros: ['No local setup required', 'Runs full Node.js in browser', 'Instant deploy'], cons: ['Token limits on free plan'] },
      alternatives: ['Lovable', 'v0', 'Replit AI'],
      latestUpdates: 'Added GitHub repository export and multi-agent refactoring.'
    }
  },
  {
    id: 'ai-v0',
    name: 'v0 by Vercel',
    category: 'AI-Powered Development Platforms',
    description: 'Generative UI platform by Vercel that converts natural language text prompts into production-ready React component code styled with Tailwind CSS and Shadcn UI.',
    freeTierDetails: '200 free credits per month.',
    tags: ['Generative UI', 'Shadcn UI', 'React Components', 'Vercel'],
    websiteUrl: 'https://v0.dev',
    quickSetupGuide: 'Go to v0.dev, type a prompt describing your desired UI card or full page layout, select design variations, and copy the React + Tailwind code snippet.',
    codeSnippet: `npx v0 add 3g8Hk9m`,
    featured: false,
    guide: {
      whatIsIt: 'v0 is a generative UI tool created by Vercel that generates clean React components using Tailwind CSS and Radix/Shadcn primitives.',
      developedBy: 'Vercel',
      whyCreated: 'To streamline frontend design prototyping by translating text prompts directly into clean TypeScript component code.',
      problemsSolved: ['Slow frontend prototyping', 'Inconsistent CSS design systems', 'Complex UI component markup'],
      whatBeginnersCanBuild: ['SaaS Landing Pages', 'Dashboard UI components', 'Form steps', 'Pricing tables'],
      mainFeatures: ['Generates clean React JSX + Tailwind CSS', 'Interactive preview variations', 'CLI integration with `npx v0 add`'],
      pricingPlans: [
        { planName: 'Free', price: '$0/mo', details: '200 credits monthly.' },
        { planName: 'Premium', price: '$20/mo', details: '5,000 monthly credits + private generations.' }
      ],
      systemRequirements: 'Web browser.',
      accountCreationGuide: 'Sign in with Vercel account at v0.dev.',
      setupTutorial: ['Visit v0.dev', 'Type UI prompt', 'Refine design visually', 'Copy code or run CLI command.'],
      howToUse: 'Type UI component descriptions into prompt bar, iterate on generated variations, and click Code to copy JSX.',
      beginnerProjectTutorial: {
        title: 'Pricing Table Component',
        description: 'Generate a 3-tier pricing card group.',
        steps: ['Prompt: "3-tier pricing cards with annual toggle"', 'Select best visual variation', 'Copy React code into App.tsx'],
        outcome: 'Production-ready pricing component.'
      },
      prosAndCons: { pros: ['Extremely high aesthetic quality', 'Uses Tailwind CSS', 'CLI integration'], cons: ['Focused on UI rather than backend logic'] },
      alternatives: ['Lovable', 'Bolt.new', 'Figma AI'],
      latestUpdates: 'Figma to v0 design export integration.'
    }
  },

  // B. WEBSITE DEVELOPMENT
  {
    id: 'web-vscode',
    name: 'Visual Studio Code',
    category: 'Website Development',
    description: 'The world’s most popular open-source code editor featuring rich extension ecosystem, integrated terminal, and Git integration.',
    freeTierDetails: '100% Free and open source.',
    tags: ['IDE', 'Code Editor', 'Open Source', 'Microsoft'],
    websiteUrl: 'https://code.visualstudio.com',
    quickSetupGuide: 'Download installer from code.visualstudio.com, launch VS Code, install extensions (Prettier, Tailwind CSS Intellisense, ESLint, GitLens).',
    codeSnippet: `code .`,
    featured: true,
    guide: {
      whatIsIt: 'VS Code is a lightweight source code editor developed by Microsoft that runs on desktop.',
      developedBy: 'Microsoft',
      whyCreated: 'To provide a fast, cross-platform, customizable text editor with built-in debugging and git support.',
      problemsSolved: ['Slow, heavy IDEs', 'Fragmented editing environments', 'Lack of extension standards'],
      whatBeginnersCanBuild: ['Any website, app, script or game'],
      mainFeatures: ['IntelliSense code completion', 'Integrated terminal', 'Built-in Git control', 'Extensive Marketplace'],
      pricingPlans: [{ planName: 'Free', price: '$0', details: 'Free forever for personal and commercial use.' }],
      systemRequirements: 'Windows, macOS, or Linux.',
      accountCreationGuide: 'No account required. Download and run directly.',
      setupTutorial: ['Download from site', 'Install recommended extension pack', 'Open workspace folder'],
      howToUse: 'Open project folder, edit code, open terminal via Ctrl+` or Cmd+`, run dev scripts.',
      beginnerProjectTutorial: {
        title: 'HTML & CSS Portfolio',
        description: 'Build a basic responsive personal website.',
        steps: ['Create index.html', 'Add Tailwind script', 'Open with Live Server extension.'],
        outcome: 'Personal portfolio running locally.'
      },
      prosAndCons: { pros: ['Huge extension ecosystem', 'Fast and stable', 'Free'], cons: ['Requires plugin setup for full stack'] },
      alternatives: ['Cursor', 'WebStorm', 'Sublime Text'],
      latestUpdates: 'Integrated GitHub Copilot Chat side-panel support.'
    }
  },
  {
    id: 'web-react',
    name: 'React.js',
    category: 'Website Development',
    description: 'Declarative component-based JavaScript library for building responsive web user interfaces.',
    freeTierDetails: '100% Free Open Source (MIT License).',
    tags: ['Frontend Library', 'UI', 'Components', 'Meta'],
    websiteUrl: 'https://react.dev',
    quickSetupGuide: 'Run `npm create vite@latest my-app -- --template react-ts`, `cd my-app`, `npm install`, and `npm run dev`.',
    codeSnippet: `import { useState } from 'react';
export function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>;
}`,
    featured: true,
    guide: {
      whatIsIt: 'React is a JavaScript library for building user interfaces using reusable components and declarative state.',
      developedBy: 'Meta (Facebook) and open-source community',
      whyCreated: 'To solve complex DOM state updates efficiently using Virtual DOM diffing.',
      problemsSolved: ['Spaghetti jQuery code', 'Manual DOM manipulation', 'Unpredictable UI state'],
      whatBeginnersCanBuild: ['Web applications', 'Interactive dashboards', 'Single Page Applications (SPAs)'],
      mainFeatures: ['Virtual DOM', 'JSX syntax', 'React Hooks (useState, useEffect)', 'Component architecture'],
      pricingPlans: [{ planName: 'Free', price: '$0', details: 'Open source under MIT license.' }],
      systemRequirements: 'Node.js 18+ installed.',
      accountCreationGuide: 'No account needed. Install via npm.',
      setupTutorial: ['Install Node.js', 'Run `npm create vite@latest`', 'Run `npm run dev`'],
      howToUse: 'Create functional components returning JSX and manage dynamic data using hooks.',
      beginnerProjectTutorial: {
        title: 'Todo & Habit Tracker',
        description: 'Create an interactive stateful list.',
        steps: ['Create state array', 'Map items to JSX cards', 'Add form submit handler.'],
        outcome: 'Working React web application.'
      },
      prosAndCons: { pros: ['Largest web ecosystem', 'High job demand', 'Reusable components'], cons: ['Fast-evolving ecosystem'] },
      alternatives: ['Vue.js', 'Svelte', 'Angular'],
      latestUpdates: 'React 19 featuring Server Actions and Actions hooks.'
    }
  },
  {
    id: 'web-nextjs',
    name: 'Next.js',
    category: 'Website Development',
    description: 'The React framework for full-stack web applications featuring Server Components, App Router, SSR, and API routes.',
    freeTierDetails: '100% Free Open Source.',
    tags: ['Full-Stack', 'Server Components', 'SSR', 'Vercel'],
    websiteUrl: 'https://nextjs.org',
    quickSetupGuide: 'Run `npx create-next-app@latest my-next-app`, navigate to directory `cd my-next-app`, and run `npm run dev`.',
    codeSnippet: `// app/page.tsx
export default function Home() {
  return <h1>Welcome to Next.js App Router!</h1>;
}`,
    featured: true,
    guide: {
      whatIsIt: 'Next.js is a full-stack React framework created by Vercel that provides file-based routing, server-side rendering (SSR), and server actions.',
      developedBy: 'Vercel',
      whyCreated: 'To eliminate complex webpack configurations and provide built-in SSR, SEO optimization, and API routing for React apps.',
      problemsSolved: ['Poor SEO on client-only SPAs', 'Complex routing setup', 'Separate frontend and backend repositories'],
      whatBeginnersCanBuild: ['E-commerce stores', 'SaaS web platforms', 'Blogs & Documentation hubs'],
      mainFeatures: ['App Router (`/app` directory)', 'React Server Components (RSC)', 'Server Actions', 'Built-in Image & Font optimization'],
      pricingPlans: [{ planName: 'Free Framework', price: '$0', details: 'Open source under MIT.' }],
      systemRequirements: 'Node.js 18.17+ installed.',
      accountCreationGuide: 'No account required to build locally.',
      setupTutorial: ['Open terminal', 'Run `npx create-next-app@latest`', 'Run `npm run dev`'],
      howToUse: 'Add folders and `page.tsx` files in `/app` directory to automatically create new URL routes.',
      beginnerProjectTutorial: {
        title: 'Full-Stack Blog with Next.js App Router',
        description: 'Create a blog with dynamic routes and API handlers.',
        steps: ['Create `/app/posts/[slug]/page.tsx`', 'Fetch post data inside server component', 'Render markdown content'],
        outcome: 'SEO-optimized full-stack web application.'
      },
      prosAndCons: { pros: ['Exceptional SEO & speed', 'Full-stack in one repo', 'Vercel integration'], cons: ['Learning curve for App Router caching'] },
      alternatives: ['Remix', 'Gatsby', 'Vite + Express'],
      latestUpdates: 'Next.js 15 introducing Turbopack for superfast local dev builds.'
    }
  },

  // C. APP DEVELOPMENT
  {
    id: 'app-flutter',
    name: 'Flutter',
    category: 'App Development',
    description: 'Google’s open-source UI toolkit for compiling native iOS, Android, Web, and Desktop applications from a single Dart codebase.',
    freeTierDetails: '100% Free Open Source.',
    tags: ['Mobile SDK', 'Cross-Platform', 'Dart', 'Google'],
    websiteUrl: 'https://flutter.dev',
    quickSetupGuide: 'Download Flutter SDK, run `flutter doctor` in terminal, install Flutter extension in VS Code/Android Studio, and run `flutter create my_app`.',
    codeSnippet: `import 'package:flutter/material.dart';
void main() => runApp(MaterialApp(
  home: Scaffold(body: Center(child: Text('Hello Hackathon!'))),
));`,
    featured: true,
    guide: {
      whatIsIt: 'Flutter is a cross-platform framework created by Google that renders UI via its own Impeller graphics engine.',
      developedBy: 'Google',
      whyCreated: 'To allow developers to build pixel-perfect native apps for mobile, web, and desktop without writing separate Swift/Kotlin codebases.',
      problemsSolved: ['Maintaining two separate iOS and Android codebases', 'UI inconsistencies across devices'],
      whatBeginnersCanBuild: ['Mobile iOS/Android apps', 'Desktop tools', 'Web dashboard apps'],
      mainFeatures: ['Stateful Hot Reload', 'Widget-based UI tree', 'High-performance graphics engine'],
      pricingPlans: [{ planName: 'Free', price: '$0', details: 'Open source BSD license.' }],
      systemRequirements: 'macOS, Windows, or Linux with Android Studio or Xcode.',
      accountCreationGuide: 'Download Flutter SDK from flutter.dev.',
      setupTutorial: ['Unzip SDK', 'Add to system PATH', 'Run `flutter doctor`'],
      howToUse: 'Write Dart widget trees in VS Code, connect emulator or physical device, press Hot Reload.',
      beginnerProjectTutorial: {
        title: 'Campus Food Rescue Mobile App',
        description: 'Build a 2-screen Flutter app showing local food donations.',
        steps: ['Create MaterialApp', 'Build ListView of cards', 'Add detail view transition.'],
        outcome: 'Native mobile app running on phone.'
      },
      prosAndCons: { pros: ['Single codebase', 'Pixel-perfect UI control', 'Fast Hot Reload'], cons: ['Larger APK bundle size'] },
      alternatives: ['React Native', 'Expo', 'Kotlin Multiplatform'],
      latestUpdates: 'Impeller rendering engine enabled by default for high 60fps animations.'
    }
  },
  {
    id: 'app-expo',
    name: 'Expo & React Native',
    category: 'App Development',
    description: 'Framework and ecosystem for React Native that lets developers build cross-platform mobile apps for iOS and Android using JavaScript and TypeScript.',
    freeTierDetails: 'Free Tier for local builds and Expo Go app testing.',
    tags: ['React Native', 'Mobile Apps', 'Expo Go', 'iOS/Android'],
    websiteUrl: 'https://expo.dev',
    quickSetupGuide: 'Run `npx create-expo-app MyMobileApp`, run `npx expo start`, and scan the terminal QR code with the Expo Go app on your mobile phone.',
    codeSnippet: `import { Text, View } from 'react-native';
export default function App() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Hello Hackathon Buddy Mobile!</Text>
    </View>
  );
}`,
    featured: true,
    guide: {
      whatIsIt: 'Expo is an open-source framework built around React Native that provides tools, native APIs, and cloud services for mobile development.',
      developedBy: '650 Industries Inc. (Expo Team)',
      whyCreated: 'To simplify React Native development by removing the need for Xcode or Android Studio setup during early prototyping.',
      problemsSolved: ['Complex native mobile compilation setup', 'Difficulty testing iOS apps without Mac hardware'],
      whatBeginnersCanBuild: ['iOS & Android Apps', 'Location-based GPS trackers', 'Mobile Camera & QR Scanner apps'],
      mainFeatures: ['Expo Go physical device testing', 'Expo Router (file-based navigation)', 'Access to device Camera, GPS, Push Notifications'],
      pricingPlans: [
        { planName: 'Free', price: '$0/mo', details: 'Unlimited local builds + Expo Go access.' },
        { planName: 'EAS Production', price: '$29/mo', details: 'Cloud native iOS/Android IPA and APK builds.' }
      ],
      systemRequirements: 'Node.js 18+ and smartphone with Expo Go app.',
      accountCreationGuide: 'Sign up at expo.dev.',
      setupTutorial: ['Install Expo Go on phone', 'Run `npx create-expo-app MyMobileApp`', 'Scan QR code in terminal.'],
      howToUse: 'Write React Native components; changes instantly sync to your physical phone via hot reloading over WiFi.',
      beginnerProjectTutorial: {
        title: 'Mobile QR Code Scanner App',
        description: 'Build a mobile app that scans event badges.',
        steps: ['Install `expo-camera`', 'Use `<CameraView>` component', 'Display scanned payload alert.'],
        outcome: 'Live mobile scanner app running on physical phone.'
      },
      prosAndCons: { pros: ['No Xcode/Mac needed for initial testing', 'Uses familiar React syntax', 'Huge plugin ecosystem'], cons: ['Native C++ plugins require custom dev client'] },
      alternatives: ['Flutter', 'FlutterFlow', 'Native iOS (Swift)'],
      latestUpdates: 'Expo Router v3 introducing server actions and universal web rendering.'
    }
  },

  // D. BACKEND & DATABASE
  {
    id: 'db-supabase',
    name: 'Supabase',
    category: 'Backend & Database',
    description: 'Open-source Firebase alternative providing instant PostgreSQL database, Authentication, Real-time WebSockets, and Edge Functions.',
    freeTierDetails: 'Free Tier: 2 active databases, 500MB storage, 50k monthly active users.',
    tags: ['PostgreSQL', 'Auth', 'Real-time', 'Open Source'],
    websiteUrl: 'https://supabase.com',
    quickSetupGuide: 'Create project at supabase.com, copy Project URL & anon key, install `@supabase/supabase-js`, and query data.',
    codeSnippet: `import { createClient } from '@supabase/supabase-js';
const supabase = createClient('https://xyz.supabase.co', 'YOUR_ANON_KEY');
const { data } = await supabase.from('hackathons').select('*');`,
    featured: true,
    guide: {
      whatIsIt: 'Supabase is a Backend-as-a-Service (BaaS) built on top of relational PostgreSQL.',
      developedBy: 'Supabase Inc.',
      whyCreated: 'To give developers an open-source Firebase alternative with full SQL query power.',
      problemsSolved: ['NoSQL query limitations', 'Complex auth backend setups', 'Vendor lock-in'],
      whatBeginnersCanBuild: ['User authentication systems', 'Real-time chat backends', 'Relational database web apps'],
      mainFeatures: ['PostgreSQL DB with Row Level Security', 'Built-in Auth (Email, OAuth, Magic Links)', 'Real-time table subscriptions', 'Auto-generated REST APIs'],
      pricingPlans: [
        { planName: 'Free', price: '$0/mo', details: '2 projects, 500MB DB, 50K MAU.' },
        { planName: 'Pro', price: '$25/mo', details: '8GB DB, 100K MAU, daily backups.' }
      ],
      systemRequirements: 'Web browser or Node.js environment.',
      accountCreationGuide: 'Sign up with GitHub account at supabase.com.',
      setupTutorial: ['Create new Supabase project', 'Create table in Table Editor', 'Copy API credentials into `.env`.'],
      howToUse: 'Use Table Editor GUI to create database columns and `@supabase/supabase-js` client in frontend/backend.',
      beginnerProjectTutorial: {
        title: 'Real-time Chat App Backend',
        description: 'Store messages and subscribe to real-time additions.',
        steps: ['Create `messages` table', 'Enable Row Level Security', 'Subscribe using `supabase.channel()`.'],
        outcome: 'Real-time chat persistence.'
      },
      prosAndCons: { pros: ['Full PostgreSQL power', 'Generous free tier', 'Great dashboard GUI'], cons: ['Pauses free projects after 1 week inactivity'] },
      alternatives: ['Firebase', 'Appwrite', 'Convex'],
      latestUpdates: 'Vector embeddings support for AI RAG applications (`pgvector`).'
    }
  },
  {
    id: 'db-firebase',
    name: 'Google Firebase',
    category: 'Backend & Database',
    description: 'Comprehensive backend platform by Google offering Firestore NoSQL database, Firebase Auth, Cloud Storage, and Hosting.',
    freeTierDetails: 'Spark Free Plan with generous daily read/write limits.',
    tags: ['NoSQL', 'Firestore', 'Google Cloud', 'BaaS'],
    websiteUrl: 'https://firebase.google.com',
    quickSetupGuide: 'Create Firebase project in console, enable Firestore and Auth, copy SDK config object, and initialize `firebase/app`.',
    codeSnippet: `import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";
const db = getFirestore(initializeApp(firebaseConfig));
const snapshot = await getDocs(collection(db, "users"));`,
    featured: true,
    guide: {
      whatIsIt: 'Firebase is Google’s app development platform that helps developers build, launch, and monitor full-stack mobile and web apps.',
      developedBy: 'Google',
      whyCreated: 'To allow developers to focus on building frontend user experiences without managing backend servers or infrastructure.',
      problemsSolved: ['Server provisioning', 'Scaling real-time syncing', 'User authentication infrastructure'],
      whatBeginnersCanBuild: ['Real-time mobile apps', 'Collaborative document tools', 'OAuth sign-in web applications'],
      mainFeatures: ['Cloud Firestore NoSQL database', 'Firebase Authentication', 'Cloud Storage for media files', 'Security Rules'],
      pricingPlans: [
        { planName: 'Spark Free Plan', price: '$0/mo', details: '1GB storage, 50K daily Firestore reads, 20K writes.' },
        { planName: 'Blaze Pay-as-you-go', price: 'Scaled usage', details: 'Pay only for resources used beyond free limits.' }
      ],
      systemRequirements: 'Web browser or mobile SDK.',
      accountCreationGuide: 'Sign in with Google account at console.firebase.google.com.',
      setupTutorial: ['Create Firebase project', 'Add Web or Android app', 'Copy config keys into code.'],
      howToUse: 'Import Firebase JS SDK to store JSON documents in Firestore and handle Google OAuth login.',
      beginnerProjectTutorial: {
        title: 'User Login & Profile App',
        description: 'Add Google Sign-In button and store profile data.',
        steps: ['Enable Google Auth in Firebase Console', 'Call `signInWithPopup(auth, provider)`', 'Save user doc to Firestore.'],
        outcome: 'Secure authentication system.'
      },
      prosAndCons: { pros: ['Instant setup', 'Seamless Google OAuth', 'Real-time synchronization'], cons: ['NoSQL queries can be trickier than relational SQL'] },
      alternatives: ['Supabase', 'Appwrite', 'AWS Amplify'],
      latestUpdates: 'Firebase Data Connect integration with Cloud SQL PostgreSQL.'
    }
  },

  // E. UI/UX DESIGN
  {
    id: 'design-figma',
    name: 'Figma',
    category: 'UI/UX Design',
    description: 'The industry-standard collaborative vector design, wireframing, and interactive prototyping tool for web and mobile software.',
    freeTierDetails: 'Starter Plan: Free for 3 Figma files and unlimited collaborators.',
    tags: ['Design', 'UI/UX', 'Wireframing', 'Prototypes'],
    websiteUrl: 'https://figma.com',
    quickSetupGuide: 'Sign up at figma.com, create a frame (press `F` and pick 1440px Desktop or iPhone 15), use Auto Layout (`Shift + A`), and share link with developers.',
    codeSnippet: `Figma Keyboard Shortcuts:
F        -> Draw Frame container
Shift+A  -> Apply Auto Layout flexbox rules
T        -> Add Text element
Option+Drag -> Duplicate layer`,
    featured: true,
    guide: {
      whatIsIt: 'Figma is a cloud-based design and prototyping tool that enables real-time collaboration between UI designers and software developers.',
      developedBy: 'Figma Inc.',
      whyCreated: 'To replace legacy desktop design software with browser-based collaborative vector design.',
      problemsSolved: ['Disconnected developer handoffs', 'Version control confusion in design files', 'Static mockups with no responsive rules'],
      whatBeginnersCanBuild: ['Website wireframes', 'Mobile app prototypes', 'Design systems & color palettes', 'Hackathon pitch presentation slides'],
      mainFeatures: ['Real-time multi-user editing', 'Auto Layout flexbox alignment', 'Component variants and variables', 'Dev Mode code inspector'],
      pricingPlans: [
        { planName: 'Starter Free', price: '$0/mo', details: '3 draft files, unlimited draft collaborators.' },
        { planName: 'Professional', price: '$12/editor/mo', details: 'Unlimited files, shared team libraries, Dev Mode.' }
      ],
      systemRequirements: 'Web browser or Figma Desktop app (Mac/Windows).',
      accountCreationGuide: 'Sign up for free at figma.com using email or Google.',
      setupTutorial: ['Create new file', 'Select Desktop frame preset', 'Use Auto Layout to stack text and buttons', 'Click Share.'],
      howToUse: 'Design visual components on canvas, configure Auto Layout padding, test interactive prototype click flows, inspect CSS in Dev Mode.',
      beginnerProjectTutorial: {
        title: 'Design a Hackathon App Hero Section',
        description: 'Create a responsive hero banner layout in Figma.',
        steps: ['Create 1440px frame', 'Add Auto Layout horizontal navigation bar', 'Add hero text lockup and primary CTA button.'],
        outcome: 'Developer-ready design mockup.'
      },
      prosAndCons: { pros: ['Industry standard', 'Real-time collaboration', 'Dev Mode CSS inspector'], cons: ['Free tier limits to 3 project files'] },
      alternatives: ['Penpot', 'Adobe XD', 'Canva'],
      latestUpdates: 'Figma AI auto-layer naming and text generation tools.'
    }
  },

  // F. VERSION CONTROL & COLLABORATION
  {
    id: 'git-github',
    name: 'GitHub',
    category: 'Version Control & Collaboration',
    description: 'The world’s largest hosting platform for software code repositories, version control with Git, automated CI/CD workflows, and issue tracking.',
    freeTierDetails: 'Free Plan: Unlimited public & private repositories with 2,000 Action minutes/mo.',
    tags: ['Git', 'Version Control', 'Repositories', 'Open Source'],
    websiteUrl: 'https://github.com',
    quickSetupGuide: 'Create account on github.com, install Git CLI, run `git init`, `git add .`, `git commit -m "Initial commit"`, and `git push -u origin main`.',
    codeSnippet: `git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/username/my-repo.git
git branch -M main
git push -u origin main`,
    featured: true,
    guide: {
      whatIsIt: 'GitHub is a cloud platform for storing, tracking, and collaborating on Git source code repositories.',
      developedBy: 'Microsoft (Acquired in 2018)',
      whyCreated: 'To make sharing open-source code and collaborating on Git branches easy and accessible worldwide.',
      problemsSolved: ['Losing code history', 'Merge conflicts in team projects', 'Difficulty sharing code with hackathon judges'],
      whatBeginnersCanBuild: ['Public developer portfolios', 'Open-source libraries', 'Automated CI/CD pipelines'],
      mainFeatures: ['Git repository hosting', 'GitHub Actions CI/CD automation', 'Pull Requests & Code Reviews', 'Issue tracking & Projects'],
      pricingPlans: [
        { planName: 'Free', price: '$0/mo', details: 'Unlimited repositories, 2,000 free GitHub Actions build minutes.' },
        { planName: 'Team', price: '$4/user/mo', details: 'Protected branches, draft pull requests, 3,000 build minutes.' }
      ],
      systemRequirements: 'Git CLI and web browser.',
      accountCreationGuide: 'Sign up at github.com with email address.',
      setupTutorial: ['Install Git on computer', 'Create new repository on GitHub', 'Run `git push` command in project terminal.'],
      howToUse: 'Commit changes locally with `git commit`, push to remote with `git push`, submit repository link for hackathon judging.',
      beginnerProjectTutorial: {
        title: 'Publish Open-Source Repository with README',
        description: 'Push your hackathon code to GitHub with a clean README.',
        steps: ['Create `README.md` file', 'Run `git commit`', 'Push to GitHub and verify public page.'],
        outcome: 'Professional public GitHub project link.'
      },
      prosAndCons: { pros: ['Essential for every software developer job', 'Free repository hosting', 'Huge open-source community'], cons: ['Requires learning basic Git terminal commands'] },
      alternatives: ['GitLab', 'Bitbucket', 'Codeberg'],
      latestUpdates: 'GitHub Copilot Workspace natural language PR builder.'
    }
  },

  // H. API & TESTING TOOLS
  {
    id: 'api-postman',
    name: 'Postman',
    category: 'API & Testing Tools',
    description: 'API development, testing, and documentation environment for inspecting REST, GraphQL, and WebSocket HTTP request payloads.',
    freeTierDetails: 'Free Plan: Desktop client & up to 3 team collaborators.',
    tags: ['API Testing', 'REST', 'GraphQL', 'HTTP Debugging'],
    websiteUrl: 'https://postman.com',
    quickSetupGuide: 'Download Postman Desktop app, create a new HTTP Request, choose method (GET, POST, PUT), paste API URL, add JSON body, and click "Send".',
    codeSnippet: `GET http://localhost:3000/api/hackathons
Headers: Content-Type: application/json
Body (JSON): { "topic": "AI Solutions" }`,
    featured: false,
    guide: {
      whatIsIt: 'Postman is an API platform for developers to design, test, document, and debug application backend endpoints.',
      developedBy: 'Postman Inc.',
      whyCreated: 'To replace manual cURL terminal scripts with a visual graphical interface for sending API requests.',
      problemsSolved: ['Unclear API payload errors', 'Manual header formatting', 'Difficulty testing backend endpoints before building frontend UI'],
      whatBeginnersCanBuild: ['API test suites', 'Mock servers', 'API documentation collections'],
      mainFeatures: ['Visual HTTP Request builder', 'Environment variables (`{{baseUrl}}`)', 'Automated Javascript test assertions', 'API Collection export'],
      pricingPlans: [
        { planName: 'Free', price: '$0/mo', details: 'Full API desktop client + 3 team workspace members.' },
        { planName: 'Basic', price: '$14/user/mo', details: 'Unlimited team collection sharing and mock servers.' }
      ],
      systemRequirements: 'Windows, macOS, or Linux desktop.',
      accountCreationGuide: 'Download app at postman.com/downloads and sign in.',
      setupTutorial: ['Launch Postman', 'Click "+" for new tab', 'Type `http://localhost:3000/api/gemini/chat`', 'Select POST and click Send.'],
      howToUse: 'Test backend endpoints independently from frontend code to verify JSON responses and status codes (200 OK, 400 Bad Request, 500 Error).',
      beginnerProjectTutorial: {
        title: 'Test Express API Endpoints in Postman',
        description: 'Verify your Express server JSON response before connecting React UI.',
        steps: ['Start Express server locally', 'Send POST request in Postman with sample JSON payload', 'Verify 200 OK status.'],
        outcome: 'Verified working backend API endpoint.'
      },
      prosAndCons: { pros: ['Essential for backend development', 'Clean GUI', 'Generates client code snippets'], cons: ['Desktop app can use significant RAM'] },
      alternatives: ['Insomnia', 'Bruno', 'Swagger UI'],
      latestUpdates: 'Postman AI assistant (Postbot) for auto-generating test assertions.'
    }
  },

  // I. GAME DEVELOPMENT
  {
    id: 'game-unity',
    name: 'Unity',
    category: 'Game Development',
    description: 'Real-time 2D, 3D, VR, and AR game engine used by indie developers and AAA game studios to create cross-platform interactive experiences.',
    freeTierDetails: 'Unity Personal Edition: Free for indie developers under $100K revenue.',
    tags: ['Game Engine', '3D', '2D', 'C#', 'AR/VR'],
    websiteUrl: 'https://unity.com',
    quickSetupGuide: 'Install Unity Hub from unity.com, download Unity LTS version, create a new 2D or 3D project, and open C# scripts in VS Code.',
    codeSnippet: `using UnityEngine;

public class PlayerController : MonoBehaviour {
    public float speed = 5.0f;
    void Update() {
        float move = Input.GetAxis("Horizontal") * speed * Time.deltaTime;
        transform.Translate(move, 0, 0);
    }
}`,
    featured: true,
    guide: {
      whatIsIt: 'Unity is a cross-platform real-time 3D game engine and development suite for building 2D/3D games, VR simulations, and interactive experiences.',
      developedBy: 'Unity Technologies',
      whyCreated: 'To democratize game development by giving indie creators professional 3D rendering and physics tools.',
      problemsSolved: ['Building custom rendering engines from scratch', 'Physics calculation complexities', 'Cross-platform mobile & console porting'],
      whatBeginnersCanBuild: ['2D Platformer games', '3D Space shooters', 'VR interactive experiences', 'Game Jam 24H prototypes'],
      mainFeatures: ['Visual Scene Editor', 'RigidBody Physics Engine', 'C# scripting integration', 'Unity Asset Store (3D models & sound)'],
      pricingPlans: [
        { planName: 'Unity Personal Free', price: '$0/yr', details: 'Full engine features for creators with under $100K revenue.' },
        { planName: 'Unity Pro', price: '$2,040/yr', details: 'For professional game studios requiring priority support.' }
      ],
      systemRequirements: 'Windows 10/11 or macOS with dedicated GPU.',
      accountCreationGuide: 'Download Unity Hub from unity.com and sign up for a free Unity ID.',
      setupTutorial: ['Install Unity Hub', 'Install recommended LTS Editor version', 'Create 2D/3D project preset', 'Press Play to test scene.'],
      howToUse: 'Arrange 3D models and sprites in the Scene View, attach C# scripts to GameObjects to control movement, and click Build WebGL to publish online.',
      beginnerProjectTutorial: {
        title: 'Build a 2D Ball Bounce Game',
        description: 'Create a 2D physics scene with keyboard controls.',
        steps: ['Create 2D Circle Sprite', 'Add RigidBody2D component', 'Attach PlayerController script to move left/right.'],
        outcome: 'Playable 2D game prototype.'
      },
      prosAndCons: { pros: ['Huge Asset Store', 'Massive tutorial library', 'Cross-platform export to WebGL, iOS, PC'], cons: ['Installation size can exceed 10GB'] },
      alternatives: ['Godot Engine', 'Unreal Engine', 'Phaser 3'],
      latestUpdates: 'Unity 6 engine release with enhanced WebGL performance and GPU resident drawer.'
    }
  },

  // J. DATA SCIENCE & MACHINE LEARNING
  {
    id: 'ds-colab',
    name: 'Google Colab',
    category: 'Data Science & Machine Learning',
    description: 'Hosted Jupyter notebook environment by Google offering free cloud GPU/TPU acceleration directly in the browser.',
    freeTierDetails: 'Free Tier with access to Cloud T4 GPUs.',
    tags: ['Jupyter', 'Python', 'Free GPU', 'Machine Learning'],
    websiteUrl: 'https://colab.research.google.com',
    quickSetupGuide: 'Go to colab.research.google.com, click "New Notebook", change runtime to T4 GPU (Runtime > Change runtime type), and run Python code cells with Shift+Enter.',
    codeSnippet: `# Check GPU allocation in Google Colab:
!nvidia-smi

import torch
print("PyTorch CUDA Available:", torch.cuda.is_available())`,
    featured: true,
    guide: {
      whatIsIt: 'Google Colab (Colaboratory) is a hosted Jupyter notebook service that allows developers to write and execute Python code through the browser with free cloud GPU access.',
      developedBy: 'Google Research',
      whyCreated: 'To democratize AI research and data science education by providing free high-performance GPU hardware to anyone with a browser.',
      problemsSolved: ['Expensive local GPU hardware requirements', 'Difficult Python library dependency installation', 'Sharing data science code with teammates'],
      whatBeginnersCanBuild: ['Machine learning classification models', 'PyTorch deep learning networks', 'Data visualization dashboards', 'Gemini API prompt experiments'],
      mainFeatures: ['Free cloud T4 GPU acceleration', 'Pre-installed Pandas, PyTorch, TensorFlow, OpenCV libraries', 'Google Drive integration', 'Interactive cell execution'],
      pricingPlans: [
        { planName: 'Colab Free', price: '$0/mo', details: 'Free access to Cloud T4 GPUs with session timeouts.' },
        { planName: 'Colab Pro', price: '$9.99/mo', details: 'Higher-tier A100 GPUs, background execution, longer timeouts.' }
      ],
      systemRequirements: 'Web browser and Google account.',
      accountCreationGuide: 'Open colab.research.google.com and sign in with Google.',
      setupTutorial: ['Open website', 'Click "New Notebook"', 'Select Runtime > Change runtime type > T4 GPU', 'Press Shift+Enter to run Python cell.'],
      howToUse: 'Write Python code in executable blocks (cells), visualize charts with Matplotlib, train ML models using PyTorch, and share public notebook links.',
      beginnerProjectTutorial: {
        title: 'Train an Image Classifier in Colab',
        description: 'Train a simple AI model to classify flower images using PyTorch.',
        steps: ['Select T4 GPU Runtime', 'Import torchvision dataset', 'Run 5 training epochs and plot accuracy chart.'],
        outcome: 'Trained Machine Learning model running in the cloud.'
      },
      prosAndCons: { pros: ['Free T4 GPU acceleration', 'Zero local installation needed', 'Easy sharing via link'], cons: ['Session disconnects after inactivity'] },
      alternatives: ['Kaggle Notebooks', 'JupyterLab', 'Deepnote'],
      latestUpdates: 'Integrated AI coding assistant cell completions.'
    }
  }
];
