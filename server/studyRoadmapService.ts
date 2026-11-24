import { Type } from '@google/genai';
import {
  getGenAIClient,
  runWithTimeoutAndRetry,
} from './geminiHelpers.ts';
import {
  pickVerifiedResourcesForTopic,
  sanitizeResourceUrl,
  VerifiedResource,
} from './verifiedResources.ts';

export interface RoadmapRequestInput {
  subject: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  goal: string;
  dailyHours: number;
  durationDays: number;
  learningStyle: string;
  targetCompletionDate?: string;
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

export interface StructuredRoadmap {
  title: string;
  subject: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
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

const ROADMAP_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    learningObjective: { type: Type.STRING },
    finalAssessment: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        description: { type: Type.STRING },
        deliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['title', 'description', 'deliverables'],
    },
    weeks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          weekNumber: { type: Type.INTEGER },
          title: { type: Type.STRING },
          weeklyTarget: { type: Type.STRING },
          milestone: { type: Type.STRING },
          miniProject: { type: Type.STRING },
          resources: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                type: { type: Type.STRING },
                url: { type: Type.STRING },
              },
              required: ['title', 'type', 'url'],
            },
          },
        },
        required: ['weekNumber', 'title', 'weeklyTarget', 'milestone', 'miniProject', 'resources'],
      },
    },
    dailyTasks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          dayNumber: { type: Type.INTEGER },
          weekNumber: { type: Type.INTEGER },
          title: { type: Type.STRING },
          topics: { type: Type.ARRAY, items: { type: Type.STRING } },
          concepts: { type: Type.ARRAY, items: { type: Type.STRING } },
          practicalExercise: { type: Type.STRING },
          isRevision: { type: Type.BOOLEAN },
          estimatedMinutes: { type: Type.INTEGER },
        },
        required: [
          'dayNumber',
          'weekNumber',
          'title',
          'topics',
          'concepts',
          'practicalExercise',
          'isRevision',
          'estimatedMinutes',
        ],
      },
    },
  },
  required: ['title', 'learningObjective', 'finalAssessment', 'weeks', 'dailyTasks'],
};

function computeEstimatedCompletionDate(durationDays: number, targetDate?: string): string {
  if (targetDate && /^\d{4}-\d{2}-\d{2}$/.test(targetDate.trim())) {
    return targetDate.trim();
  }
  const d = new Date();
  d.setDate(d.getDate() + durationDays);
  return d.toISOString().slice(0, 10);
}

