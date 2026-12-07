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
    <div className="relative z-20 bg-gradient-to-r from-[#DCD2FF]/75 via-[#B8DFFF]/70 to-[#F6C5E8]/75 dark:from-[#44315F]/95 dark:via-[#2D1E45]/95 dark:to-[#44315F]/95 backdrop-blur-md border-b border-[#DCD2FF] dark:border-[#DCD2FF]/20 py-2 px-4 overflow-hidden text-xs text-[#44315F] dark:text-[#FCFAFF]">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 shrink-0 font-semibold text-[#44315F] dark:text-[#FFF0A8]">
          <Zap className="w-3.5 h-3.5 text-[#44315F] dark:text-[#FFF0A8]" />
          <span className="tracking-wider uppercase text-[10px] font-rounded font-bold bg-[#FCFAFF]/80 dark:bg-[#291B3E]/75 border border-[#DDE0EB] dark:border-[#B8DFFF]/40 px-2 py-0.5 rounded-md text-[#44315F] dark:text-[#B8DFFF] whitespace-nowrap">
            RADAR FEED
          </span>
        </div>

        <div className="flex-1 overflow-hidden relative">
          <div className="flex items-center gap-8 whitespace-nowrap w-max animate-[marquee_28s_linear_infinite] hover:[animation-play-state:paused]">
            {announcements.concat(announcements).map((text, index) => (
              <span key={index} className="inline-flex items-center gap-3">
                <span className="text-[#44315F] dark:text-[#FCFAFF]/95 font-medium text-[11px]">{text}</span>
                <span className="text-[#44315F]/60 dark:text-[#FFF0A8]" aria-hidden="true">
                  ✦
                </span>
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onNavigateToHackathons}
          className="hidden md:flex items-center gap-1 shrink-0 text-[#44315F] dark:text-[#FFF0A8] hover:opacity-80 font-bold transition-all cursor-pointer group whitespace-nowrap"
        >
          <span>Explore Radar</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
}
