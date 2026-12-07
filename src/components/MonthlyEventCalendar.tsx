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
    if (lower.includes('workshop')) return 'text-amber-600 dark:text-amber-300 bg-amber-500/10 border-amber-500/30';
    if (lower.includes('conference') || lower.includes('summit') || lower.includes('academic'))
      return 'text-purple-600 dark:text-purple-300 bg-purple-500/10 border-purple-500/30';
    if (lower.includes('fest')) return 'text-[#6D4DA8] dark:text-[#D5FF72] bg-[#B9A1E8]/15 border-[#B9A1E8]/35';
    return 'text-pink-600 dark:text-pink-300 bg-pink-500/10 border-pink-500/30';
  };

  const getCategoryIcon = (eventType: string) => {
    const lower = eventType.toLowerCase();
    if (lower.includes('workshop')) return <Wrench className="w-3.5 h-3.5 text-amber-500" />;
    if (lower.includes('conference') || lower.includes('summit') || lower.includes('academic'))
      return <Building2 className="w-3.5 h-3.5 text-[#8E7AAE]" />;
    if (lower.includes('fest')) return <PartyPopper className="w-3.5 h-3.5 text-[#6D4DA8] dark:text-[#D5FF72]" />;
    return <Trophy className="w-3.5 h-3.5 text-pink-500" />;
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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B9A1E8]/15 border border-[#B9A1E8]/35 text-xs font-bold text-[#6D4DA8] dark:text-[#D5FF72]">
              <CalendarIcon className="w-4 h-4 text-[#6D4DA8] dark:text-[#D5FF72]" />
              <span>TECH EVENT CALENDAR & DEADLINE PLANNER</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {headerTitle}
              </h2>
              <span className="text-xs font-mono bg-pink-500/10 text-pink-600 dark:text-pink-300 px-2.5 py-0.5 rounded-full border border-pink-500/30 font-bold">
                {filteredEvents.length} Events Tracked
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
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
              className="px-3.5 py-2 text-xs font-bold text-[#211A29] bg-gradient-to-r from-[#D5FF72] to-[#B9A1E8] hover:opacity-90 rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Event / Date</span>
            </button>

            <button
              onClick={handleToday}
              className="px-3 py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            >
              Today
            </button>

            {viewMode !== 'agenda' && (
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-0.5 border border-slate-200 dark:border-slate-700">
                <button
                  onClick={handlePrev}
                  className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg cursor-pointer"
                  title={viewMode === 'week' ? 'Previous Week' : 'Previous Month'}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNext}
                  className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg cursor-pointer"
                  title={viewMode === 'week' ? 'Next Week' : 'Next Month'}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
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
                      ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Search, Status Legend & Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-slate-500 dark:text-slate-400">Legend:</span>
            <span className="flex items-center gap-1 text-[11px] font-bold text-rose-500">⏰ Deadline Day</span>
            <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-500">🚀 Event Start</span>
            <span className="flex items-center gap-1 text-[11px] font-bold text-purple-500">🟣 Ongoing</span>
            <span className="flex items-center gap-1 text-[11px] font-bold text-amber-500">📋 Shortlist</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Filter calendar events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#F8F5F0] dark:bg-[#211A29] border border-[#E2D9EC] dark:border-[#B9A1E8]/20 rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#211A29] dark:text-[#F8F5F0] focus:outline-none focus:border-[#B9A1E8] w-44 sm:w-52"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              <option value="Hackathon">Hackathons</option>
              <option value="Workshop">Workshops</option>
              <option value="Conference">Conferences & Summits</option>
              <option value="Fest">College Fests</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="closing-soon">Closing Soon 🔴</option>
              <option value="open">Reg Open 🟢</option>
              <option value="ongoing">Ongoing 🟣</option>
              <option value="upcoming">Upcoming 🟡</option>
              <option value="completed">Completed ⚫</option>
            </select>

            <button
              onClick={() => setSavedOnly(!savedOnly)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                savedOnly
                  ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/40'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${savedOnly ? 'fill-amber-500' : ''}`} />
              <span>Saved ({savedEventIds.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* VIEW MODE 1: MONTHLY GRID */}
      {viewMode === 'month' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="grid grid-cols-7 bg-slate-100 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-center text-xs font-bold text-slate-600 dark:text-slate-400 py-2.5">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-slate-200 dark:divide-slate-800/60 bg-white dark:bg-slate-900">
            {daysGrid.map((dateObj, idx) => {
              if (!dateObj) {
                return <div key={`empty-${idx}`} className="min-h-[115px] bg-slate-50/50 dark:bg-slate-950/40" />;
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
                      ? 'bg-[#B9A1E8]/15 ring-2 ring-inset ring-[#B9A1E8]'
                      : isToday
                      ? 'bg-[#D5FF72]/10 ring-1 ring-inset ring-[#D5FF72]/60'
                      : 'hover:bg-[#F8F5F0] dark:hover:bg-[#211A29]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-xs font-bold font-mono px-1.5 py-0.5 rounded ${
                        isToday
                          ? 'bg-[#D5FF72] text-[#211A29] font-extrabold'
                          : isSelected
                          ? 'bg-[#B9A1E8] text-[#211A29] font-extrabold'
                          : 'text-[#211A29] dark:text-[#F8F5F0]'
                      }`}
                    >
                      {dateObj.getDate()}
                    </span>
                    {dayMatches.length > 0 && (
                      <span className="text-[10px] font-mono font-extrabold text-pink-500">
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
                          className={`w-full text-left px-1.5 py-0.5 rounded border text-[10px] font-semibold truncate block transition-transform hover:scale-[0.98] cursor-pointer ${pillStyle}`}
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
                      <span className="text-[9px] font-mono text-[#6D4DA8] dark:text-[#D5FF72] font-bold block pl-1">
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
                className={`bg-white dark:bg-[#30253A] border rounded-2xl p-3 flex flex-col space-y-3 min-h-[260px] cursor-pointer transition-all ${
                  isSelected
                    ? 'border-[#B9A1E8] ring-2 ring-[#B9A1E8]/30'
                    : isToday
                    ? 'border-[#D5FF72]/70'
                    : 'border-[#E2D9EC] dark:border-[#B9A1E8]/20 hover:border-[#B9A1E8]/40'
                }`}
              >
                <div className="flex items-center justify-between border-b border-[#E2D9EC] dark:border-[#B9A1E8]/20 pb-2">
                  <div>
                    <div className="text-[11px] font-mono uppercase text-[#6E5C8A] dark:text-[#B9A1E8]">
                      {dateObj.toLocaleDateString('en-US', { weekday: 'short' })}
                    </div>
                    <div className={`text-lg font-extrabold font-mono ${isToday ? 'text-[#6D4DA8] dark:text-[#D5FF72]' : 'text-[#211A29] dark:text-[#F8F5F0]'}`}>
                      {dateObj.getDate()} {dateObj.toLocaleDateString('en-US', { month: 'short' })}
                    </div>
                  </div>
                  {isToday && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D5FF72] text-[#211A29]">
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
                    <div className="text-[11px] text-slate-400 italic py-4 text-center">No scheduled events</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SELECTED DATE SCHEDULE PANEL (Shown in Month & Week Views) */}
      {(viewMode === 'month' || viewMode === 'week') && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white font-mono font-extrabold text-sm">
                {selectedDate.getDate()}
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Schedule for {selectedDate.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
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
              className="px-3 py-1.5 text-xs font-semibold text-purple-600 dark:text-purple-400 bg-purple-500/10 border border-purple-500/30 rounded-xl hover:bg-purple-500/20 transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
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
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex items-center gap-1.5">
                          {getCategoryIcon(ev.eventType)}
                          <span className="font-bold text-slate-700 dark:text-slate-300">{ev.eventType}</span>
                          {m.isDeadline && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 font-bold border border-rose-500/30">
                              ⏰ Reg Deadline Today
                            </span>
                          )}
                          {m.isStart && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/30">
                              🚀 Starts Today
                            </span>
                          )}
                        </div>
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${calc.badgeBg}`}>
                          {calc.badgeEmoji} {calc.badgeLabel}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">{ev.title}</h4>

                      <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{ev.organizerOrInst} {ev.venue ? `• ${ev.venue}` : ''}</span>
                        </div>
                        {ev.eventTiming && (
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#6D4DA8] dark:text-[#D5FF72] shrink-0" />
                            <span>{ev.eventTiming}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleSaveEvent(ev.id)}
                          className={`px-2.5 py-1 rounded-lg border font-semibold flex items-center gap-1 cursor-pointer ${
                            isSaved
                              ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/40'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-500' : ''}`} />
                          <span>{isSaved ? 'Saved' : 'Save'}</span>
                        </button>

                        <button
                          onClick={() => exportIcs(ev)}
                          className="px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/30 font-semibold flex items-center gap-1 cursor-pointer"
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
                          className="px-3 py-1 font-semibold text-white bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg cursor-pointer"
                        >
                          Full Dates & Details
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
              Select a highlighted date above to view events, or switch to the Agenda tab to browse all upcoming dates.
            </div>
          )}
        </div>
      )}

      {/* VIEW MODE 3: AGENDA LIST VIEW */}
      {viewMode === 'agenda' && (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-[#211A29] dark:text-[#F8F5F0] flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#6D4DA8] dark:text-[#D5FF72]" />
            <span>Chronological Event Schedule & Deadlines ({sortedAgendaEvents.length})</span>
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
                  className="bg-white dark:bg-[#30253A] border border-[#E2D9EC] dark:border-[#B9A1E8]/20 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm hover:border-[#B9A1E8]/50 transition-all"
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
                      <span className="font-mono text-slate-500 dark:text-slate-400 font-semibold">{ev.organizerOrInst}</span>
                    </div>

                    <h4 className="text-base font-bold text-slate-900 dark:text-white">{ev.title}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{ev.description}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono pt-1 text-slate-600 dark:text-slate-300">
                      <span>🟢 Opens: <strong>{formatDateString(ev.registrationOpenDate || ev.announcementDate)}</strong></span>
                      <span className="text-rose-600 dark:text-rose-400">🔴 Closes: <strong>{formatDateString(ev.registrationDeadline)}</strong></span>
                      <span className="text-purple-600 dark:text-purple-400">🚀 Event: <strong>{formatDateString(ev.startDate)} – {formatDateString(ev.endDate)}</strong></span>
                      {ev.eventTiming && <span>⏰ {ev.eventTiming}</span>}
                    </div>
                  </div>

                  <div className="flex flex-col md:items-end gap-2 shrink-0 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 pt-3 md:pt-0 md:pl-4 text-xs">
                    <div className="md:text-right font-mono">
                      <div className="text-pink-600 dark:text-pink-400 font-bold">{calc.countdownLabel}</div>
                      <div className="text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">{ev.feeOrPrize}</div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => toggleSaveEvent(ev.id)}
                        className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border flex items-center gap-1 cursor-pointer ${
                          isSaved
                            ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/40'
                            : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-500' : ''}`} />
                        <span>{isSaved ? 'Saved' : 'Save'}</span>
                      </button>

                      <button
                        onClick={() => exportIcs(ev)}
                        className="px-2.5 py-1.5 text-xs font-semibold text-purple-600 dark:text-purple-400 bg-purple-500/10 border border-purple-500/30 rounded-lg hover:bg-purple-500/20 transition-all flex items-center gap-1 cursor-pointer"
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
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg cursor-pointer"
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
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-5 relative shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedCalendarEvent(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1.5 pr-6">
              <div className="flex items-center gap-2 text-xs font-bold text-[#6D4DA8] dark:text-[#D5FF72]">
                <CalendarIcon className="w-4 h-4 text-[#6D4DA8] dark:text-[#D5FF72]" />
                <span>COMPLETE EVENT SCHEDULE & TIMELINE</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selectedCalendarEvent.title}</h3>
              <p className="text-xs text-slate-500 font-semibold">
                {selectedCalendarEvent.organizerOrInst} • {selectedCalendarEvent.venue || selectedCalendarEvent.city}
              </p>
            </div>

            <div className="space-y-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-900 dark:text-white uppercase font-mono flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-pink-500" />
                <span>Dates & Timings Breakdown</span>
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-mono">📢 Announcement Date:</span>
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    {formatDateString(selectedCalendarEvent.announcementDate || selectedCalendarEvent.startDate)}
                  </div>
                </div>

                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-mono">🟢 Registration Opens:</span>
                  <div className="font-bold text-emerald-600 dark:text-emerald-400">
                    {formatDateString(selectedCalendarEvent.registrationOpenDate || selectedCalendarEvent.announcementDate)}
                  </div>
                </div>

                <div className="p-2.5 bg-rose-500/10 rounded-lg border border-rose-500/30 space-y-0.5">
                  <span className="text-[10px] text-rose-500 font-mono">🔴 Registration Deadline:</span>
                  <div className="font-extrabold text-rose-600 dark:text-rose-400">
                    {formatDateString(selectedCalendarEvent.registrationDeadline)}
                  </div>
                </div>

                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-mono">🚀 Event Dates:</span>
                  <div className="font-bold text-purple-600 dark:text-purple-400">
                    {formatDateString(selectedCalendarEvent.startDate)} — {formatDateString(selectedCalendarEvent.endDate)}
                  </div>
                </div>

                {selectedCalendarEvent.shortlistingDate && (
                  <div className="p-2.5 bg-amber-500/10 rounded-lg border border-amber-500/30 space-y-0.5 sm:col-span-2">
                    <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono">📋 Shortlisting / Result Announcement:</span>
                    <div className="font-bold text-amber-700 dark:text-amber-300">
                      {formatDateString(selectedCalendarEvent.shortlistingDate)}
                    </div>
                  </div>
                )}
              </div>

              {(selectedCalendarEvent.eventTiming || selectedCalendarEvent.reportingTime || selectedCalendarEvent.onlineJoiningTime) && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-1 text-xs text-amber-900 dark:text-amber-200">
                  {selectedCalendarEvent.reportingTime && (
                    <div className="font-bold flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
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

            <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-3">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase font-mono">Participation Checklist</span>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                {selectedCalendarEvent.checklist.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleSaveEvent(selectedCalendarEvent.id)}
                  className="px-3 py-2 text-xs font-semibold text-amber-600 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl hover:bg-amber-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Bookmark className={`w-4 h-4 ${savedEventIds.includes(selectedCalendarEvent.id) ? 'fill-amber-500' : ''}`} />
                  <span>{savedEventIds.includes(selectedCalendarEvent.id) ? 'Saved' : 'Save'}</span>
                </button>

                <button
                  onClick={() => exportIcs(selectedCalendarEvent)}
                  className="px-3 py-2 text-xs font-semibold text-purple-600 dark:text-purple-400 bg-purple-500/10 border border-purple-500/30 rounded-xl hover:bg-purple-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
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
                  className="px-4 py-2 text-xs font-bold text-[#211A29] bg-gradient-to-r from-[#D5FF72] to-[#B9A1E8] rounded-xl hover:opacity-90 flex items-center gap-1 cursor-pointer shadow-md"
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
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddCustomEvent}
            className="bg-white dark:bg-[#30253A] border border-[#E2D9EC] dark:border-[#B9A1E8]/20 rounded-2xl max-w-lg w-full p-6 space-y-4 relative shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-[#8E7AAE] hover:text-[#211A29] dark:hover:text-[#F8F5F0] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#6D4DA8] dark:text-[#D5FF72] font-bold text-xs">
                <CalendarIcon className="w-4 h-4" />
                <span>ADD EVENT TO CALENDAR</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Schedule Event or Deadline</h3>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Event Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Internal SIH Selection Round"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Organizer / College</label>
                  <input
                    type="text"
                    placeholder="e.g., Heritage CSE Dept"
                    value={customOrganizer}
                    onChange={(e) => setCustomOrganizer(e.target.value)}
                    className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Category</label>
                  <select
                    value={customEventType}
                    onChange={(e) => setCustomEventType(e.target.value)}
                    className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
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
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">End Date *</label>
                  <input
                    type="date"
                    required
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Reg Deadline *</label>
                  <input
                    type="date"
                    required
                    value={customDeadline}
                    onChange={(e) => setCustomDeadline(e.target.value)}
                    className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Timings</label>
                  <input
                    type="text"
                    placeholder="e.g., 10:00 AM – 4:00 PM IST"
                    value={customTiming}
                    onChange={(e) => setCustomTiming(e.target.value)}
                    className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Venue / Link</label>
                  <input
                    type="text"
                    placeholder="e.g., Main Auditorium / Zoom"
                    value={customVenue}
                    onChange={(e) => setCustomVenue(e.target.value)}
                    className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Official Registration URL (optional)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={customLink}
                  onChange={(e) => setCustomLink(e.target.value)}
                  className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Notes / Description</label>
                <textarea
                  rows={2}
                  placeholder="Key details, team size, or submission items..."
                  value={customDescription}
                  onChange={(e) => setCustomDescription(e.target.value)}
                  className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-slate-900 dark:text-white focus:outline-none focus:border-purple-500 resize-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 text-xs font-bold text-[#211A29] bg-gradient-to-r from-[#D5FF72] to-[#B9A1E8] hover:opacity-90 rounded-xl cursor-pointer shadow-md"
            >
              Add Event to Calendar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
