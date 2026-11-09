import { ShowcaseProject } from '../types';

export const SHOWCASE_PROJECTS: ShowcaseProject[] = [
  {
    id: 'sp-1',
    title: 'EcoPulse — AI Carbon Footprint Tracker',
    author: 'Team EcoTech (Stanford & MIT)',
    tagline: 'Snap photos of grocery receipts to calculate real-time carbon offsets with Gemini 3.8 Flash.',
    description: 'EcoPulse uses multimodal AI vision to parse receipt line items, cross-reference environmental impact databases, and suggest eco-friendly alternative local brands.',
    techStack: ['React', 'Tailwind CSS', 'Node.js', 'Gemini API', 'Recharts'],
    githubUrl: 'https://github.com/example/ecopulse',
    demoUrl: 'https://ecopulse-demo.vercel.app',
    likes: 142,
    hackathonWinner: '🏆 1st Place — EcoTech Sprint 2026',
    createdAt: '3 days ago'
  },
  {
    id: 'sp-2',
    title: 'CodeScribe — Automated PR & Pitch Generator',
    author: 'Priya Patel (IIT Delhi)',
    tagline: 'Translates messy hackathon git commits into judge-ready pitch decks and architecture diagrams.',
    description: 'CodeScribe analyzes git diffs, automatically generates README documentation, creates visual architecture flows, and formats a 60-second pitch script.',
    techStack: ['TypeScript', 'Express', 'Gemini API', 'Lucide Icons'],
    githubUrl: 'https://github.com/example/codescribe',
    demoUrl: 'https://codescribe.dev',
    likes: 98,
    hackathonWinner: '🥈 2nd Place — Global AI Builders Summit',
    createdAt: '1 week ago'
  },
  {
    id: 'sp-3',
    title: 'CampusBuddy — Accessibility Navigation App',
    author: 'Team Inclusivity (University of Waterloo)',
    tagline: 'Wheelchair-friendly real-time indoor campus route navigation with voice alerts.',
    description: 'Provides accessible step-free route guidance across university buildings using crowdsourced sensor data and audio guidance.',
    techStack: ['React Native', 'Expo', 'Node.js', 'WebSockets'],
    githubUrl: 'https://github.com/example/campusbuddy',
    demoUrl: 'https://campusbuddy.app',
    likes: 76,
    hackathonWinner: '🥉 Best Social Impact Award',
    createdAt: '2 weeks ago'
  }
];