function normalizeRoadmapPayload(
  raw: any,
  input: RoadmapRequestInput,
  completedByDay?: Map<number, { completed: boolean; completedAt?: string | null }>
): StructuredRoadmap {
  const verifiedFallbacks = pickVerifiedResourcesForTopic(`${input.subject} ${input.category} ${input.goal}`);
  const expectedWeeks = Math.max(1, Math.ceil(input.durationDays / 7));

  const validTypes = new Set<VerifiedResource['type']>([
    'Official Docs',
    'Free Tutorial',
    'Video Lecture',
    'Practice Site',
    'GitHub Repo',
    'Project Idea',
  ]);

  const rawWeeks = Array.isArray(raw?.weeks) ? raw.weeks : [];
  if (rawWeeks.length === 0) {
    throw new Error('Generated roadmap did not contain weekly learning targets.');
  }

  const weeks: RoadmapWeek[] = rawWeeks.slice(0, Math.max(expectedWeeks + 1, 12)).map((w: any, idx: number) => {
    const rawRes = Array.isArray(w?.resources) ? w.resources : [];
    const safeRes: VerifiedResource[] = [];
    for (const r of rawRes) {
      const checked = sanitizeResourceUrl(String(r?.url || ''));
      if (checked.url && checked.verified) {
        safeRes.push({
          title: String(r?.title || 'Learning Resource').slice(0, 100),
          type: validTypes.has(r?.type) ? r.type : 'Free Tutorial',
          url: checked.url,
          verified: true,
        });
      }
    }
    if (safeRes.length < 2) {
      for (const fb of verifiedFallbacks) {
        if (!safeRes.some((s) => s.url === fb.url)) safeRes.push(fb);
        if (safeRes.length >= 3) break;
      }
    }

    return {
      weekNumber: Number(w?.weekNumber) > 0 ? Math.round(Number(w.weekNumber)) : idx + 1,
      title: String(w?.title || `Week ${idx + 1}`),
      weeklyTarget: String(w?.weeklyTarget || 'Build core understanding and complete exercises'),
      milestone: String(w?.milestone || `Week ${idx + 1} milestone check`),
      miniProject: String(w?.miniProject || 'Hands-on mini application'),
      resources: safeRes,
    };
  });

  const rawDays = Array.isArray(raw?.dailyTasks) ? raw.dailyTasks : [];
  if (rawDays.length === 0) {
    throw new Error('Generated roadmap did not contain daily study tasks.');
  }

  const maxMinutes = Math.max(30, Math.round(input.dailyHours * 60));
  const dailyTasks: RoadmapDailyTask[] = rawDays
    .slice(0, 90)
    .map((d: any, idx: number) => {
      const dayNum = Number(d?.dayNumber) > 0 ? Math.round(Number(d.dayNumber)) : idx + 1;
      const prevCompletion = completedByDay?.get(dayNum);
      return {
        id: `day-${dayNum}`,
        dayNumber: dayNum,
        weekNumber:
          Number(d?.weekNumber) > 0
            ? Math.min(weeks.length, Math.round(Number(d.weekNumber)))
            : Math.min(weeks.length, Math.ceil(dayNum / 7)),
        title: String(d?.title || `Day ${dayNum} Study Session`),
        topics: Array.isArray(d?.topics)
          ? d.topics.map((t: any) => String(t)).filter(Boolean).slice(0, 4)
          : [],
        concepts: Array.isArray(d?.concepts)
          ? d.concepts.map((c: any) => String(c)).filter(Boolean).slice(0, 4)
          : [],
        practicalExercise: String(d?.practicalExercise || 'Practice today’s concepts with code.'),
        isRevision: Boolean(d?.isRevision),
        estimatedMinutes: Math.min(
          maxMinutes,
          Math.max(20, Math.round(Number(d?.estimatedMinutes) || maxMinutes))
        ),
        completed: prevCompletion ? prevCompletion.completed : false,
        completedAt: prevCompletion ? prevCompletion.completedAt ?? null : null,
      };
    })
    .sort((a: RoadmapDailyTask, b: RoadmapDailyTask) => a.dayNumber - b.dayNumber);

  return {
    title: String(raw?.title || `${input.subject} ${input.durationDays}-Day Roadmap`),
    subject: input.subject,
    category: input.category,
    level: input.level,
    learningObjective: String(
      raw?.learningObjective || `Master ${input.subject} in ${input.durationDays} days to achieve: ${input.goal}`
    ),
    goal: input.goal,
    durationDays: dailyTasks.length,
    dailyHours: input.dailyHours,
    learningStyle: input.learningStyle,
    estimatedCompletionDate: computeEstimatedCompletionDate(dailyTasks.length, input.targetCompletionDate),
    finalAssessment: {
      title: String(raw?.finalAssessment?.title || `${input.subject} Capstone Assessment`),
      description: String(
        raw?.finalAssessment?.description || 'Demonstrate mastery with a complete end-to-end project.'
      ),
      deliverables: Array.isArray(raw?.finalAssessment?.deliverables)
        ? raw.finalAssessment.deliverables.map((x: any) => String(x)).filter(Boolean).slice(0, 5)
        : ['Working source repository', 'Documentation README', 'Self-test checklist'],
    },
    weeks,
    dailyTasks,
  };
}

export async function generateStructuredRoadmap(
  input: RoadmapRequestInput
): Promise<StructuredRoadmap> {
  const ai = getGenAIClient();
  if (!ai) {
    throw new Error('Gemini API key is not configured on the server.');
  }

  const verifiedResources = pickVerifiedResourcesForTopic(
    `${input.subject} ${input.category} ${input.goal}`
  );
  const resourceHint = verifiedResources
    .map((r) => `- ${r.title} (${r.type}): ${r.url}`)
    .join('\n');

  const weekCount = Math.max(1, Math.ceil(input.durationDays / 7));
  const dailyMinutes = Math.round(input.dailyHours * 60);

  const prompt = `Create a progressive, realistic, practical ${input.durationDays}-day learning roadmap.

Learner Profile:
- Subject / Technology: ${input.subject}
- Category: ${input.category}
- Current Knowledge Level: ${input.level}
- Learning Goal: ${input.goal}
- Available Study Time Per Day: ${input.dailyHours} hour(s) (~${dailyMinutes} minutes/day)
- Total Learning Duration: ${input.durationDays} days across ${weekCount} week(s)
- Preferred Learning Style: ${input.learningStyle}
${input.targetCompletionDate ? `- Target Completion Date: ${input.targetCompletionDate}` : ''}

Strict Requirements:
1. Produce EXACTLY ${input.durationDays} sequential entries in dailyTasks (dayNumber 1 through ${input.durationDays}), mapped cleanly into weekNumber 1 through ${weekCount}.
2. Keep daily workload realistic for ${dailyMinutes} minutes/day (concise, focused tasks; avoid overloading beginners).
3. Progress difficulty smoothly from fundamentals in Week 1 to intermediate concepts, mini-projects, and capstone readiness by the final week.
4. Schedule periodic revision & recap sessions (isRevision: true every ~6-7 days).
5. Keep text concise and crisp (1-2 topics, 1-2 key concepts, 1 concrete practical exercise per day) so all ${input.durationDays} days fit cleanly in JSON.
6. For week resources, ONLY use real official documentation / verified URLs from this list or exact well-known root domains (docs.python.org, developer.mozilla.org, react.dev, typescriptlang.org, nodejs.org, en.cppreference.com, dev.java, scikit-learn.org, pytorch.org, freecodecamp.org, leetcode.com, geeksforgeeks.org, roadmap.sh, github.com, kaggle.com, owasp.org):
${resourceHint}
7. Never invent fake deep URLs or claim unverified links exist.`;

  const response = await runWithTimeoutAndRetry(
    (model) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction:
            'You are a senior curriculum architect for computer science, engineering, and hackathons. Return strictly valid JSON matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: ROADMAP_SCHEMA,
        },
      }),
    { timeoutMs: 70000, maxRetries: 1 }
  );

  const rawText = (response.text || '').trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty roadmap response.');
  }

  let parsed: any;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('AI returned incomplete or invalid JSON for this roadmap. Please try again.');
  }

  return normalizeRoadmapPayload(parsed, input);
}

