import { EventDateStatus } from '../types';

export interface CalculatedStatus {
  status: EventDateStatus;
  badgeEmoji: string;
  badgeLabel: string;
  badgeBg: string;
  badgeText: string;
  countdownLabel: string;
}

export function computeEventDateStatus(
  registrationOpenDate?: string,
  registrationDeadline?: string,
  startDate?: string,
  endDate?: string,
  statusOverride?: EventDateStatus
): CalculatedStatus {
  if (statusOverride) {
    return getStatusBadgeConfig(statusOverride);
  }

  const now = Date.now();
  const regOpen = registrationOpenDate ? new Date(registrationOpenDate).getTime() : 0;
  const regDeadline = registrationDeadline ? new Date(registrationDeadline).getTime() : 0;
  const start = startDate ? new Date(startDate).getTime() : 0;
  const end = endDate ? new Date(endDate).getTime() : start + 86400000;

  // 1. Check if dates are unannounced
  if (!start && !regDeadline) {
    return getStatusBadgeConfig('unannounced');
  }

  // 2. Check if completed
  if (end && now > end) {
    return getStatusBadgeConfig('completed');
  }

  // 3. Check if ongoing (happening now)
  if (start && now >= start && now <= end) {
    return getStatusBadgeConfig('ongoing');
  }

  // 4. Check if registration not open yet
  if (regOpen && now < regOpen) {
    return getStatusBadgeConfig('not-open', regOpen - now);
  }

  // 5. Check if registration closing soon (< 48 hours)
  if (regDeadline && now <= regDeadline) {
    const msToDeadline = regDeadline - now;
    if (msToDeadline <= 48 * 3600000) {
      return getStatusBadgeConfig('closing-soon', msToDeadline);
    } else {
      return getStatusBadgeConfig('open', msToDeadline);
    }
  }

  // 6. Check if registration passed but event start is upcoming
  if (start && now < start) {
    return getStatusBadgeConfig('upcoming', start - now);
  }

  return getStatusBadgeConfig('completed');
}

export function getStatusBadgeConfig(status: EventDateStatus, msDiff?: number): CalculatedStatus {
  const countdownText = msDiff ? formatMsToCountdown(msDiff) : '';

  switch (status) {
    case 'closing-soon':
      return {
        status: 'closing-soon',
        badgeEmoji: '🔴',
        badgeLabel: 'Reg Closing Soon',
        badgeBg: 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400',
        badgeText: 'text-rose-600 dark:text-rose-400 font-bold',
        countdownLabel: countdownText ? `Closing in ${countdownText}` : 'Closing Soon'
      };
    case 'open':
      return {
        status: 'open',
        badgeEmoji: '🔵',
        badgeLabel: 'Registration Open',
        badgeBg: 'bg-[#B8DFFF]/45 dark:bg-[#B8DFFF]/15 border-[#B8DFFF] dark:border-[#B8DFFF]/40 text-[#44315F] dark:text-[#B8DFFF]',
        badgeText: 'text-[#44315F] dark:text-[#B8DFFF] font-bold',
        countdownLabel: countdownText ? `Closes in ${countdownText}` : 'Reg Open'
      };
    case 'upcoming':
      return {
        status: 'upcoming',
        badgeEmoji: '🟡',
        badgeLabel: 'Upcoming Event',
        badgeBg: 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400',
        badgeText: 'text-amber-600 dark:text-amber-400 font-bold',
        countdownLabel: countdownText ? `Starts in ${countdownText}` : 'Upcoming'
      };
    case 'not-open':
      return {
        status: 'not-open',
        badgeEmoji: '🟣',
        badgeLabel: 'Reg Not Yet Open',
        badgeBg: 'bg-[#DCD2FF]/45 dark:bg-[#44315F]/70 border-[#DCD2FF] dark:border-[#DCD2FF]/35 text-[#44315F] dark:text-[#DCD2FF]',
        badgeText: 'text-[#44315F] dark:text-[#DCD2FF] font-bold',
        countdownLabel: countdownText ? `Opens in ${countdownText}` : 'Opening Soon'
      };
    case 'ongoing':
      return {
        status: 'ongoing',
        badgeEmoji: '🟣',
        badgeLabel: 'Ongoing Event (Live Today)',
        badgeBg: 'bg-[#F6C5E8]/40 dark:bg-[#F6C5E8]/15 border-[#F6C5E8] dark:border-[#F6C5E8]/35 text-[#44315F] dark:text-[#F6C5E8] animate-pulse',
        badgeText: 'text-[#44315F] dark:text-[#F6C5E8] font-bold',
        countdownLabel: 'Happening Now Live! ⚡'
      };
    case 'completed':
      return {
        status: 'completed',
        badgeEmoji: '⚫',
        badgeLabel: 'Completed',
        badgeBg: 'bg-[#DDE0EB]/60 dark:bg-[#44315F]/55 border-[#DCD2FF]/70 dark:border-[#DCD2FF]/25 text-[#6A528C] dark:text-[#DCD2FF]/80',
        badgeText: 'text-[#6A528C] dark:text-[#DCD2FF]/80 font-medium',
        countdownLabel: 'Event Completed'
      };
    case 'unannounced':
    default:
      return {
        status: 'unannounced',
        badgeEmoji: '⚪',
        badgeLabel: 'Dates Unannounced',
        badgeBg: 'bg-[#FCFAFF] dark:bg-[#291B3E] border-[#DCD2FF]/80 dark:border-[#DCD2FF]/25 text-[#6A528C] dark:text-[#DCD2FF]/80',
        badgeText: 'text-[#6A528C] dark:text-[#DCD2FF]/80 font-medium',
        countdownLabel: 'Dates TBD'
      };
  }
}

export function formatMsToCountdown(ms: number): string {
  if (ms <= 0) return '00m 00s';
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor((ms % 86400000) / 3600000);
  const mins = Math.floor((ms % 3600000) / 60000);
  const secs = Math.floor((ms % 60000) / 1000);

  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  return `${hours}h ${mins}m ${secs}s`;
}

export function formatDateString(isoString?: string): string {
  if (!isoString) return 'TBD';
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return isoString;
  }
}

export function formatTimeString(isoString?: string): string {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch {
    return '';
  }
}

export function toLocalYMD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isoToLocalYMD(isoString?: string): string {
  if (!isoString) return '';
  // If already plain YYYY-MM-DD, return directly
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoString)) return isoString;
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return '';
  return toLocalYMD(d);
}

export function getWeekDays(anchorDate: Date): Date[] {
  const start = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate());
  const day = start.getDay(); // 0 = Sun
  start.setDate(start.getDate() - day);
  const days: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    days.push(d);
  }
  return days;
}

