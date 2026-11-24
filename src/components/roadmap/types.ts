export type RoadmapLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface VerifiedResource {
  title: string;
  type: 'Official Docs' | 'Free Tutorial' | 'Video Lecture' | 'Practice Site' | 'GitHub Repo' | 'Project Idea';
  url: string;
  verified: boolean;
}

export interface RoadmapDailyTask {
  id: string;
  dayNumber: number;
  weekNumber: number;
  title: string;
  topics: string[];
  concepts: string[];
  practicalExercise: string;
  isRevision: boolean;
  estimatedMinutes: number;
  completed: boolean;
  completedAt?: string | null;
}

export interface RoadmapWeek {
  weekNumber: number;
  title: string;
  weeklyTarget: string;
  milestone: string;
  miniProject: string;
  resources: VerifiedResource[];
}

export interface SavedRoadmap {
  id: string;
  requestId: string;
  status: 'active' | 'paused';
  startedDate: string; // YYYY-MM-DD
  createdAt: number;
  updatedAt: number;
  streakDays: number;
  lastActivityDate?: string;
  title: string;
  subject: string;
  category: string;
  level: RoadmapLevel;
  learningObjective: string;
  goal: string;
  durationDays: number;
  dailyHours: number;
  learningStyle: string;
  estimatedCompletionDate: string;
  finalAssessment: {
    title: string;
    description: string;
    deliverables: string[];
  };
  weeks: RoadmapWeek[];
  dailyTasks: RoadmapDailyTask[];
}

export const ROADMAP_CATEGORIES: Array<{
  id: string;
  label: string;
  topics: string[];
}> = [
  {
    id: 'Programming',
    label: 'Programming',
    topics: [
      'Python',
      'C and C++',
      'Java',
      'JavaScript',
      'Web Development',
      'Full-Stack Web Development',
      'App Development',
      'Data Structures & Algorithms',
    ],
  },
  {
    id: 'AI & Technology',
    label: 'AI & Technology',
    topics: [
      'Artificial Intelligence',
      'Machine Learning',
      'Deep Learning',
      'Generative AI',
      'Data Science',
      'Cybersecurity',
      'Cloud Computing',
      'Blockchain',
    ],
  },
  {
    id: 'Academic Learning',
    label: 'Academic Learning',
    topics: [
      'Subject-Wise Study Plan',
      'Semester Preparation',
      'Exam Preparation',
      'Competitive Programming',
      'Technical Interview Preparation',
    ],
  },
  {
    id: 'Hackathon Preparation',
    label: 'Hackathon Prep',
    topics: [
      'Beginner Hackathon Preparation',
      'Full-Stack Development',
      'AI Project Development',
      'Team Preparation',
      'Project Building & Presentation',
    ],
  },
];

export const LEARNING_STYLES = [
  'Balanced (Concepts + Projects)',
  'Hands-On Project First',
  'Video Lectures & Guided Reading',
  'Practice Problems & Interview Drill',
];

export const CUSTOMIZE_PRESETS = [
  'Make my roadmap shorter',
  'Extend my learning duration',
  'Make it beginner-friendly',
  'Increase the difficulty',
  'Add more practical projects',
  'Include free learning resources',
  'Reduce daily study hours',
  'Focus more on interview preparation',
  'Add revision sessions',
];

export interface RoadmapStats {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  progressPercent: number;
  currentWeek: number;
  missedTasksCount: number;
  nextRevisionDay: number | null;
  upcomingMilestone: string;
}

export function computeRoadmapStats(roadmap: SavedRoadmap): RoadmapStats {
  const totalTasks = roadmap.dailyTasks.length;
  const completedTasks = roadmap.dailyTasks.filter((t) => t.completed).length;
  const pendingTasks = Math.max(0, totalTasks - completedTasks);
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const firstPending = roadmap.dailyTasks.find((t) => !t.completed);
  const currentWeek = firstPending
    ? firstPending.weekNumber
    : roadmap.weeks[roadmap.weeks.length - 1]?.weekNumber || 1;

  // Missed tasks: tasks whose scheduled day index is strictly before days elapsed since startedDate
  let missedTasksCount = 0;
  try {
    const startMs = new Date(`${roadmap.startedDate}T00:00:00`).getTime();
    const daysElapsed = Math.max(0, Math.floor((Date.now() - startMs) / 86_400_000));
    if (daysElapsed > 0) {
      missedTasksCount = roadmap.dailyTasks.filter(
        (t) => !t.completed && t.dayNumber <= daysElapsed
      ).length;
    }
  } catch {
    missedTasksCount = 0;
  }

  const nextRevision = roadmap.dailyTasks.find((t) => !t.completed && t.isRevision);
  const currentWeekObj = roadmap.weeks.find((w) => w.weekNumber === currentWeek);

  return {
    totalTasks,
    completedTasks,
    pendingTasks,
    progressPercent,
    currentWeek,
    missedTasksCount,
    nextRevisionDay: nextRevision ? nextRevision.dayNumber : null,
    upcomingMilestone: currentWeekObj?.milestone || roadmap.finalAssessment.title,
  };
}
