import React, { useState } from 'react';
import { BookOpen, CheckCircle2, ChevronDown, ChevronUp, Lightbulb, Rocket, Trophy } from 'lucide-react';

interface PrepChapter {
  id: string;
  title: string;
  subtitle: string;
  content: string[];
  tips: string[];
}

const PREP_CHAPTERS: PrepChapter[] = [
  {
    id: 'ch-1',
    title: '01. How Hackathons Work',
    subtitle: 'Understanding the 24 to 48-hour sprint lifecycle',
    content: [
      'A hackathon is an intense sprint where student developers, designers, and innovators collaborate to build a working prototype (MVP) around a problem statement within a strict deadline.',
      'Key phases include: Opening Ceremony & Problem Release -> Ideation & Teaming -> Coding & MVP Build -> Mentor Reviews -> Final Submission -> Pitch Presentation to Judges.',
    ],
    tips: ['Do not aim for a feature-complete commercial product; focus entirely on solving the core problem reliably.'],
  },
  {
    id: 'ch-2',
    title: '02. Problem Statement Selection',
    subtitle: 'Choosing the right challenge to maximize impact & win',
    content: [
      'Evaluate problem statements based on three criteria: (1) Passion & interest, (2) Feasibility within 24 hours using your existing tech stack, and (3) Clear, measurable social or business impact.',
      'Avoid overly broad problem statements (e.g., "Build an AI tool for everything") and narrow down to a specific user pain point (e.g., "AI automated sign language interpreter for public kiosks").',
    ],
    tips: ['Pick a challenge that aligns with sponsor APIs if competing for special sponsor bounties.'],
  },
  {
    id: 'ch-3',
    title: '03. Building a Robust MVP',
    subtitle: 'Minimum Viable Product development without burnout',
    content: [
      'Dedicate the first 3 hours strictly to architecture design, database schema definition, and task distribution among team members.',
      'Use pre-built UI component libraries (Tailwind, shadcn, Lucide) so you do not spend 10 hours styling buttons.',
      'Implement the core happy path first. Add extra fancy features only if time permits after testing the primary workflow.',
    ],
    tips: ['Commit code to GitHub frequently. Never leave all integration to the final 2 hours.'],
  },
  {
    id: 'ch-4',
    title: '04. Time Management & Teamwork',
    subtitle: 'Avoiding the 3 AM panic and coordination bottlenecks',
    content: [
      'Break the hackathon into 4-hour blocks with mini-goals. Hold a 10-minute standup meeting at the start of each block.',
      'Delegate clearly: Frontend lead, Backend & API lead, AI/Data integration lead, and Presentation/Pitch lead.',
    ],
    tips: ['Sleep for at least 4 hours. A well-rested brain performs 10x better during debugging and pitching.'],
  },
  {
    id: 'ch-5',
    title: '05. Presentation & Pitching',
    subtitle: 'Convincing the judges in a 3-minute demo',
    content: [
      'Judges evaluate 4 pillars: Innovation, Technical Complexity, Practical Utility, and Presentation Quality.',
      'Structure your 3-minute pitch: (1) The hook & real-world problem (30s), (2) Live demo of your working solution (90s), (3) Technical architecture & tech stack (45s), (4) Future scope & business impact (15s).',
    ],
    tips: ['Record a backup video of your demo in case live internet or server hosting fails during presentation.'],
  },
];

export function HackathonPrepCenterView() {
  const [openChapter, setOpenChapter] = useState<string>('ch-1');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 text-white p-8 border border-purple-500/20 shadow-2xl">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs text-pink-300 font-semibold">
            <Trophy className="w-3.5 h-3.5" />
            <span>Hackathon Preparation Centre</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Master the Art of Winning Hackathons</h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            From zero-to-MVP development strategies to high-impact pitch delivery, explore our definitive guide for student developers.
          </p>
        </div>
      </div>

      {/* Chapters Accordion */}
      <div className="space-y-4 max-w-4xl mx-auto">
        {PREP_CHAPTERS.map((ch) => {
          const isOpen = openChapter === ch.id;
          return (
            <div
              key={ch.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm transition-all"
            >
              <button
                onClick={() => setOpenChapter(isOpen ? '' : ch.id)}
                className="w-full p-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className="space-y-1">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">{ch.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{ch.subtitle}</p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
                  {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </button>

              {isOpen && (
                <div className="px-6 pb-6 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {ch.content.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}

                  <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-700 dark:text-purple-300 space-y-2">
                    <div className="font-bold flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4 shrink-0 text-amber-400" />
                      <span>Pro Mentor Tip</span>
                    </div>
                    {ch.tips.map((tip, i) => (
                      <p key={i} className="text-xs">{tip}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
