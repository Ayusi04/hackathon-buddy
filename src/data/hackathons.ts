import { Hackathon, TeamPost } from '../types';

// Future ISO dates for real live countdowns
const now = new Date();
const addDays = (days: number) => new Date(now.getTime() + days * 86400000).toISOString();

export const HACKATHONS: Hackathon[] = [
  {
    id: 'h-1',
    title: 'Global AI & Agentic Builders Summit 2026',
    organizer: 'Google Cloud & AI Studio Community',
    bannerGradient: 'from-blue-600 via-indigo-600 to-purple-700',
    startDate: addDays(4),
    endDate: addDays(7),
    prizePool: '$25,000 in Cash & GCP Credits',
    participantsCount: 3840,
    tags: ['AI & ML', 'Gemini API', 'Agents', 'Full-Stack'],
    mode: 'Online / Global',
    description: 'Build groundbreaking agentic applications, multimodal AI assistants, or developer tools using the Gemini 3.8 Flash SDK.',
    eligibility: 'Open to all students, beginners, and global developers.',
    checklist: [
      'Working web application hosted with public URL',
      'Integration with Gemini API on backend',
      '2-minute YouTube demo video walkthrough',
      'Public GitHub repository with README'
    ],
    link: 'https://aistudio.google.com',
    featured: true
  },
  {
    id: 'h-2',
    title: 'EcoTech & Sustainability Sprint 2026',
    organizer: 'Green Code Initiative',
    bannerGradient: 'from-emerald-600 via-teal-600 to-cyan-700',
    startDate: addDays(12),
    endDate: addDays(15),
    prizePool: '$15,000 + Accelerator Mentorship',
    participantsCount: 1920,
    tags: ['Sustainability', 'Web Dev', 'IoT', 'Data Science'],
    mode: 'Online / Global',
    description: 'Develop technical solutions tackling carbon footprint reduction, clean energy grids, or wildlife conservation monitoring.',
    eligibility: 'College & High School students worldwide.',
    checklist: [
      'Interactive prototype or simulation',
      'Data visualization of environmental impact',
      'Pitch presentation slide deck'
    ],
    link: 'https://devpost.com',
    featured: true
  },
  {
    id: 'h-3',
    title: 'Mobile App Derby: NextGen iOS & Android',
    organizer: 'Mobile Dev Alliance',
    bannerGradient: 'from-purple-600 via-pink-600 to-rose-700',
    startDate: addDays(18),
    endDate: addDays(21),
    prizePool: '$12,000 Prize Pool',
    participantsCount: 1450,
    tags: ['App Dev', 'React Native', 'Flutter', 'UI/UX'],
    mode: 'Online / Global',
    description: 'Create mobile apps that solve daily student productivity, mental health, or local campus community challenges.',
    eligibility: 'All mobile developers.',
    checklist: [
      'APK or TestFlight build link',
      'Screen recording of app on physical device',
      'Source code repo link'
    ],
    link: 'https://hackerearth.com',
    featured: false
  },
  {
    id: 'h-4',
    title: 'Web3 & Decentralized Hack Clash',
    organizer: 'Open Web Foundation',
    bannerGradient: 'from-cyan-600 via-blue-600 to-indigo-800',
    startDate: addDays(25),
    endDate: addDays(28),
    prizePool: '$20,000 in Bounties',
    participantsCount: 2200,
    tags: ['Cybersecurity', 'Backend', 'Web Dev', 'APIs'],
    mode: 'Online / Global',
    description: 'Build secure, decentralized identity, verifiable credential badges, or encrypted chat apps.',
    eligibility: 'Global developers.',
    checklist: [
      'Deployed web app',
      'Smart contract or backend security audit report',
      'Pitch deck'
    ],
    link: 'https://ethglobal.com',
    featured: false
  },
  {
    id: 'h-5',
    title: 'Student Game Jam 24H Challenge',
    organizer: 'Indie Game Creators',
    bannerGradient: 'from-amber-600 via-orange-600 to-red-700',
    startDate: addDays(8),
    endDate: addDays(9),
    prizePool: '$8,000 + Steam Publishing Support',
    participantsCount: 980,
    tags: ['Game Dev', 'HTML5 Canvas', '2D Art', 'Audio'],
    mode: 'Online / Global',
    description: 'Design and build an indie game from scratch within 24 hours around a mystery secret theme.',
    eligibility: 'Beginners & solo creators welcome.',
    checklist: [
      'Playable Web Browser game link (itch.io or Vercel)',
      'Original audio/sprite assets listing',
      'Game mechanics overview paragraph'
    ],
    link: 'https://itch.io',
    featured: true
  }
];

export const INITIAL_TEAM_POSTS: TeamPost[] = [
  {
    id: 'tp-1',
    hackathonId: 'h-1',
    hackathonTitle: 'Global AI & Agentic Builders Summit 2026',
    teamName: 'NeuralCrafters',
    creatorName: 'Aarav Sharma',
    creatorRole: 'Full-Stack Developer',
    rolesNeeded: ['AI/ML Engineer (Gemini API)', 'UI/UX Designer'],
    description: 'We are building an AI-powered automated study assistant that generates flashcards and quizzes from PDF lecture notes. Looking for someone passionate about AI prompt engineering!',
    contactHandle: '@aarav_dev on Discord',
    createdAt: '2 hours ago'
  },
  {
    id: 'tp-2',
    hackathonId: 'h-1',
    hackathonTitle: 'Global AI & Agentic Builders Summit 2026',
    teamName: 'CyberPulse',
    creatorName: 'Elena Rostova',
    creatorRole: 'Backend & Security Lead',
    rolesNeeded: ['Frontend React Wizard', 'Pitch Deck Specialist'],
    description: 'Building a real-time cybersecurity monitoring dashboard with Gemini automated vulnerability explanations. Prototype is 50% complete!',
    contactHandle: 'elena.rostova@gmail.com',
    createdAt: '5 hours ago'
  },
  {
    id: 'tp-3',
    hackathonId: 'h-2',
    hackathonTitle: 'EcoTech & Sustainability Sprint 2026',
    teamName: 'GreenByte',
    creatorName: 'Marcus Chen',
    creatorRole: 'Data Scientist',
    rolesNeeded: ['Frontend Developer', 'Mobile App Dev'],
    description: 'Analyzing urban food waste data to create a local food rescue donation app. Need a frontend designer to make the app look stunning!',
    contactHandle: '@marcus_green on Discord',
    createdAt: '1 day ago'
  }
];