export async function customizeStructuredRoadmap(options: {
  roadmap: StructuredRoadmap;
  instruction: string;
}): Promise<StructuredRoadmap> {
  const ai = getGenAIClient();
  if (!ai) {
    throw new Error('Gemini API key is not configured on the server.');
  }

  const { roadmap, instruction } = options;
  const completedByDay = new Map<number, { completed: boolean; completedAt?: string | null }>();
  for (const t of roadmap.dailyTasks) {
    if (t.completed) {
      completedByDay.set(t.dayNumber, { completed: true, completedAt: t.completedAt });
    }
  }

  const completedDaysList = Array.from(completedByDay.keys()).sort((a, b) => a - b);

  // Detect requested duration/hours overrides from natural language or presets smoothly
  let nextDuration = roadmap.durationDays;
  const lowerInst = instruction.toLowerCase();
  if (/shorter|compress|condense/.test(lowerInst)) {
    nextDuration = Math.max(7, Math.round(roadmap.durationDays * 0.7));
  } else if (/extend|longer|more days/.test(lowerInst)) {
    nextDuration = Math.min(60, Math.round(roadmap.durationDays * 1.35));
  }
  nextDuration = Math.max(nextDuration, completedDaysList.length > 0 ? Math.max(...completedDaysList) : 1);

  const nextHours = /reduce daily|less.*hour|lighter/.test(lowerInst)
    ? Math.max(0.5, Number((roadmap.dailyHours * 0.75).toFixed(1)))
    : roadmap.dailyHours;

  const nextLevel: StructuredRoadmap['level'] = /beginner.?friendly|simpler|easier/.test(lowerInst)
    ? 'Beginner'
    : /increase.*difficulty|harder|advanced/.test(lowerInst)
      ? 'Advanced'
      : roadmap.level;

  const compactExistingSummary = {
    title: roadmap.title,
    subject: roadmap.subject,
    category: roadmap.category,
    level: roadmap.level,
    durationDays: roadmap.durationDays,
    weeks: roadmap.weeks.map((w) => ({
      weekNumber: w.weekNumber,
      title: w.title,
      weeklyTarget: w.weeklyTarget,
      miniProject: w.miniProject,
    })),
    sampleTasks: roadmap.dailyTasks.slice(0, 25).map((d) => ({
      dayNumber: d.dayNumber,
      title: d.title,
      completed: d.completed,
    })),
  };

  const verifiedResources = pickVerifiedResourcesForTopic(`${roadmap.subject} ${roadmap.category}`);

  const prompt = `Modify the existing learning roadmap based on the learner's customization request WITHOUT creating an unrelated curriculum.

Existing Roadmap Summary:
${JSON.stringify(compactExistingSummary)}

Completed Day Numbers to Preserve Unchanged Where Possible: ${
    completedDaysList.length > 0 ? completedDaysList.join(', ') : 'None yet'
  }

User Modification Request:
"${instruction}"

Updated Constraints:
- Target Duration: ${nextDuration} days (${Math.max(1, Math.ceil(nextDuration / 7))} weeks)
- Daily Hours: ${nextHours}h/day
- Difficulty Level: ${nextLevel}

Verified Resources You May Reference:
${verifiedResources.map((r) => `- ${r.title} (${r.type}): ${r.url}`).join('\n')}

Return the complete updated roadmap JSON with EXACTLY ${nextDuration} dailyTasks preserving the progression of completed days.`;

  const response = await runWithTimeoutAndRetry(
    (model) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction:
            'You are a curriculum customization engine. Modify the existing roadmap cleanly according to the user request while keeping earlier completed milestones coherent. Return strictly valid JSON matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: ROADMAP_SCHEMA,
        },
      }),
    { timeoutMs: 70000, maxRetries: 1 }
  );

  const rawText = (response.text || '').trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty customization response.');
  }

  let parsed: any;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('AI returned malformed JSON while customizing the roadmap. Please try again.');
  }

  return normalizeRoadmapPayload(
    parsed,
    {
      subject: roadmap.subject,
      category: roadmap.category,
      level: nextLevel,
      goal: roadmap.goal,
      dailyHours: nextHours,
      durationDays: nextDuration,
      learningStyle: roadmap.learningStyle,
      targetCompletionDate: roadmap.estimatedCompletionDate,
    },
    completedByDay
  );
}
