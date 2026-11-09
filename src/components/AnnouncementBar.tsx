import { Bell, Trophy, ArrowRight, Zap } from 'lucide-react';

interface AnnouncementBarProps {
  onNavigateToHackathons: () => void;
}

export function AnnouncementBar({ onNavigateToHackathons }: AnnouncementBarProps) {
  const announcements = [
    { text: '🚨 Global AI Builders Summit 2026 registration is OPEN ($25,000 Prize Pool)', tag: 'FEATURED' },
    { text: '🌱 EcoTech & Sustainability Sprint begins in 12 days — Team Matcher active', tag: 'NEW' },
    { text: '🎮 Student Game Jam 24H Challenge — 980+ creators signed up', tag: 'TRENDING' },
    { text: '💡 Use AI Buddy to refine your hackathon pitch script in under 60 seconds', tag: 'PRO TIP' },
  ];

  return (
    <div className="bg-gradient-to-r from-slate-900 via-blue-950/60 to-slate-900 border-b border-cyan-500/20 py-2.5 px-4 overflow-hidden text-xs text-slate-300 relative">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 shrink-0 font-semibold text-cyan-400">
          <Zap className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span className="tracking-wide uppercase text-[10px] font-bold bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded text-cyan-300">
            HACKATHON RADAR
          </span>
        </div>

        {/* Scrolling ticker */}
        <div className="flex-1 overflow-hidden relative">
          <div className="flex items-center gap-8 whitespace-nowrap animate-[marquee_25s_linear_infinite] hover:[animation-play-state:paused]">
            {announcements.concat(announcements).map((item, index) => (
              <span key={index} className="inline-flex items-center gap-2">
                <span className="text-slate-400 font-mono text-[11px]">{item.text}</span>
                <span className="text-slate-600">·</span>
              </span>
            ))}
          </div>
        </div>

        <button
          onClick={onNavigateToHackathons}
          className="hidden md:flex items-center gap-1 shrink-0 text-cyan-400 hover:text-cyan-300 font-medium transition-colors cursor-pointer group"
        >
          <span>View All Hackathons</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
}
