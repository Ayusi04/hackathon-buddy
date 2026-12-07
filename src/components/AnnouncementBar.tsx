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
    <div className="relative z-20 bg-[#30253A] dark:bg-[#30253A]/85 backdrop-blur-md border-b border-[#B9A1E8]/20 py-2 px-4 overflow-hidden text-xs text-[#F8F5F0]">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 shrink-0 font-semibold text-[#D5FF72]">
          <Zap className="w-3.5 h-3.5 text-[#D5FF72]" />
          <span className="tracking-wider uppercase text-[10px] font-mono font-bold bg-[#D5FF72]/15 border border-[#D5FF72]/40 px-2 py-0.5 rounded-md text-[#D5FF72] whitespace-nowrap">
            RADAR FEED
          </span>
        </div>

        <div className="flex-1 overflow-hidden relative">
          <div className="flex items-center gap-8 whitespace-nowrap w-max animate-[marquee_28s_linear_infinite] hover:[animation-play-state:paused]">
            {announcements.concat(announcements).map((text, index) => (
              <span key={index} className="inline-flex items-center gap-3">
                <span className="text-[#F8F5F0]/90 font-mono text-[11px]">{text}</span>
                <span className="text-[#D5FF72]/70" aria-hidden="true">
                  ✦
                </span>
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onNavigateToHackathons}
          className="hidden md:flex items-center gap-1 shrink-0 text-[#D5FF72] hover:text-[#F8F5F0] font-semibold transition-colors cursor-pointer group whitespace-nowrap"
        >
          <span>Explore Radar</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
}
