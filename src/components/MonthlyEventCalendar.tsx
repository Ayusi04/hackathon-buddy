import { useState, useEffect, useMemo } from 'react';
import {
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, MapPin,
  ExternalLink, Download, X, Trophy, Wrench, Building2,
  PartyPopper, CheckCircle2, Bookmark, Plus, Trash2, Search
} from 'lucide-react';
import { TechEvent, WBEvent, EventDateStatus } from '../types';
import {
  computeEventDateStatus,
  formatDateString,
  toLocalYMD,
  isoToLocalYMD,
  getWeekDays
} from '../utils/dateUtils';
import { useAuth } from '../context/AuthContext';
import { loadWorkspaceState, saveWorkspaceStatePatch } from '../services/userDataService';

export interface UnifiedCalendarEvent {
  id: string;
  title: string;
  organizerOrInst: string;
  city?: string;
  venue?: string;
  eventType: string;
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  announcementDate?: string;
  registrationOpenDate?: string;
  shortlistingDate?: string;
  eventTiming?: string;
  reportingTime?: string;
  onlineJoiningTime?: string;
  officialLink: string;
  feeOrPrize: string;
  description: string;
  checklist: string[];
  statusOverride?: EventDateStatus;
  isCustom?: boolean;
}

interface DayMatch {
  event: UnifiedCalendarEvent;
  isStart: boolean;
  isDeadline: boolean;
  isOngoing: boolean;
  isShortlist: boolean;
}

interface MonthlyEventCalendarProps {
  techEvents: TechEvent[];
  wbEvents: WBEvent[];
  onOpenAiBuddyWithContext?: (context: string) => void;
}

