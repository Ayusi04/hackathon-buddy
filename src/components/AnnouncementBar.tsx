import { ArrowRight, Zap } from 'lucide-react';

interface AnnouncementBarProps {
  onNavigateToHackathons: () => void;
}

export function AnnouncementBar({ onNavigateToHackathons }: AnnouncementBarProps) {
  const announcements = [
    'Global AI Builders Summit 2026 registration open ($25,000 Prize Pool)',
    'EcoTech & Sustainability Sprint starts soon · Team Finder active',
    'Student Game Jam 24H Challenge · 980+ student builders joined',
    'Ask AI Buddy to review your architecture or generate a 12-week hackathon study plan',
  ];

  return (
    <div className="relative z-20 bg-slate-900/95 dark:bg-[#0a1029]/85 backdrop-blur-md border-b border-slate-800 dark:border-white/10 py-2 px-4 overflow-hidden text-xs text-slate-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 shrink-0 font-semibold text-cyan-400">
          <Zap className="w-3.5 h-3.5 text-cyan-400" />
          <span className="tracking-wider uppercase text-[10px] font-mono font-bold bg-cyan-500/10 border border-cyan-400/25 px-2 py-0.5 rounded-md text-cyan-300 whitespace-nowrap">
            RADAR FEED
          </span>
        </div>

        <div className="flex-1 overflow-hidden relative">
          <div className="flex items-center gap-8 whitespace-nowrap w-max animate-[marquee_28s_linear_infinite] hover:[animation-play-state:paused]">
            {announcements.concat(announcements).map((text, index) => (
              <span key={index} className="inline-flex items-center gap-3">
                <span className="text-slate-300 font-mono text-[11px]">{text}</span>
                <span className="text-cyan-500/60" aria-hidden="true">
                  ·
                </span>
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onNavigateToHackathons}
          className="hidden md:flex items-center gap-1 shrink-0 text-cyan-400 hover:text-cyan-300 font-semibold transition-colors cursor-pointer group whitespace-nowrap"
        >
          <span>Explore Radar</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
}
