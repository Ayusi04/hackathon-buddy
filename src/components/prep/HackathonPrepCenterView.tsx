import { useState } from 'react';
import { ChevronDown, ChevronUp, Lightbulb, Sparkles, Trophy } from 'lucide-react';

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
      'Avoid overly broad problem statements and narrow down to a specific user pain point with a measurable demo outcome.',
    ],
    tips: ['Pick a challenge that aligns with sponsor APIs if competing for special sponsor bounties.'],
  },
  {
    id: 'ch-3',
    title: '03. Building a Robust MVP',
    subtitle: 'Minimum Viable Product development without burnout',
    content: [
      'Dedicate the first 3 hours strictly to architecture design, database schema definition, and task distribution among team members.',
      'Use pre-built UI styling systems and icon sets so you do not spend hours reinventing buttons.',
      'Implement the core happy path first. Add extra features only if time permits after testing the primary workflow.',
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
    tips: ['Rest in shifts if overnight. A clear mind solves integration bugs much faster during final hours.'],
  },
  {
    id: 'ch-5',
    title: '05. Presentation & Pitching',
    subtitle: 'Convincing the judges in a 3-minute demo',
    content: [
      'Judges evaluate 4 pillars: Innovation, Technical Complexity, Practical Utility, and Presentation Quality.',
      'Structure your 3-minute pitch: (1) The hook & real-world problem (30s), (2) Live demo of your working solution (90s), (3) Technical architecture & tech stack (45s), (4) Future scope & impact (15s).',
    ],
    tips: ['Record a short backup video of your working demo in case live Wi-Fi stalls during presentation.'],
  },
];

interface HackathonPrepCenterViewProps {
  onOpenAiBuddyWithContext?: (ctx: string) => void;
}

export function HackathonPrepCenterView({ onOpenAiBuddyWithContext }: HackathonPrepCenterViewProps) {
  const [openChapter, setOpenChapter] = useState<string>('ch-1');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-8">
      <div className="glass-panel-elevated rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full y2k-3d-badge text-xs font-rounded font-bold uppercase tracking-wider text-[#44315F]">
            <Trophy className="w-3.5 h-3.5" />
            <span>Hackathon Preparation Centre</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-display text-[#44315F] dark:text-[#FCFAFF]">
            Master the Art of Winning Hackathons
          </h1>
          <p className="text-sm text-[#6A528C] dark:text-[#DCD2FF]/85 leading-relaxed">
            From zero-to-MVP development strategies to high-impact pitch delivery, explore the complete student playbook.
          </p>
        </div>
      </div>

      <div className="space-y-4 max-w-4xl mx-auto">
        {PREP_CHAPTERS.map((ch) => {
          const isOpen = openChapter === ch.id;
          return (
            <div
              key={ch.id}
              className="glass-panel rounded-3xl overflow-hidden transition-all"
            >
              <button
                type="button"
                onClick={() => setOpenChapter(isOpen ? '' : ch.id)}
                className="w-full p-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#DCD2FF]/20 dark:hover:bg-[#44315F]/40 transition-colors"
              >
                <div className="space-y-1">
                  <h3 className="text-base sm:text-lg font-bold text-[#44315F] dark:text-[#FCFAFF] font-display">
                    {ch.title}
                  </h3>
                  <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">{ch.subtitle}</p>
                </div>
                <div className="w-9 h-9 rounded-xl y2k-chrome-surface flex items-center justify-center text-[#44315F] shrink-0">
                  {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </button>

              {isOpen && (
                <div className="px-6 pb-6 pt-3 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/20 space-y-4 text-xs sm:text-sm text-[#6A528C] dark:text-[#DCD2FF]/90 leading-relaxed">
                  {ch.content.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}

                  <div className="p-4 rounded-2xl bg-[#FFF0A8]/35 dark:bg-[#FFF0A8]/15 border border-[#FFF0A8] dark:border-[#FFF0A8]/35 text-[#44315F] dark:text-[#FFF0A8] space-y-2">
                    <div className="font-bold flex items-center gap-1.5 text-xs">
                      <Lightbulb className="w-4 h-4 shrink-0" />
                      <span>Pro Mentor Tip</span>
                    </div>
                    {ch.tips.map((tip, i) => (
                      <p key={i} className="text-xs">
                        {tip}
                      </p>
                    ))}
                  </div>

                  {onOpenAiBuddyWithContext && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenAiBuddyWithContext(`Coach me on "${ch.title}": ${ch.subtitle}`)
                      }
                      className="px-4 py-2 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ask AI Buddy to coach me on this step</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