export function MonthlyEventCalendar({ techEvents, wbEvents }: MonthlyEventCalendarProps) {
  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid || '';

  const [customEvents, setCustomEvents] = useState<UnifiedCalendarEvent[]>([]);
  const [savedEventIds, setSavedEventIds] = useState<string[]>([]);

  useEffect(() => {
    if (!uid) {
      setCustomEvents([]);
      setSavedEventIds([]);
      return;
    }
    loadWorkspaceState(uid)
      .then((ws) => {
        setCustomEvents((ws.customCalendarEvents as unknown as UnifiedCalendarEvent[]) || []);
        setSavedEventIds(ws.savedEventIds || []);
      })
      .catch(() => {});
  }, [uid]);

  const toggleSaveEvent = (eventId: string) => {
    setSavedEventIds((prev) => {
      const next = prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId];
      if (uid) {
        void saveWorkspaceStatePatch(uid, { savedEventIds: next }).catch(() => {});
      }
      return next;
    });
  };

  // Combine techEvents, wbEvents (deduplicated by title), and customEvents
  const combinedEvents: UnifiedCalendarEvent[] = useMemo(() => {
    const map = new Map<string, UnifiedCalendarEvent>();

    for (const e of techEvents) {
      const key = e.title.trim().toLowerCase();
      map.set(key, {
        id: e.id,
        title: e.title,
        organizerOrInst: e.institution || e.organizer,
        city: e.city,
        venue: e.venue,
        eventType: e.eventType || 'Hackathons & Competitions',
        startDate: e.startDate,
        endDate: e.endDate,
        registrationDeadline: e.registrationDeadline,
        announcementDate: e.announcementDate,
        registrationOpenDate: e.registrationOpenDate,
        shortlistingDate: e.shortlistingDate,
        eventTiming: e.eventTiming,
        reportingTime: e.reportingTime,
        onlineJoiningTime: e.onlineJoiningTime,
        officialLink: e.link,
        feeOrPrize: e.entryFee || e.prizePool,
        description: e.description,
        checklist: e.checklist,
        statusOverride: e.statusOverride
      });
    }

    for (const e of wbEvents) {
      const key = e.title.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          id: e.id,
          title: e.title,
          organizerOrInst: e.institutionName,
          city: e.city,
          venue: `${e.institutionName}, ${e.city}`,
          eventType: e.eventType,
          startDate: e.startDate,
          endDate: e.endDate,
          registrationDeadline: e.registrationDeadline,
          announcementDate: e.announcementDate,
          registrationOpenDate: e.registrationOpenDate,
          shortlistingDate: e.shortlistingDate,
          eventTiming: e.eventTiming,
          reportingTime: e.reportingTime,
          onlineJoiningTime: e.onlineJoiningTime,
          officialLink: e.officialRegLink,
          feeOrPrize: e.fee || e.prizes || 'Free Registration',
          description: e.description,
          checklist: e.checklist,
          statusOverride: e.statusOverride
        });
      }
    }

    return [...customEvents, ...Array.from(map.values())];
  }, [techEvents, wbEvents, customEvents]);

  // Calendar View State: Month/Week/Agenda + selected date
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'agenda'>('month');

  // Selected event for Schedule Details Modal
  const [selectedCalendarEvent, setSelectedCalendarEvent] = useState<UnifiedCalendarEvent | null>(null);

  // Add Custom Event Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customOrganizer, setCustomOrganizer] = useState('');
  const [customEventType, setCustomEventType] = useState('Hackathons & Competitions');
  const [customStartDate, setCustomStartDate] = useState(() => toLocalYMD(new Date()));
  const [customEndDate, setCustomEndDate] = useState(() => toLocalYMD(new Date()));
  const [customDeadline, setCustomDeadline] = useState(() => toLocalYMD(new Date()));
  const [customTiming, setCustomTiming] = useState('10:00 AM IST – 5:00 PM IST');
  const [customVenue, setCustomVenue] = useState('');
  const [customLink, setCustomLink] = useState('');
  const [customDescription, setCustomDescription] = useState('');

  // Filters inside calendar
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [savedOnly, setSavedOnly] = useState(false);

  // Dynamic ticking clock for countdowns
  const [, setTick] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const todayYMD = toLocalYMD(new Date());
  const selectedYMD = toLocalYMD(selectedDate);

  // Navigation handlers
  const handlePrev = () => {
    if (viewMode === 'week') {
      const prev = new Date(currentDate);
      prev.setDate(prev.getDate() - 7);
      setCurrentDate(prev);
      setSelectedDate(prev);
    } else {
      setCurrentDate(new Date(year, month - 1, 1));
    }
  };

  const handleNext = () => {
    if (viewMode === 'week') {
      const next = new Date(currentDate);
      next.setDate(next.getDate() + 7);
      setCurrentDate(next);
      setSelectedDate(next);
    } else {
      setCurrentDate(new Date(year, month + 1, 1));
    }
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  // Filtered master list
  const filteredEvents = useMemo(() => {
    return combinedEvents.filter((ev) => {
      if (savedOnly && !savedEventIds.includes(ev.id)) return false;

      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchText =
          ev.title.toLowerCase().includes(q) ||
          ev.organizerOrInst.toLowerCase().includes(q) ||
          (ev.city && ev.city.toLowerCase().includes(q)) ||
          ev.eventType.toLowerCase().includes(q);
        if (!matchText) return false;
      }

      if (categoryFilter !== 'All' && !ev.eventType.toLowerCase().includes(categoryFilter.toLowerCase())) {
        return false;
      }

      if (statusFilter !== 'All') {
        const calc = computeEventDateStatus(
          ev.registrationOpenDate,
          ev.registrationDeadline,
          ev.startDate,
          ev.endDate,
          ev.statusOverride
        );
        if (calc.status !== statusFilter) return false;
      }

      return true;
    });
  }, [combinedEvents, savedOnly, savedEventIds, searchQuery, categoryFilter, statusFilter]);

  // Month Grid Calculations
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysGrid: (Date | null)[] = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    daysGrid.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    daysGrid.push(new Date(year, month, day));
  }

  // Week Days Calculation
  const weekDays = getWeekDays(currentDate);

  // Match events & exact date role (Start, Ongoing, Deadline, Shortlist) for a given local Date
  const getDayMatches = (dateObj: Date): DayMatch[] => {
    const targetYMD = toLocalYMD(dateObj);
    const matches: DayMatch[] = [];

    for (const ev of filteredEvents) {
      const startYMD = isoToLocalYMD(ev.startDate);
      const endYMD = isoToLocalYMD(ev.endDate) || startYMD;
      const deadlineYMD = isoToLocalYMD(ev.registrationDeadline);
      const shortlistYMD = isoToLocalYMD(ev.shortlistingDate);

      const isStart = startYMD === targetYMD;
      const isOngoing = Boolean(startYMD && targetYMD >= startYMD && targetYMD <= endYMD);
      const isDeadline = deadlineYMD === targetYMD;
      const isShortlist = shortlistYMD === targetYMD;

      if (isOngoing || isDeadline || isShortlist) {
        matches.push({
          event: ev,
          isStart,
          isDeadline,
          isOngoing,
          isShortlist
        });
      }
    }

    return matches;
  };

  const selectedDateMatches = getDayMatches(selectedDate);

  // Chronologically sorted agenda list
  const sortedAgendaEvents = useMemo(() => {
    return [...filteredEvents].sort((a, b) => {
      const da = new Date(a.registrationDeadline || a.startDate).getTime();
      const db = new Date(b.registrationDeadline || b.startDate).getTime();
      return da - db;
    });
  }, [filteredEvents]);

  // Create Custom Event
  const handleAddCustomEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;

    const newEv: UnifiedCalendarEvent = {
      id: 'custom-' + Date.now(),
      title: customTitle.trim(),
      organizerOrInst: customOrganizer.trim() || 'Personal Schedule',
      city: customVenue.trim() || 'Online / Campus',
      venue: customVenue.trim() || 'Online / Campus',
      eventType: customEventType,
      startDate: `${customStartDate}T09:00:00`,
      endDate: `${customEndDate || customStartDate}T18:00:00`,
      registrationDeadline: `${customDeadline || customStartDate}T23:59:00`,
      announcementDate: new Date().toISOString(),
      registrationOpenDate: new Date().toISOString(),
      eventTiming: customTiming.trim() || 'All Day',
      officialLink: customLink.trim() || '#',
      feeOrPrize: 'Personal Event',
      description: customDescription.trim() || 'Custom event added to your personal Hackathon Buddy calendar.',
      checklist: ['Check official schedule and reporting details'],
      isCustom: true
    };

    const next = [newEv, ...customEvents];
    setCustomEvents(next);
    if (uid) {
      void saveWorkspaceStatePatch(uid, {
        customCalendarEvents: next as unknown as Record<string, unknown>[],
      }).catch(() => {});
    }

    // Jump calendar view to the added event's month/date
    const addedDate = new Date(`${customStartDate}T12:00:00`);
    if (!isNaN(addedDate.getTime())) {
      setCurrentDate(addedDate);
      setSelectedDate(addedDate);
    }

    setShowAddModal(false);
    setCustomTitle('');
    setCustomOrganizer('');
    setCustomVenue('');
    setCustomLink('');
    setCustomDescription('');
  };

  const handleDeleteCustomEvent = (id: string) => {
    const next = customEvents.filter((ev) => ev.id !== id);
    setCustomEvents(next);
    if (uid) {
      void saveWorkspaceStatePatch(uid, {
        customCalendarEvents: next as unknown as Record<string, unknown>[],
      }).catch(() => {});
    }
    if (selectedCalendarEvent?.id === id) {
      setSelectedCalendarEvent(null);
    }
  };

  // 1-Click .ics file generator
  const exportIcs = (event: UnifiedCalendarEvent) => {
    const targetDate = new Date(event.registrationDeadline || event.startDate);
    const startDateStr = targetDate.toISOString().replace(/-|:|\.\d\d\d/g, '');
    const endDateStr = new Date(targetDate.getTime() + 2 * 3600000).toISOString().replace(/-|:|\.\d\d\d/g, '');

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Hackathon Buddy//Event Calendar//EN',
      'BEGIN:VEVENT',
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${event.description}. Official Link: ${event.officialLink}`,
      `LOCATION:${event.venue || event.city || 'Online'}`,
      `DTSTART:${startDateStr}`,
      `DTEND:${endDateStr}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${event.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getCategoryChipColor = (eventType: string) => {
    const lower = eventType.toLowerCase();
    if (lower.includes('workshop')) return 'text-[#44315F] dark:text-[#FFF0A8] bg-[#FFF0A8]/45 dark:bg-[#FFF0A8]/15 border-[#FFF0A8] dark:border-[#FFF0A8]/40';
    if (lower.includes('conference') || lower.includes('summit') || lower.includes('academic'))
      return 'text-[#44315F] dark:text-[#B8DFFF] bg-[#B8DFFF]/45 dark:bg-[#B8DFFF]/15 border-[#B8DFFF] dark:border-[#B8DFFF]/40';
    if (lower.includes('fest')) return 'text-[#44315F] dark:text-[#DCD2FF] bg-[#DCD2FF]/50 dark:bg-[#44315F] border-[#DCD2FF] dark:border-[#DCD2FF]/35';
    return 'text-[#44315F] dark:text-[#F6C5E8] bg-[#F6C5E8]/45 dark:bg-[#F6C5E8]/15 border-[#F6C5E8] dark:border-[#F6C5E8]/40';
  };

  const getCategoryIcon = (eventType: string) => {
    const lower = eventType.toLowerCase();
    if (lower.includes('workshop')) return <Wrench className="w-3.5 h-3.5 text-[#44315F] dark:text-[#FFF0A8]" />;
    if (lower.includes('conference') || lower.includes('summit') || lower.includes('academic'))
      return <Building2 className="w-3.5 h-3.5 text-[#44315F] dark:text-[#B8DFFF]" />;
    if (lower.includes('fest')) return <PartyPopper className="w-3.5 h-3.5 text-[#44315F] dark:text-[#DCD2FF]" />;
    return <Trophy className="w-3.5 h-3.5 text-[#44315F] dark:text-[#F6C5E8]" />;
  };

  const headerTitle =
    viewMode === 'week'
      ? `${formatDateString(weekDays[0].toISOString())} – ${formatDateString(weekDays[6].toISOString())}`
      : currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pb-16">
      {/* Calendar Header & Controls */}
      <div className="glass-panel-elevated p-5 sm:p-6 rounded-3xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DCD2FF]/50 dark:bg-[#44315F]/75 border border-[#DCD2FF] dark:border-[#DCD2FF]/35 text-xs font-rounded font-bold text-[#44315F] dark:text-[#FFF0A8]">
              <CalendarIcon className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF]" />
              <span>TECH EVENT CALENDAR &amp; DEADLINE PLANNER</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-rounded text-[#44315F] dark:text-[#FCFAFF] tracking-tight">
                {headerTitle}
              </h2>
              <span className="text-xs font-mono bg-[#F6C5E8]/45 dark:bg-[#F6C5E8]/15 text-[#44315F] dark:text-[#F6C5E8] px-2.5 py-0.5 rounded-full border border-[#F6C5E8] dark:border-[#F6C5E8]/35 font-bold">
                {filteredEvents.length} Events Tracked
              </span>
            </div>
            <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
              Click any date to inspect scheduled hackathons, registration deadlines, workshops, and college fests, or add your own custom dates.
            </p>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setCustomStartDate(selectedYMD);
                setCustomEndDate(selectedYMD);
                setCustomDeadline(selectedYMD);
                setShowAddModal(true);
              }}
              className="px-3.5 py-2 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Event / Date</span>
            </button>

            <button
              onClick={handleToday}
              className="px-3 py-2 text-xs font-semibold bg-[#FCFAFF] dark:bg-[#291B3E] text-[#44315F] dark:text-[#FCFAFF] hover:bg-[#DCD2FF]/45 rounded-xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25 transition-colors cursor-pointer"
            >
              Today
            </button>

            {viewMode !== 'agenda' && (
              <div className="flex items-center bg-[#FCFAFF] dark:bg-[#291B3E] rounded-xl p-0.5 border border-[#DCD2FF] dark:border-[#DCD2FF]/25">
                <button
                  onClick={handlePrev}
                  className="p-1.5 text-[#44315F] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] rounded-lg cursor-pointer"
                  title={viewMode === 'week' ? 'Previous Week' : 'Previous Month'}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNext}
                  className="p-1.5 text-[#44315F] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] rounded-lg cursor-pointer"
                  title={viewMode === 'week' ? 'Next Week' : 'Next Month'}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex items-center bg-[#FCFAFF] dark:bg-[#291B3E] p-0.5 rounded-xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs">
              {[
                { id: 'month', label: 'Month' },
                { id: 'week', label: 'Week' },
                { id: 'agenda', label: 'Agenda' }
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setViewMode(m.id as 'month' | 'week' | 'agenda')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === m.id
                      ? 'y2k-holographic-btn text-[#44315F] shadow-sm'
                      : 'text-[#6A528C] dark:text-[#DCD2FF]/80 hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Search, Status Legend & Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/15 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-[#6A528C] dark:text-[#DCD2FF]/80">Legend:</span>
            <span className="flex items-center gap-1 text-[11px] font-bold text-rose-500">⏰ Deadline Day</span>
            <span className="flex items-center gap-1 text-[11px] font-bold text-[#44315F] dark:text-[#B8DFFF]">🚀 Event Start</span>
            <span className="flex items-center gap-1 text-[11px] font-bold text-[#44315F] dark:text-[#F6C5E8]">🟣 Ongoing</span>
            <span className="flex items-center gap-1 text-[11px] font-bold text-[#44315F] dark:text-[#FFF0A8]">📋 Shortlist</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6A528C] dark:text-[#DCD2FF]/70" />
              <input
                type="text"
                placeholder="Filter calendar events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl pl-8 pr-3 py-1.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF] w-44 sm:w-52"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs text-[#44315F] dark:text-[#FCFAFF] rounded-xl px-2.5 py-1.5 focus:outline-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              <option value="Hackathon">Hackathons</option>
              <option value="Workshop">Workshops</option>
              <option value="Conference">Conferences &amp; Summits</option>
              <option value="Fest">College Fests</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs text-[#44315F] dark:text-[#FCFAFF] rounded-xl px-2.5 py-1.5 focus:outline-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="closing-soon">Closing Soon 🔴</option>
              <option value="open">Reg Open 🔵</option>
              <option value="ongoing">Ongoing 🟣</option>
              <option value="upcoming">Upcoming 🟡</option>
              <option value="completed">Completed ⚫</option>
            </select>

            <button
              onClick={() => setSavedOnly(!savedOnly)}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                savedOnly
                  ? 'bg-[#FFF0A8]/55 dark:bg-[#FFF0A8]/15 text-[#44315F] dark:text-[#FFF0A8] border-[#FFF0A8]'
                  : 'bg-[#FCFAFF] dark:bg-[#291B3E] border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[#6A528C] dark:text-[#DCD2FF]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${savedOnly ? 'fill-[#FFF0A8]' : ''}`} />
              <span>Saved ({savedEventIds.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* VIEW MODE 1: MONTHLY GRID */}
      {viewMode === 'month' && (
        <div className="glass-panel-elevated rounded-3xl shadow-sm overflow-hidden">
          <div className="grid grid-cols-7 bg-[#DCD2FF]/35 dark:bg-[#291B3E] border-b border-[#DCD2FF]/70 dark:border-[#DCD2FF]/20 text-center text-xs font-rounded font-bold text-[#44315F] dark:text-[#DCD2FF] py-2.5">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-[#DCD2FF]/60 dark:divide-[#DCD2FF]/15 bg-[#FCFAFF]/90 dark:bg-[#291B3E]/70">
            {daysGrid.map((dateObj, idx) => {
              if (!dateObj) {
                return <div key={`empty-${idx}`} className="min-h-[115px] bg-[#DCD2FF]/15 dark:bg-[#1E1330]/50" />;
              }

              const cellYMD = toLocalYMD(dateObj);
              const isToday = cellYMD === todayYMD;
              const isSelected = cellYMD === selectedYMD;
              const dayMatches = getDayMatches(dateObj);

              return (
                <div
                  key={cellYMD}
                  onClick={() => setSelectedDate(dateObj)}
                  className={`min-h-[115px] p-1.5 flex flex-col justify-between transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#B8DFFF]/25 dark:bg-[#44315F]/75 ring-2 ring-inset ring-[#B8DFFF]'
                      : isToday
                      ? 'bg-[#FFF0A8]/25 dark:bg-[#FFF0A8]/10 ring-1 ring-inset ring-[#FFF0A8]/70'
                      : 'hover:bg-[#DCD2FF]/20 dark:hover:bg-[#44315F]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-xs font-bold font-mono px-1.5 py-0.5 rounded-lg ${
                        isToday
                          ? 'bg-[#FFF0A8] text-[#44315F] font-extrabold'
                          : isSelected
                          ? 'bg-[#B8DFFF] text-[#44315F] font-extrabold'
                          : 'text-[#44315F] dark:text-[#FCFAFF]'
                      }`}
                    >
                      {dateObj.getDate()}
                    </span>
                    {dayMatches.length > 0 && (
                      <span className="text-[10px] font-mono font-extrabold text-[#44315F] dark:text-[#F6C5E8]">
                        {dayMatches.length}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 my-1 overflow-y-auto max-h-[84px]">
                    {dayMatches.slice(0, 3).map((m) => {
                      const tagPrefix = m.isDeadline ? '⏰' : m.isStart ? '🚀' : m.isShortlist ? '📋' : '🟣';
                      const pillStyle = m.isDeadline
                        ? 'bg-rose-500/15 border-rose-500/30 text-rose-700 dark:text-rose-300'
                        : getCategoryChipColor(m.event.eventType);

                      return (
                        <button
                          key={`${cellYMD}-${m.event.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDate(dateObj);
                            setSelectedCalendarEvent(m.event);
                          }}
                          className={`w-full text-left px-1.5 py-0.5 rounded-lg border text-[10px] font-semibold truncate block transition-transform hover:scale-[0.98] cursor-pointer ${pillStyle}`}
                          title={`${m.event.title} (${m.isDeadline ? 'Registration Deadline' : 'Event Day'})`}
                        >
                          <div className="truncate flex items-center gap-1">
                            <span>{tagPrefix}</span>
                            <span className="truncate">{m.event.title}</span>
                          </div>
                        </button>
                      );
                    })}

                    {dayMatches.length > 3 && (
                      <span className="text-[9px] font-mono text-[#44315F] dark:text-[#FFF0A8] font-bold block pl-1">
                        +{dayMatches.length - 3} more on {dateObj.getDate()} {dateObj.toLocaleDateString('en-US', { month: 'short' })}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW MODE 2: WEEK VIEW */}
      {viewMode === 'week' && (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {weekDays.map((dateObj) => {
            const cellYMD = toLocalYMD(dateObj);
            const isToday = cellYMD === todayYMD;
            const isSelected = cellYMD === selectedYMD;
            const dayMatches = getDayMatches(dateObj);

            return (
              <div
                key={cellYMD}
                onClick={() => setSelectedDate(dateObj)}
                className={`glass-panel border rounded-2xl p-3 flex flex-col space-y-3 min-h-[260px] cursor-pointer transition-all ${
                  isSelected
                    ? 'border-[#B8DFFF] ring-2 ring-[#B8DFFF]/40'
                    : isToday
                    ? 'border-[#FFF0A8]'
                    : 'border-[#DCD2FF] dark:border-[#DCD2FF]/20 hover:border-[#B8DFFF]'
                }`}
              >
                <div className="flex items-center justify-between border-b border-[#DCD2FF]/60 dark:border-[#DCD2FF]/15 pb-2">
                  <div>
                    <div className="text-[11px] font-mono uppercase text-[#6A528C] dark:text-[#DCD2FF]/80">
                      {dateObj.toLocaleDateString('en-US', { weekday: 'short' })}
                    </div>
                    <div className={`text-lg font-extrabold font-mono ${isToday ? 'text-[#44315F] dark:text-[#FFF0A8]' : 'text-[#44315F] dark:text-[#FCFAFF]'}`}>
                      {dateObj.getDate()} {dateObj.toLocaleDateString('en-US', { month: 'short' })}
                    </div>
                  </div>
                  {isToday && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF0A8] text-[#44315F]">
                      Today
                    </span>
                  )}
                </div>

                <div className="space-y-2 flex-1">
                  {dayMatches.length > 0 ? (
                    dayMatches.map((m) => (
                      <button
                        key={`${cellYMD}-${m.event.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCalendarEvent(m.event);
                        }}
                        className={`w-full text-left p-2 rounded-xl border text-xs space-y-1 cursor-pointer transition-all hover:opacity-90 ${
                          m.isDeadline
                            ? 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
                            : getCategoryChipColor(m.event.eventType)
                        }`}
                      >
                        <div className="text-[10px] font-mono font-bold">
                          {m.isDeadline ? '⏰ Deadline' : m.isStart ? '🚀 Starts' : m.isShortlist ? '📋 Shortlist' : '🟣 Ongoing'}
                        </div>
                        <div className="font-bold leading-snug line-clamp-2">{m.event.title}</div>
                        <div className="text-[10px] opacity-80 truncate">{m.event.organizerOrInst}</div>
                      </button>
                    ))
                  ) : (
                    <div className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF]/65 italic py-4 text-center">No scheduled events</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SELECTED DATE SCHEDULE PANEL (Shown in Month & Week Views) */}
      {(viewMode === 'month' || viewMode === 'week') && (
        <div className="glass-panel-elevated rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#DCD2FF]/60 dark:border-[#DCD2FF]/15 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl y2k-holographic-btn flex items-center justify-center text-[#44315F] font-mono font-extrabold text-sm">
                {selectedDate.getDate()}
              </div>
              <div>
                <h3 className="text-base font-bold font-rounded text-[#44315F] dark:text-[#FCFAFF]">
                  Schedule for {selectedDate.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </h3>
                <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
                  {selectedDateMatches.length > 0
                    ? `${selectedDateMatches.length} event${selectedDateMatches.length > 1 ? 's' : ''} or deadline${selectedDateMatches.length > 1 ? 's' : ''} on this date`
                    : 'No events or deadlines scheduled on this date.'}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setCustomStartDate(selectedYMD);
                setCustomEndDate(selectedYMD);
                setCustomDeadline(selectedYMD);
                setShowAddModal(true);
              }}
              className="px-3 py-1.5 text-xs font-semibold text-[#44315F] dark:text-[#B8DFFF] bg-[#B8DFFF]/35 dark:bg-[#44315F] border border-[#B8DFFF] dark:border-[#DCD2FF]/25 rounded-xl hover:bg-[#B8DFFF]/50 transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Event on {selectedDate.getDate()} {selectedDate.toLocaleDateString('en-US', { month: 'short' })}</span>
            </button>
          </div>

          {selectedDateMatches.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedDateMatches.map((m) => {
                const ev = m.event;
                const calc = computeEventDateStatus(
                  ev.registrationOpenDate,
                  ev.registrationDeadline,
                  ev.startDate,
                  ev.endDate,
                  ev.statusOverride
                );
                const isSaved = savedEventIds.includes(ev.id);

                return (
                  <div
                    key={`selected-${ev.id}`}
                    className="p-4 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/20 space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex items-center gap-1.5">
                          {getCategoryIcon(ev.eventType)}
                          <span className="font-bold text-[#44315F] dark:text-[#DCD2FF]">{ev.eventType}</span>
                          {m.isDeadline && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 font-bold border border-rose-500/30">
                              ⏰ Reg Deadline Today
                            </span>
                          )}
                          {m.isStart && (
                            <span className="px-2 py-0.5 rounded-full bg-[#B8DFFF]/45 dark:bg-[#B8DFFF]/15 text-[#44315F] dark:text-[#B8DFFF] font-bold border border-[#B8DFFF]">
                              🚀 Starts Today
                            </span>
                          )}
                        </div>
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${calc.badgeBg}`}>
                          {calc.badgeEmoji} {calc.badgeLabel}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-[#44315F] dark:text-[#FCFAFF]">{ev.title}</h4>

                      <div className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80 space-y-1">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#44315F] dark:text-[#F6C5E8] shrink-0" />
                          <span className="truncate">{ev.organizerOrInst} {ev.venue ? `• ${ev.venue}` : ''}</span>
                        </div>
                        {ev.eventTiming && (
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#44315F] dark:text-[#FFF0A8] shrink-0" />
                            <span>{ev.eventTiming}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/15 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleSaveEvent(ev.id)}
                          className={`px-2.5 py-1 rounded-xl border font-semibold flex items-center gap-1 cursor-pointer ${
                            isSaved
                              ? 'bg-[#FFF0A8]/55 dark:bg-[#FFF0A8]/15 text-[#44315F] dark:text-[#FFF0A8] border-[#FFF0A8]'
                              : 'bg-[#FCFAFF] dark:bg-[#1E1330] border-[#DCD2FF] dark:border-[#DCD2FF]/20 text-[#6A528C] dark:text-[#DCD2FF]'
                          }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#FFF0A8]' : ''}`} />
                          <span>{isSaved ? 'Saved' : 'Save'}</span>
                        </button>

                        <button
                          onClick={() => exportIcs(ev)}
                          className="px-2.5 py-1 rounded-xl bg-[#DCD2FF]/45 dark:bg-[#44315F] text-[#44315F] dark:text-[#DCD2FF] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>.ics</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        {ev.isCustom && (
                          <button
                            onClick={() => handleDeleteCustomEvent(ev.id)}
                            className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                            title="Delete custom event"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => setSelectedCalendarEvent(ev)}
                          className="px-3 py-1 font-bold text-[#44315F] y2k-holographic-btn rounded-xl cursor-pointer"
                        >
                          Full Dates &amp; Details
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-[#6A528C] dark:text-[#DCD2FF]/80 bg-[#FCFAFF] dark:bg-[#291B3E] rounded-2xl border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
              Select a highlighted date above to view events, or switch to the Agenda tab to browse all upcoming dates.
            </div>
          )}
        </div>
      )}

      {/* VIEW MODE 3: AGENDA LIST VIEW */}
      {viewMode === 'agenda' && (
        <div className="space-y-4">
          <h3 className="text-base font-bold font-rounded text-[#44315F] dark:text-[#FCFAFF] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#44315F] dark:text-[#FFF0A8]" />
            <span>Chronological Event Schedule &amp; Deadlines ({sortedAgendaEvents.length})</span>
          </h3>

          <div className="space-y-3">
            {sortedAgendaEvents.map((ev) => {
              const calc = computeEventDateStatus(
                ev.registrationOpenDate,
                ev.registrationDeadline,
                ev.startDate,
                ev.endDate,
                ev.statusOverride
              );
              const isSaved = savedEventIds.includes(ev.id);

              return (
                <div
                  key={ev.id}
                  className="glass-panel creative-card-border rounded-3xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${calc.badgeBg}`}>
                        {calc.badgeEmoji} {calc.badgeLabel}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold flex items-center gap-1 ${getCategoryChipColor(ev.eventType)}`}>
                        {getCategoryIcon(ev.eventType)}
                        <span>{ev.eventType}</span>
                      </span>
                      <span className="font-mono text-[#6A528C] dark:text-[#DCD2FF]/80 font-semibold">{ev.organizerOrInst}</span>
                    </div>

                    <h4 className="text-base font-bold font-rounded text-[#44315F] dark:text-[#FCFAFF]">{ev.title}</h4>
                    <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85 line-clamp-2">{ev.description}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono pt-1 text-[#6A528C] dark:text-[#DCD2FF]/85">
                      <span>🔵 Opens: <strong>{formatDateString(ev.registrationOpenDate || ev.announcementDate)}</strong></span>
                      <span className="text-rose-600 dark:text-rose-400">🔴 Closes: <strong>{formatDateString(ev.registrationDeadline)}</strong></span>
                      <span className="text-[#44315F] dark:text-[#B8DFFF]">🚀 Event: <strong>{formatDateString(ev.startDate)} – {formatDateString(ev.endDate)}</strong></span>
                      {ev.eventTiming && <span>⏰ {ev.eventTiming}</span>}
                    </div>
                  </div>

                  <div className="flex flex-col md:items-end gap-2 shrink-0 border-t md:border-t-0 md:border-l border-[#DCD2FF]/60 dark:border-[#DCD2FF]/15 pt-3 md:pt-0 md:pl-4 text-xs">
                    <div className="md:text-right font-mono">
                      <div className="text-[#44315F] dark:text-[#F6C5E8] font-bold">{calc.countdownLabel}</div>
                      <div className="text-[#44315F] dark:text-[#FFF0A8] font-bold text-[11px]">{ev.feeOrPrize}</div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => toggleSaveEvent(ev.id)}
                        className={`px-2.5 py-1.5 text-xs font-semibold rounded-xl border flex items-center gap-1 cursor-pointer ${
                          isSaved
                            ? 'bg-[#FFF0A8]/55 dark:bg-[#FFF0A8]/15 text-[#44315F] dark:text-[#FFF0A8] border-[#FFF0A8]'
                            : 'bg-[#FCFAFF] dark:bg-[#291B3E] border-[#DCD2FF] dark:border-[#DCD2FF]/20 text-[#6A528C] dark:text-[#DCD2FF]'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#FFF0A8]' : ''}`} />
                        <span>{isSaved ? 'Saved' : 'Save'}</span>
                      </button>

                      <button
                        onClick={() => exportIcs(ev)}
                        className="px-2.5 py-1.5 text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF] bg-[#DCD2FF]/45 dark:bg-[#44315F] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl hover:bg-[#DCD2FF]/70 transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>.ics</span>
                      </button>

                      {ev.isCustom && (
                        <button
                          onClick={() => handleDeleteCustomEvent(ev.id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                          title="Delete custom event"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        onClick={() => setSelectedCalendarEvent(ev)}
                        className="px-3 py-1.5 text-xs font-bold text-[#44315F] y2k-holographic-btn rounded-xl cursor-pointer"
                      >
                        Full Schedule
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* DETAILED SCHEDULE TIMELINE MODAL */}
      {selectedCalendarEvent && (
        <div className="fixed inset-0 z-50 bg-[#291B3E]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FCFAFF] dark:bg-[#291B3E] border-2 border-[#DCD2FF] dark:border-[#DCD2FF]/30 rounded-3xl max-w-xl w-full p-6 space-y-5 relative shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedCalendarEvent(null)}
              className="absolute top-4 right-4 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1.5 pr-6">
              <div className="flex items-center gap-2 text-xs font-rounded font-bold text-[#44315F] dark:text-[#FFF0A8]">
                <CalendarIcon className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF]" />
                <span>COMPLETE EVENT SCHEDULE &amp; TIMELINE</span>
              </div>
              <h3 className="text-xl font-bold font-rounded text-[#44315F] dark:text-[#FCFAFF]">{selectedCalendarEvent.title}</h3>
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80 font-semibold">
                {selectedCalendarEvent.organizerOrInst} • {selectedCalendarEvent.venue || selectedCalendarEvent.city}
              </p>
            </div>

            <div className="space-y-3 bg-[#FCFAFF] dark:bg-[#1E1330] p-4 rounded-2xl border border-[#DCD2FF] dark:border-[#DCD2FF]/20">
              <span className="text-xs font-bold text-[#44315F] dark:text-[#FCFAFF] uppercase font-rounded flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#44315F] dark:text-[#F6C5E8]" />
                <span>Dates &amp; Timings Breakdown</span>
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                <div className="p-2.5 bg-[#FCFAFF] dark:bg-[#291B3E] rounded-xl border border-[#DCD2FF] dark:border-[#DCD2FF]/20 space-y-0.5">
                  <span className="text-[10px] text-[#6A528C] dark:text-[#DCD2FF]/75 font-mono">📢 Announcement Date:</span>
                  <div className="font-bold text-[#44315F] dark:text-[#FCFAFF]">
                    {formatDateString(selectedCalendarEvent.announcementDate || selectedCalendarEvent.startDate)}
                  </div>
                </div>

                <div className="p-2.5 bg-[#FCFAFF] dark:bg-[#291B3E] rounded-xl border border-[#B8DFFF] dark:border-[#B8DFFF]/30 space-y-0.5">
                  <span className="text-[10px] text-[#6A528C] dark:text-[#DCD2FF]/75 font-mono">🔵 Registration Opens:</span>
                  <div className="font-bold text-[#44315F] dark:text-[#B8DFFF]">
                    {formatDateString(selectedCalendarEvent.registrationOpenDate || selectedCalendarEvent.announcementDate)}
                  </div>
                </div>

                <div className="p-2.5 bg-rose-500/10 rounded-xl border border-rose-500/30 space-y-0.5">
                  <span className="text-[10px] text-rose-500 font-mono">🔴 Registration Deadline:</span>
                  <div className="font-extrabold text-rose-600 dark:text-rose-400">
                    {formatDateString(selectedCalendarEvent.registrationDeadline)}
                  </div>
                </div>

                <div className="p-2.5 bg-[#FCFAFF] dark:bg-[#291B3E] rounded-xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25 space-y-0.5">
                  <span className="text-[10px] text-[#6A528C] dark:text-[#DCD2FF]/75 font-mono">🚀 Event Dates:</span>
                  <div className="font-bold text-[#44315F] dark:text-[#DCD2FF]">
                    {formatDateString(selectedCalendarEvent.startDate)} — {formatDateString(selectedCalendarEvent.endDate)}
                  </div>
                </div>

                {selectedCalendarEvent.shortlistingDate && (
                  <div className="p-2.5 bg-[#FFF0A8]/35 dark:bg-[#FFF0A8]/15 rounded-xl border border-[#FFF0A8] dark:border-[#FFF0A8]/35 space-y-0.5 sm:col-span-2">
                    <span className="text-[10px] text-[#44315F] dark:text-[#FFF0A8] font-mono">📋 Shortlisting / Result Announcement:</span>
                    <div className="font-bold text-[#44315F] dark:text-[#FFF0A8]">
                      {formatDateString(selectedCalendarEvent.shortlistingDate)}
                    </div>
                  </div>
                )}
              </div>

              {(selectedCalendarEvent.eventTiming || selectedCalendarEvent.reportingTime || selectedCalendarEvent.onlineJoiningTime) && (
                <div className="p-3 bg-[#FFF0A8]/35 dark:bg-[#FFF0A8]/15 border border-[#FFF0A8] dark:border-[#FFF0A8]/35 rounded-xl space-y-1 text-xs text-[#44315F] dark:text-[#FFF0A8]">
                  {selectedCalendarEvent.reportingTime && (
                    <div className="font-bold flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>Reporting Time: {selectedCalendarEvent.reportingTime}</span>
                    </div>
                  )}
                  {selectedCalendarEvent.eventTiming && (
                    <div className="text-[11px] opacity-90">
                      <span>Event Timings: {selectedCalendarEvent.eventTiming}</span>
                    </div>
                  )}
                  {selectedCalendarEvent.onlineJoiningTime && (
                    <div className="text-[11px] opacity-90">
                      <span>Online Joining: {selectedCalendarEvent.onlineJoiningTime}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-2 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/15 pt-3">
              <span className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF] uppercase font-rounded">Participation Checklist</span>
              <ul className="space-y-1.5 text-xs text-[#44315F] dark:text-[#FCFAFF]">
                {selectedCalendarEvent.checklist.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/15">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleSaveEvent(selectedCalendarEvent.id)}
                  className="px-3 py-2 text-xs font-semibold text-[#44315F] dark:text-[#FFF0A8] bg-[#FFF0A8]/45 dark:bg-[#FFF0A8]/15 border border-[#FFF0A8] rounded-xl hover:opacity-90 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Bookmark className={`w-4 h-4 ${savedEventIds.includes(selectedCalendarEvent.id) ? 'fill-[#FFF0A8]' : ''}`} />
                  <span>{savedEventIds.includes(selectedCalendarEvent.id) ? 'Saved' : 'Save'}</span>
                </button>

                <button
                  onClick={() => exportIcs(selectedCalendarEvent)}
                  className="px-3 py-2 text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF] bg-[#DCD2FF]/45 dark:bg-[#44315F] border border-[#DCD2FF] dark:border-[#DCD2FF]/30 rounded-xl hover:opacity-90 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Export .ics</span>
                </button>
              </div>

              {selectedCalendarEvent.officialLink && selectedCalendarEvent.officialLink !== '#' && (
                <a
                  href={selectedCalendarEvent.officialLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl flex items-center gap-1 cursor-pointer shadow-md"
                >
                  <span>Go to Official Page</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ADD CUSTOM EVENT / DATE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#291B3E]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddCustomEvent}
            className="bg-[#FCFAFF] dark:bg-[#291B3E] border-2 border-[#DCD2FF] dark:border-[#DCD2FF]/30 rounded-3xl max-w-lg w-full p-6 space-y-4 relative shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#44315F] dark:text-[#FFF0A8] font-bold font-rounded text-xs">
                <CalendarIcon className="w-4 h-4" />
                <span>ADD EVENT TO CALENDAR</span>
              </div>
              <h3 className="text-lg font-extrabold font-rounded text-[#44315F] dark:text-[#FCFAFF]">Schedule Event or Deadline</h3>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-[#44315F] dark:text-[#DCD2FF]">Event Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Internal SIH Selection Round"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#44315F] dark:text-[#DCD2FF]">Organizer / College</label>
                  <input
                    type="text"
                    placeholder="e.g., Heritage CSE Dept"
                    value={customOrganizer}
                    onChange={(e) => setCustomOrganizer(e.target.value)}
                    className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#44315F] dark:text-[#DCD2FF]">Category</label>
                  <select
                    value={customEventType}
                    onChange={(e) => setCustomEventType(e.target.value)}
                    className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                  >
                    <option value="Hackathons & Competitions">Hackathon / Competition</option>
                    <option value="Technology Workshops">Technology Workshop</option>
                    <option value="Conferences & Tech Summits">Conference / Summit</option>
                    <option value="College Fest Tech Events">College Fest Event</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-[#44315F] dark:text-[#DCD2FF]">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2 text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#44315F] dark:text-[#DCD2FF]">End Date *</label>
                  <input
                    type="date"
                    required
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2 text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#44315F] dark:text-[#DCD2FF]">Reg Deadline *</label>
                  <input
                    type="date"
                    required
                    value={customDeadline}
                    onChange={(e) => setCustomDeadline(e.target.value)}
                    className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2 text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#44315F] dark:text-[#DCD2FF]">Timings</label>
                  <input
                    type="text"
                    placeholder="e.g., 10:00 AM – 4:00 PM IST"
                    value={customTiming}
                    onChange={(e) => setCustomTiming(e.target.value)}
                    className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#44315F] dark:text-[#DCD2FF]">Venue / Link</label>
                  <input
                    type="text"
                    placeholder="e.g., Main Auditorium / Zoom"
                    value={customVenue}
                    onChange={(e) => setCustomVenue(e.target.value)}
                    className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#44315F] dark:text-[#DCD2FF]">Official Registration URL (optional)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={customLink}
                  onChange={(e) => setCustomLink(e.target.value)}
                  className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#44315F] dark:text-[#DCD2FF]">Notes / Description</label>
                <textarea
                  rows={2}
                  placeholder="Key details, team size, or submission items..."
                  value={customDescription}
                  onChange={(e) => setCustomDescription(e.target.value)}
                  className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF] resize-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl cursor-pointer shadow-md"
            >
              Add Event to Calendar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
