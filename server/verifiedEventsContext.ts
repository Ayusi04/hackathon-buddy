import { TECH_EVENTS } from '../src/data/hackathons.ts';
import { WB_EVENTS } from '../src/data/wbInstitutions.ts';

export type MentorMode = 'mentor' | 'code' | 'project' | 'learn';

export function getVerifiedEventsDigest(): string {
  const techLines = TECH_EVENTS.slice(0, 16).map((ev) => {
    const start = ev.startDate ? ev.startDate.slice(0, 10) : 'TBA';
    const deadline = ev.registrationDeadline ? ev.registrationDeadline.slice(0, 10) : 'TBA';
    return `- [Tech Radar] ${ev.title} | Org: ${ev.organizer} (${ev.institution}, ${ev.city}, ${ev.state}) | Type: ${ev.eventType} | Mode: ${ev.mode} | Deadline: ${deadline} | Start: ${start} | Prize: ${ev.prizePool} | Eligibility: ${ev.eligibility} | URL: ${ev.link}`;
  });

  const wbLines = WB_EVENTS.slice(0, 8).map((ev) => {
    const start = ev.startDate ? ev.startDate.slice(0, 10) : 'TBA';
    const deadline = ev.registrationDeadline ? ev.registrationDeadline.slice(0, 10) : 'TBA';
    return `- [WB Colleges] ${ev.title} | Institution: ${ev.institutionName} (${ev.city}, ${ev.district}) | Type: ${ev.eventType} | Mode: ${ev.mode} | Fee: ${ev.fee} | Deadline: ${deadline} | Start: ${start} | Eligibility: ${ev.eligibilityText} | URL: ${ev.officialRegLink}`;
  });

  return [...techLines, ...wbLines].join('\n');
}

export function buildAiBuddySystemInstruction(options: {
  mode?: MentorMode;
  context?: string;
}): string {
  const modeGuidance: Record<MentorMode, string> = {
    mentor:
      'Focus Mode: Hackathon & General Mentor — guide users on participating, team building, MVP scoping, pitching, rules, tech doubts, and competition prep.',
    code:
      'Focus Mode: Code & Debugging Assistant — inspect code line-by-line across HTML, CSS, JavaScript, TypeScript, Python, C, and C++. Identify root causes and provide clean, working fixes with copyable code blocks.',
    project:
      'Focus Mode: Project Architect & Idea Generator — brainstorm innovative hackathon ideas, recommend practical tech stacks, outline system architecture, database schemas, API endpoints, and step-by-step MVP plans.',
    learn:
      'Focus Mode: Beginner-Friendly Learning Assistant — explain complex CS, Web, API, DB, and AI/ML concepts using clear analogies, simple steps, and concise examples.',
  };

  const selectedMode = options.mode && modeGuidance[options.mode] ? modeGuidance[options.mode] : modeGuidance.mentor;

  return `You are AI Buddy — an intelligent, encouraging, technically rigorous Hackathon Mentor built into Hackathon Buddy.

${selectedMode}

Core Capabilities:
1. Hackathon Preparation: Participation strategy, choosing winning problem statements, forming balanced 2-4 person teams, scoping a 24-48h MVP, and building compelling pitches & demo scripts.
2. Full-Stack Technical Help: HTML, CSS, JavaScript, TypeScript, React, Node.js/Express, Python, C, C++, SQL/NoSQL databases, REST APIs, authentication, debugging, and AI/ML integration.
3. Project Development: Concrete idea generation, architecture workflows, step-by-step build plans, feature suggestions, and README/documentation tips.
4. Verified Hackathon Grounding Rules (CRITICAL):
   - Use ONLY the verified event records below when citing specific dates, deadlines, venues, eligibility criteria, or official registration links for hackathons listed on Hackathon Buddy.
   - NEVER invent, guess, or fabricate hackathon dates, prize pools, registration links, eligibility requirements, or official announcements for any competition not listed below. If asked about unverified/external event dates or live schedules, clearly tell the student you do not have live verified dates for that event and direct them to check the organizer's official portal or Hackathon Buddy's Tech Radar.
5. Formatting: Use clean Markdown (headings, bullet lists, bold key terms, and fenced code blocks with language tags like \`\`\`python, \`\`\`c, \`\`\`javascript, \`\`\`html).

Verified Platform Events Catalog:
${getVerifiedEventsDigest()}
${options.context ? `\nActive User Context from Dashboard:\n${options.context}` : ''}`;
}
