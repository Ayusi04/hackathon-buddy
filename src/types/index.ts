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

export type TechCategory = 
  | 'Hackathons & Competitions' 
  | 'Technology Workshops' 
  | 'Conferences & Tech Summits' 
  | 'College Fest Tech Events';

export type InstitutionCategory =
  | 'Government Engineering Colleges'
  | 'Private Engineering Colleges'
  | 'WBJEE Participating Colleges'
  | 'State Universities'
  | 'Private Universities'
  | 'Central & National Institutions'
  | 'Autonomous & Specialized Institutions';

export type EligibilityScope =
  | 'Open to All Colleges'
  | 'Open to All Universities'
  | 'Restricted to Home Campus'
  | 'Open to School Students'
  | 'Open to Professionals';

export interface WBInstitution {
  id: string;
  name: string;
  shortName: string;
  category: InstitutionCategory;
  city: string;
  district: string;
  website: string;
  establishedYear: number;
  logoBadge: string;
  description: string;
  upcomingEventsCount: number;
  followedCount: number;
  isWbjee: boolean;
  isGovernment: boolean;
  popularTechFests?: string[];
}

export type EventDateStatus =
  | 'closing-soon'  // 🔴 Registration Closing Soon (< 48h)
  | 'open'          // 🟢 Registration Open
  | 'upcoming'      // 🟡 Upcoming Event
  | 'not-open'      // 🔵 Registration Not Yet Open
  | 'ongoing'       // 🟣 Ongoing Event (Live Today)
  | 'completed'     // ⚫ Event Completed
  | 'unannounced';  // ⚪ Dates Not Announced

export interface EventScheduleDetails {
  announcementDate?: string;
  registrationOpenDate?: string;
  registrationClosingDate?: string;
  shortlistingDate?: string;
  startDate?: string;
  endDate?: string;
  eventTiming?: string;
  reportingTime?: string;
  venueAddress?: string;
  onlineJoiningTime?: string;
  statusBadge?: EventDateStatus;
  statusLabel?: string;
}

export interface WBEvent {
  id: string;
  title: string;
  institutionId: string;
  institutionName: string;
  institutionCategory: InstitutionCategory;
  city: string;
  district: string;
  eventType: 'Technical Event' | 'Technology Workshop' | 'Academic & Professional' | 'Hackathon' | 'College Fest';
  subCategory: string; // e.g., 'Robotics', 'AWS Cloud', 'AI/ML', 'Coding Challenge', 'Cybersecurity'
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  announcementDate?: string;
  registrationOpenDate?: string;
  shortlistingDate?: string;
  eventTiming?: string;
  reportingTime?: string;
  onlineJoiningTime?: string;
  statusOverride?: EventDateStatus;
  mode: 'Online' | 'In-Person' | 'Hybrid';
  fee: string; // e.g., 'Free Registration' or '₹100 / Team'
  eligibilityScope: EligibilityScope;
  eligibilityText: string;
  officialRegLink: string;
  officialAnnouncementUrl: string;
  sourceVerification: {
    isVerified: boolean;
    lastVerifiedDate: string; // e.g. '2026-11-08'
    sourceName: string; // e.g. 'Official JU FETSU Portal'
  };
  description: string;
  checklist: string[];
  prizes?: string;
  isPopular?: boolean;
}

export interface Hackathon {
  id: string;
  title: string;
  organizer: string;
  institution?: string;
  institutionType?: 'University' | 'College/Inter-College' | 'IIT/NIT/IIIT' | 'Government' | 'Corporate';
  city?: string;
  state?: string;
  venue?: string;
  distanceKm?: number;
  coordinates?: { lat: number; lng: number };
  bannerGradient: string;
  startDate: string; // ISO format
  endDate: string;
  registrationDeadline: string; // ISO format
  announcementDate?: string;
  registrationOpenDate?: string;
  shortlistingDate?: string;
  eventTiming?: string;
  reportingTime?: string;
  onlineJoiningTime?: string;
  statusOverride?: EventDateStatus;
  prizePool: string;
  participantsCount: number;
  tags: string[];
  mode: 'Online / Global' | 'Hybrid' | 'In-Person';
  description: string;
  eligibility: string;
  checklist: string[];
  link: string;
  featured?: boolean;
  isNearMe?: boolean;
  isIndiaSpotlight?: boolean;
  badgeText?: string;
  eventType?: TechCategory;
  workshopHost?: string;
  speakerName?: string;
  entryFee?: string;
}

export interface TechEvent extends Hackathon {}

export interface HackathonReminder {
  id: string;
  hackathonId: string;
  hackathonTitle: string;
  registrationDeadline: string;
  remindTiming: '24h' | '3d' | '1w' | 'custom';
  reminderDate: string;
  deliveryMethod: 'in-app' | 'browser' | 'email';
  userEmail?: string;
  createdAt: string;
  isTriggered?: boolean;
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
