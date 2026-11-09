export type Level = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Exercise {
  id: string;
  title: string;
  description: string;
  initialCode: string;
  expectedOutput?: string;
  hint: string;
  solutionCode: string;
}

export interface MiniProject {
  id: string;
  title: string;
  description: string;
  difficulty: Level;
  estimatedTime: string;
  techStack: string[];
  steps: string[];
  starterCode?: string;
}

export interface CommonError {
  errorTitle: string;
  symptom: string;
  cause: string;
  solutionCode: string;
}

export interface ShortNote {
  topic: string;
  keyTakeaway: string;
  essentialCodeOrCommand: string;
  proTip: string;
  pitfallToAvoid: string;
}

export interface VideoLecture {
  id: string;
  title: string;
  youtubeId: string;
  youtubeUrl: string;
  channelName: string;
  duration: string;
  level: Level;
  description: string;
  topicsCovered: string[];
  thumbnailUrl?: string;
  isPopular?: boolean;
}

export interface Lesson {
  id: string;
  title: string;
  level: Level;
  duration: string;
  summary: string;
  contentMarkdown: string;
  prerequisites: string[];
  requiredTools: string[];
  installationGuide?: string;
  exercise?: Exercise;
  commonErrors?: CommonError[];
  shortNotes?: ShortNote[];
  videoLecture?: VideoLecture;
}

export interface LearningPath {
  id: string;
  title: string;
  slug: string;
  iconName: string;
  shortDesc: string;
  fullIntro: string;
  color: string;
  bgGradient: string;
  prerequisites: string[];
  requiredSoftware: string[];
  installationSteps: string[];
  lessons: Lesson[];
  miniProjects: MiniProject[];
  realWorldProjects: {
    title: string;
    description: string;
    features: string[];
    hackathonIdea: string;
  }[];
  commonErrors: CommonError[];
  resources: {
    name: string;
    url: string;
    type: 'Documentation' | 'Video' | 'Course' | 'Interactive';
  }[];
  shortNotes?: ShortNote[];
  videoLectures?: VideoLecture[];
}

export interface Hackathon {
  id: string;
  title: string;
  organizer: string;
  bannerGradient: string;
  startDate: string; // ISO format
  endDate: string;
  prizePool: string;
  participantsCount: number;
  tags: string[];
  mode: 'Online / Global' | 'Hybrid' | 'In-Person';
  description: string;
  eligibility: string;
  checklist: string[];
  link: string;
  featured?: boolean;
}

export interface TeamPost {
  id: string;
  hackathonId: string;
  hackathonTitle: string;
  teamName: string;
  creatorName: string;
  creatorRole: string;
  rolesNeeded: string[];
  description: string;
  contactHandle: string;
  createdAt: string;
}

export type ToolCategory =
  | 'AI-Powered Development Platforms'
  | 'Website Development'
  | 'App Development'
  | 'Backend & Database'
  | 'UI/UX Design'
  | 'Version Control & Collaboration'
  | 'Deployment & Hosting'
  | 'API & Testing Tools'
  | 'Game Development'
  | 'Data Science & Machine Learning';

export interface ComprehensivePlatformGuide {
  whatIsIt: string;
  developedBy: string;
  whyCreated: string;
  problemsSolved: string[];
  whatBeginnersCanBuild: string[];
  mainFeatures: string[];
  pricingPlans: { planName: string; price: string; details: string }[];
  systemRequirements: string;
  accountCreationGuide: string;
  setupTutorial: string[];
  howToUse: string;
  beginnerProjectTutorial: {
    title: string;
    description: string;
    steps: string[];
    outcome: string;
  };
  prosAndCons: {
    pros: string[];
    cons: string[];
  };
  alternatives: string[];
  latestUpdates: string;
}

export interface DevTool {
  id: string;
  name: string;
  category: ToolCategory;
  description: string;
  freeTierDetails: string;
  tags: string[];
  websiteUrl: string;
  quickSetupGuide: string;
  codeSnippet?: string;
  featured?: boolean;
  guide?: ComprehensivePlatformGuide;
}

export interface ShowcaseProject {
  id: string;
  title: string;
  author: string;
  tagline: string;
  description: string;
  techStack: string[];
  githubUrl: string;
  demoUrl?: string;
  likes: number;
  hackathonWinner?: string;
  createdAt: string;
}
