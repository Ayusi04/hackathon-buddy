import { useState, useEffect } from 'react';
import { 
  Trophy, Users, Calendar, Clock, ExternalLink, Sparkles, 
  Search, Plus, CheckSquare, X, MapPin, Bell, Navigation,
  CheckCircle2, Download, AlertCircle, Radio, School, Compass, Trash2, Check,
  Wrench, Building2, PartyPopper, UserCheck, Ticket
} from 'lucide-react';
import { TECH_EVENTS, INITIAL_TEAM_POSTS } from '../data/hackathons';
import { WB_EVENTS } from '../data/wbInstitutions';
import { TechEvent, TechCategory, TeamPost, HackathonReminder } from '../types';
import { computeEventDateStatus, formatDateString } from '../utils/dateUtils';
import { MonthlyEventCalendar } from './MonthlyEventCalendar';
import { useAuth } from '../context/AuthContext';
import {
  deleteUserReminderDoc,
  loadUserReminders,
  saveUserProjectIdea,
  saveUserReminder,
} from '../services/userDataService';
import { authFetch } from '../utils/authFetch';

interface HackathonRadarViewProps {
  onOpenAiBuddyWithContext: (context: string) => void;
}

// Kolkata City Center Coordinates (Esplanade / Park Street)
const KOLKATA_CENTER_COORDS = { lat: 22.5726, lng: 88.3639 };

function calculateHaversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function exportIcsCalendarFile(event: TechEvent) {
  const targetDate = new Date(event.registrationDeadline || event.startDate);
  const startDateStr = targetDate.toISOString().replace(/-|:|\.\d\d\d/g, '');
  const endDateStr = new Date(targetDate.getTime() + 2 * 3600000).toISOString().replace(/-|:|\.\d\d\d/g, '');

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Hackathon Buddy//Tech Radar Reminder//EN',
    'BEGIN:VEVENT',
    `SUMMARY:⏰ Deadline: ${event.title}`,
    `DESCRIPTION:Registration deadline for ${event.title} organized by ${event.organizer}. Official Link: ${event.link}`,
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
  link.setAttribute('download', `${event.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_deadline.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function HackathonRadarView({ onOpenAiBuddyWithContext }: HackathonRadarViewProps) {
  const [events] = useState<TechEvent[]>(TECH_EVENTS);
  const [teamPosts, setTeamPosts] = useState<TeamPost[]>(INITIAL_TEAM_POSTS);
  const [selectedEvent, setSelectedEvent] = useState<TechEvent | null>(null);
  
  // Primary Tabs
  const [activeTab, setActiveTab] = useState<'all' | 'near-me' | 'india-spotlight' | 'calendar' | 'reminders' | 'teams' | 'pitch-generator'>('all');

  // Event Category Filter
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [nearMeCityFilter, setNearMeCityFilter] = useState<string>('All');
  const [nearMeInstitutionFilter, setNearMeInstitutionFilter] = useState<string>('All');
  const [maxDistanceKmFilter] = useState<number>(200);

  const [spotlightTierFilter, setSpotlightTierFilter] = useState<string>('All');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('All');

  // User Geolocation state
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [locationStatusText, setLocationStatusText] = useState<string | null>(null);

  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid || '';

  // Reminders State (per-user Firestore)
  const [reminders, setReminders] = useState<HackathonReminder[]>([]);

  useEffect(() => {
    if (!uid) {
      setReminders([]);
      return;
    }
    loadUserReminders<HackathonReminder>(uid)
      .then(setReminders)
      .catch(() => {});
  }, [uid]);

  // Reminder Modal state
  const [reminderModalEvent, setReminderModalEvent] = useState<TechEvent | null>(null);
  const [reminderTiming, setReminderTiming] = useState<'24h' | '3d' | '1w' | 'custom'>('24h');
  const [reminderMethod, setReminderMethod] = useState<'in-app' | 'browser' | 'email'>('in-app');
  const [reminderEmail, setReminderEmail] = useState('');
  const [testNotificationToast, setTestNotificationToast] = useState<string | null>(null);

  // Post Team Modal state
  const [showPostTeamModal, setShowPostTeamModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newCreatorName, setNewCreatorName] = useState('');
  const [newCreatorRole, setNewCreatorRole] = useState('Full-Stack Developer');
  const [newRolesNeeded, setNewRolesNeeded] = useState<string[]>(['AI/ML Engineer']);
  const [newDescription, setNewDescription] = useState('');
  const [newContactHandle, setNewContactHandle] = useState('');

  // Pitch Generator state
  const [pitchTopic, setPitchTopic] = useState('AI for Smart City & Student Productivity in Kolkata');
  const [pitchTargetAudience, setPitchTargetAudience] = useState('University Professors & Hackathon Judges');
  const [pitchTechStack, setPitchTechStack] = useState('React, Tailwind CSS, Gemini API, Express');
  const [pitchLoading, setPitchLoading] = useState(false);
  const [generatedPitch, setGeneratedPitch] = useState<string | null>(null);

  // Ticking countdown clock
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getCountdown = (isoString: string) => {
    const target = new Date(isoString).getTime();
    const diff = target - now;
    if (diff <= 0) return 'DEADLINE PASSED';
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    return `${days}d ${hours}h ${mins}m ${secs}s`;
  };

  // Detect user geolocation
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatusText('Geolocation is not supported by your browser.');
      return;
    }
    setDetectingLocation(true);
    setLocationStatusText('Acquiring GPS position...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setUserCoords(coords);
        setDetectingLocation(false);
        setLocationStatusText(`📍 GPS Location set! (${coords.lat.toFixed(2)}°N, ${coords.lng.toFixed(2)}°E)`);
      },
      () => {
        setDetectingLocation(false);
        setLocationStatusText('Could not retrieve GPS position. Defaulting to Kolkata City Center.');
        setUserCoords(KOLKATA_CENTER_COORDS);
      },
      { timeout: 10000 }
    );
  };

  // Add a reminder
  const handleSaveReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reminderModalEvent) return;

    const targetTime = new Date(reminderModalEvent.registrationDeadline || reminderModalEvent.startDate).getTime();
    let offsetMs = 24 * 3600000;
    if (reminderTiming === '3d') offsetMs = 3 * 24 * 3600000;
    if (reminderTiming === '1w') offsetMs = 7 * 24 * 3600000;

    const reminderDateISO = new Date(Math.max(Date.now(), targetTime - offsetMs)).toISOString();

    const newReminder: HackathonReminder = {
      id: 'rem-' + Date.now(),
      hackathonId: reminderModalEvent.id,
      hackathonTitle: reminderModalEvent.title,
      registrationDeadline: reminderModalEvent.registrationDeadline || reminderModalEvent.startDate,
      remindTiming: reminderTiming,
      reminderDate: reminderDateISO,
      deliveryMethod: reminderMethod,
      userEmail: reminderEmail || firebaseUser?.email || 'student@hackathonbuddy.dev',
      createdAt: 'Just now'
    };

    const nextReminders = [newReminder, ...reminders];
    setReminders(nextReminders);
    if (uid) {
      void saveUserReminder(uid, newReminder as unknown as { id: string; hackathonId: string; hackathonTitle: string } & Record<string, unknown>).catch(() => {});
    }

    setReminderModalEvent(null);
    setTestNotificationToast(`🔔 Reminder configured for ${reminderModalEvent.title}! We will alert you ${reminderTiming} before deadline.`);
    setTimeout(() => setTestNotificationToast(null), 5000);
  };

  const handleDeleteReminder = (id: string) => {
    const next = reminders.filter((r) => r.id !== id);
    setReminders(next);
    if (uid) {
      void deleteUserReminderDoc(uid, id).catch(() => {});
    }
  };

  const handlePostTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName || !newCreatorName || !newDescription) return;

    const post: TeamPost = {
      id: 'tp-' + Date.now(),
      hackathonId: selectedEvent ? selectedEvent.id : events[0].id,
      hackathonTitle: selectedEvent ? selectedEvent.title : events[0].title,
      teamName: newTeamName,
      creatorName: newCreatorName,
      creatorRole: newCreatorRole,
      rolesNeeded: newRolesNeeded,
      description: newDescription,
      contactHandle: newContactHandle || '@developer on Discord',
      createdAt: 'Just now'
    };

    setTeamPosts([post, ...teamPosts]);
    setShowPostTeamModal(false);
    setNewTeamName('');
    setNewDescription('');
  };

  const handleGeneratePitch = async () => {
    setPitchLoading(true);
    setGeneratedPitch(null);
    try {
      const res = await authFetch('/api/gemini/generate-pitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: pitchTopic,
          targetAudience: pitchTargetAudience,
          techStack: pitchTechStack.split(',').map((s) => s.trim())
        })
      });
      const data = await res.json();
      if (data.pitch) {
        setGeneratedPitch(data.pitch);
        if (uid) {
          void saveUserProjectIdea(uid, {
            id: `pitch-${Date.now()}`,
            title: pitchTopic.slice(0, 180) || 'AI Pitch Idea',
            description: String(data.pitch).slice(0, 7000),
            techStack: pitchTechStack,
          }).catch(() => {});
        }
      } else {
        setGeneratedPitch('Failed to generate pitch script.');
      }
    } catch (err: any) {
      setGeneratedPitch('Error: ' + err.message);
    } finally {
      setPitchLoading(false);
    }
  };

  // Master Events Filtering Logic
  const filteredEvents = events.filter((ev) => {
    // 1. Search filter
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      ev.title.toLowerCase().includes(searchSearchMatch(searchLower, ev)) ||
      (ev.institution && ev.institution.toLowerCase().includes(searchLower)) ||
      (ev.city && ev.city.toLowerCase().includes(searchLower)) ||
      (ev.organizer && ev.organizer.toLowerCase().includes(searchLower)) ||
      (ev.speakerName && ev.speakerName.toLowerCase().includes(searchLower)) ||
      (ev.workshopHost && ev.workshopHost.toLowerCase().includes(searchLower)) ||
      ev.tags.some((t) => t.toLowerCase().includes(searchLower));

    if (!matchesSearch) return false;

    // 2. Tab Filter (Near me vs Spotlight vs All)
    if (activeTab === 'near-me' && !ev.isNearMe) return false;
    if (activeTab === 'india-spotlight' && !ev.isIndiaSpotlight) return false;

    // 3. Category Filter
    if (selectedCategoryFilter !== 'All' && ev.eventType !== selectedCategoryFilter) {
      return false;
    }

    // 4. Near Me specific sub-filters
    if (activeTab === 'near-me') {
      const matchesCity = nearMeCityFilter === 'All' ? true : ev.city === nearMeCityFilter;
      const matchesInst = nearMeInstitutionFilter === 'All' ? true : ev.institution?.includes(nearMeInstitutionFilter);
      const refCoords = userCoords || KOLKATA_CENTER_COORDS;
      const dist = ev.coordinates
        ? calculateHaversineKm(refCoords.lat, refCoords.lng, ev.coordinates.lat, ev.coordinates.lng)
        : ev.distanceKm || 0;

      const matchesDist = dist <= maxDistanceKmFilter;
      if (!matchesCity || !matchesInst || !matchesDist) return false;
    }

    // 5. Spotlight sub-filters
    if (activeTab === 'india-spotlight' && spotlightTierFilter !== 'All') {
      if (spotlightTierFilter === 'Govt' && ev.institutionType !== 'Government') return false;
      if (spotlightTierFilter === 'IIT/NIT/IIIT' && ev.institutionType !== 'IIT/NIT/IIIT') return false;
      if (spotlightTierFilter === 'Corporate' && ev.institutionType !== 'Corporate') return false;
    }

    return true;
  });

  function searchSearchMatch(search: string, ev: TechEvent): string {
    return ev.title.toLowerCase();
  }

  const filteredTeamPosts = teamPosts.filter((p) =>
    selectedRoleFilter === 'All' ? true : p.rolesNeeded.some((r) => r.includes(selectedRoleFilter))
  );

  const getCategoryIcon = (cat?: TechCategory) => {
    switch (cat) {
      case 'Hackathons & Competitions':
        return <Trophy className="w-3.5 h-3.5 text-[#44315F] dark:text-[#F6C5E8]" />;
      case 'Technology Workshops':
        return <Wrench className="w-3.5 h-3.5 text-[#44315F] dark:text-[#FFF0A8]" />;
      case 'Conferences & Tech Summits':
        return <Building2 className="w-3.5 h-3.5 text-[#44315F] dark:text-[#B8DFFF]" />;
      case 'College Fest Tech Events':
        return <PartyPopper className="w-3.5 h-3.5 text-[#6A528C] dark:text-[#DCD2FF]" />;
      default:
        return <Radio className="w-3.5 h-3.5 text-[#6A528C] dark:text-[#DCD2FF]" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* Test Notification Banner Alert */}
      {testNotificationToast && (
        <div className="y2k-chrome-surface text-[#44315F] p-3.5 rounded-2xl shadow-lg flex items-center justify-between animate-fade-in text-xs font-bold border border-[#FFF0A8]">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 animate-bounce shrink-0 text-[#44315F]" />
            <span>{testNotificationToast}</span>
          </div>
          <button onClick={() => setTestNotificationToast(null)} className="p-1 hover:bg-[#44315F]/10 rounded cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Header Lockup */}
      <div className="glass-panel-elevated rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full y2k-3d-badge text-xs font-rounded font-bold text-[#44315F]">
            <Radio className="w-3.5 h-3.5 text-[#44315F] animate-pulse" />
            <span>TECH RADAR — India's Tech Events & Opportunities Hub</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] tracking-tight font-display flex flex-wrap items-center gap-3">
            <span>Tech Radar Hub</span>
            <span className="text-xs font-mono bg-[#B8DFFF]/45 dark:bg-[#B8DFFF]/15 text-[#44315F] dark:text-[#B8DFFF] px-2.5 py-1 rounded-full border border-[#B8DFFF] dark:border-[#B8DFFF]/35 font-bold">
              Live Kolkata & India
            </span>
          </h1>
          <p className="text-sm text-[#6A528C] dark:text-[#DCD2FF]/85 max-w-3xl leading-relaxed">
            Centralized platform for Hackathons, AWS/GDG/NVIDIA Workshops, Tech Conferences, and University Fests (JU, IIT Kharagpur, CU, IEM, Heritage, Techno India, MAKAUT, IIIT Kalyani, SIH 2026). Set 1-click reminders and calendar sync.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('reminders')}
            className="px-3.5 py-2 text-xs font-bold text-[#44315F] y2k-chrome-surface hover:brightness-105 rounded-xl transition-all flex items-center gap-2 cursor-pointer"
          >
            <Bell className="w-4 h-4 text-[#44315F]" />
            <span>Reminders ({reminders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('pitch-generator')}
            className="px-4 py-2 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl transition-all flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Pitch Deck</span>
          </button>
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-[#DCD2FF]/70 dark:border-[#DCD2FF]/20 pb-2 overflow-x-auto">
        {[
          { id: 'all', label: 'ALL TECH EVENTS', badge: events.length },
          { id: 'near-me', label: 'HAPPENING NEAR ME (Kolkata)', badge: events.filter(h => h.isNearMe).length },
          { id: 'india-spotlight', label: 'INDIA SPOTLIGHT', badge: events.filter(h => h.isIndiaSpotlight).length },
          { id: 'calendar', label: 'MONTHLY EVENT CALENDAR' },
          { id: 'reminders', label: 'NEVER MISS A DEADLINE', badge: reminders.length },
          { id: 'teams', label: 'TEAM MATCHER BOARD', badge: teamPosts.length },
          { id: 'pitch-generator', label: 'AI PITCH GENERATOR' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2 text-xs font-rounded font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
              activeTab === tab.id
                ? 'y2k-holographic-btn text-[#44315F]'
                : 'glass-panel text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
            }`}
          >
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span className={`px-1.5 py-0.2 text-[10px] font-mono rounded-full font-extrabold ${
                activeTab === tab.id ? 'bg-[#44315F]/15 text-[#44315F]' : 'bg-[#DCD2FF]/50 dark:bg-[#44315F]/75 text-[#44315F] dark:text-[#FFF0A8]'
              }`}>
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Category Pills Sub-Bar (for Event Views) */}
      {(activeTab === 'all' || activeTab === 'near-me' || activeTab === 'india-spotlight') && (
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#DCD2FF]/60 dark:border-[#DCD2FF]/20">
            <span className="text-xs font-semibold text-[#6A528C] dark:text-[#DCD2FF] mr-2 shrink-0">Filter Event Type:</span>
            {[
              { label: 'All Categories', value: 'All' },
              { label: 'Hackathons & Competitions', value: 'Hackathons & Competitions' },
              { label: 'Technology Workshops', value: 'Technology Workshops' },
              { label: 'Conferences & Tech Summits', value: 'Conferences & Tech Summits' },
              { label: 'College Fest Tech Events', value: 'College Fest Tech Events' },
            ].map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategoryFilter(cat.value)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  selectedCategoryFilter === cat.value
                    ? 'bg-[#B8DFFF]/45 dark:bg-[#B8DFFF]/20 text-[#44315F] dark:text-[#FFF0A8] border-[#B8DFFF] shadow-sm'
                    : 'glass-panel text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
                }`}
              >
                <span>{cat.label}</span>
              </button>
            ))}
          </div>

          {/* Search & Location Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-4 rounded-2xl">
            <div className="relative flex-1 max-w-lg">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6A528C] dark:text-[#DCD2FF]" />
              <input
                type="text"
                placeholder="Search events by title, host, speaker, institution, tag (e.g. JU, AWS, Gemini, NVIDIA)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl pl-10 pr-4 py-2 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF] font-sans"
              />
            </div>

            {/* Sub-Filters for Near-Me */}
            {activeTab === 'near-me' && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleDetectLocation}
                  disabled={detectingLocation}
                  className="px-3 py-1.5 text-xs font-bold bg-[#B8DFFF]/45 dark:bg-[#B8DFFF]/15 border border-[#B8DFFF] dark:border-[#B8DFFF]/35 text-[#44315F] dark:text-[#B8DFFF] hover:brightness-105 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Navigation className={`w-3.5 h-3.5 ${detectingLocation ? 'animate-spin' : ''}`} />
                  <span>{detectingLocation ? 'Locating...' : 'Detect GPS Distance'}</span>
                </button>

                <select
                  value={nearMeCityFilter}
                  onChange={(e) => setNearMeCityFilter(e.target.value)}
                  className="bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs text-[#44315F] dark:text-[#FCFAFF] rounded-xl px-2.5 py-1.5 focus:outline-none cursor-pointer"
                >
                  <option value="All">All Cities (Kolkata & WB)</option>
                  <option value="Kolkata">Kolkata</option>
                  <option value="Kharagpur">Kharagpur (IIT)</option>
                  <option value="Kalyani">Kalyani (IIIT)</option>
                  <option value="Haringhata / Kalyani">Haringhata (MAKAUT)</option>
                </select>

                <select
                  value={nearMeInstitutionFilter}
                  onChange={(e) => setNearMeInstitutionFilter(e.target.value)}
                  className="bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs text-[#44315F] dark:text-[#FCFAFF] rounded-xl px-2.5 py-1.5 focus:outline-none cursor-pointer"
                >
                  <option value="All">All Institutions</option>
                  <option value="Jadavpur University">Jadavpur University</option>
                  <option value="IIT Kharagpur">IIT Kharagpur</option>
                  <option value="University of Calcutta">University of Calcutta</option>
                  <option value="IEM Salt Lake">IEM Salt Lake</option>
                  <option value="Heritage">Heritage Institute</option>
                  <option value="Techno India">Techno India</option>
                  <option value="MAKAUT">MAKAUT</option>
                  <option value="IIIT Kalyani">IIIT Kalyani</option>
                </select>
              </div>
            )}

            {/* Sub-Filters for Spotlight */}
            {activeTab === 'india-spotlight' && (
              <div className="flex items-center gap-1.5 bg-[#FCFAFF] dark:bg-[#291B3E] p-1 rounded-xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs">
                {['All', 'Govt', 'IIT/NIT/IIIT', 'Corporate'].map((tier) => (
                  <button
                    key={tier}
                    onClick={() => setSpotlightTierFilter(tier)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      spotlightTierFilter === tier
                        ? 'y2k-holographic-btn text-[#44315F]'
                        : 'text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Geolocation status message banner */}
      {locationStatusText && (
        <div className="text-xs text-[#44315F] dark:text-[#B8DFFF] font-mono bg-[#B8DFFF]/35 dark:bg-[#B8DFFF]/15 border border-[#B8DFFF] dark:border-[#B8DFFF]/35 p-2.5 rounded-xl flex items-center justify-between">
          <span>{locationStatusText}</span>
          <button onClick={() => setLocationStatusText(null)} className="text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* MAIN EVENTS DISPLAY GRID (ALL / NEAR ME / SPOTLIGHT) */}
      {(activeTab === 'all' || activeTab === 'near-me' || activeTab === 'india-spotlight') && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="space-y-0.5">
              <h2 className="text-xl font-bold text-[#44315F] dark:text-[#FCFAFF] font-display flex items-center gap-2">
                {activeTab === 'near-me' ? (
                  <>
                    <MapPin className="w-5 h-5 text-[#44315F] dark:text-[#F6C5E8]" />
                    <span>Happening Near Me 📍 (Kolkata & Eastern Region)</span>
                  </>
                ) : activeTab === 'india-spotlight' ? (
                  <>
                    <Radio className="w-5 h-5 text-[#44315F] dark:text-[#B8DFFF]" />
                    <span>India Spotlight 🇮🇳 (National Flagship Events)</span>
                  </>
                ) : (
                  <>
                    <Radio className="w-5 h-5 text-[#44315F] dark:text-[#FFF0A8] animate-pulse" />
                    <span>Tech Radar — All Verified Tech Events</span>
                  </>
                )}
              </h2>
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85">
                {activeTab === 'near-me'
                  ? 'Hackathons, workshops, & summits at Jadavpur University, IIT Kharagpur, CU, IEM, Heritage, Techno India, MAKAUT, and IIIT Kalyani.'
                  : activeTab === 'india-spotlight'
                  ? 'National challenges like SIH 2026, AWS Summits, Google Cloud Summit, NVIDIA AI Workshops, and IIT/NIT flagship techfests.'
                  : 'Complete directory of Hackathons, Workshops, Conferences, and College Fest events in India.'}
              </p>
            </div>
            <span className="text-xs font-mono text-[#44315F] dark:text-[#FFF0A8] font-bold bg-[#FFF0A8]/45 dark:bg-[#FFF0A8]/15 px-3 py-1 rounded-xl border border-[#FFF0A8] dark:border-[#FFF0A8]/35">
              {filteredEvents.length} Events Listed
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((ev) => {
              const refCoords = userCoords || KOLKATA_CENTER_COORDS;
              const calcDist = ev.coordinates
                ? calculateHaversineKm(refCoords.lat, refCoords.lng, ev.coordinates.lat, ev.coordinates.lng)
                : ev.distanceKm || 0;

              return (
                <div
                  key={ev.id}
                  className="glass-panel rounded-3xl p-6 transition-all flex flex-col justify-between space-y-4 shadow-sm group relative overflow-hidden hover:border-[#B8DFFF]"
                >
                  <div className="space-y-3">
                    {/* Event Category & Badge */}
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-extrabold text-[#44315F] dark:text-[#FCFAFF] bg-[#DCD2FF]/45 dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shrink-0">
                        {getCategoryIcon(ev.eventType)}
                        <span>{ev.badgeText || ev.eventType}</span>
                      </span>

                      {ev.isNearMe && calcDist > 0 && (
                        <span className="font-mono text-[11px] font-bold text-[#44315F] dark:text-[#B8DFFF] bg-[#B8DFFF]/40 dark:bg-[#B8DFFF]/15 px-2 py-0.5 rounded-full shrink-0">
                          📍 {calcDist} km
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-[#44315F] dark:text-[#FCFAFF] group-hover:text-[#6A528C] dark:group-hover:text-[#FFF0A8] transition-colors leading-snug font-display">
                      {ev.title}
                    </h3>
                    
                    <div className="text-xs font-semibold text-[#6A528C] dark:text-[#DCD2FF]/85 flex items-center gap-1">
                      <Compass className="w-3.5 h-3.5 text-[#6A528C] dark:text-[#B8DFFF]" />
                      <span>{ev.organizer} • {ev.venue || ev.city}</span>
                    </div>

                    {/* Workshop Host / Speaker Details if available */}
                    {(ev.workshopHost || ev.speakerName) && (
                      <div className="p-2.5 bg-[#FFF0A8]/35 dark:bg-[#FFF0A8]/10 border border-[#FFF0A8] dark:border-[#FFF0A8]/30 rounded-xl space-y-1 text-xs text-[#44315F] dark:text-[#FFF0A8]">
                        {ev.workshopHost && (
                          <div className="flex items-center gap-1.5 font-medium">
                            <Wrench className="w-3.5 h-3.5 shrink-0" />
                            <span>Host: {ev.workshopHost}</span>
                          </div>
                        )}
                        {ev.speakerName && (
                          <div className="flex items-center gap-1.5 text-[11px] opacity-90">
                            <UserCheck className="w-3.5 h-3.5 shrink-0" />
                            <span>Speaker: {ev.speakerName}</span>
                          </div>
                        )}
                      </div>
                    )}

                    <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85 line-clamp-2 leading-relaxed">
                      {ev.description}
                    </p>

                    {/* Deadline & Prize / Fee with Computed Status Badge */}
                    {(() => {
                      const dateStatus = computeEventDateStatus(
                        ev.registrationOpenDate,
                        ev.registrationDeadline,
                        ev.startDate,
                        ev.endDate,
                        ev.statusOverride
                      );
                      return (
                        <div className="p-3 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-2xl space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${dateStatus.badgeBg}`}>
                              {dateStatus.badgeEmoji} {dateStatus.badgeLabel}
                            </span>
                            <span className="font-bold text-[#44315F] dark:text-[#B8DFFF] font-mono">
                              {ev.entryFee || ev.prizePool}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-xs font-mono font-bold">
                            <span className="text-[#6A528C] dark:text-[#DCD2FF] text-[11px]">Deadline:</span>
                            <span className="text-[#44315F] dark:text-[#F6C5E8] tabular-nums">
                              {dateStatus.countdownLabel}
                            </span>
                          </div>
                        </div>
                      );
                    })()}

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {ev.tags.map((t, idx) => (
                        <span key={idx} className="text-[10px] bg-[#DCD2FF]/40 dark:bg-[#291B3E] text-[#44315F] dark:text-[#DCD2FF] border border-[#DCD2FF]/60 dark:border-[#DCD2FF]/20 px-2 py-0.5 rounded-lg font-mono">
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/20 flex items-center justify-between">
                    <button
                      onClick={() => setReminderModalEvent(ev)}
                      className="text-xs font-bold text-[#44315F] dark:text-[#FFF0A8] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      <span>Set Reminder</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedEvent(ev)}
                        className="text-xs font-bold text-[#6A528C] dark:text-[#B8DFFF] hover:underline cursor-pointer"
                      >
                        Details
                      </button>

                      <a
                        href={ev.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl transition-all flex items-center gap-1 cursor-pointer shadow-sm"
                      >
                        <span>Register</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: MONTHLY EVENT CALENDAR */}
      {activeTab === 'calendar' && (
        <MonthlyEventCalendar
          techEvents={events}
          wbEvents={WB_EVENTS}
          onOpenAiBuddyWithContext={onOpenAiBuddyWithContext}
        />
      )}

      {/* TAB: NEVER MISS A DEADLINE ⏰ */}
      {activeTab === 'reminders' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel-elevated p-6 rounded-3xl">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#44315F] dark:text-[#FFF0A8] font-bold text-lg font-display">
                <Bell className="w-5 h-5 text-[#44315F] dark:text-[#FFF0A8] animate-bounce" />
                <span>Never Miss A Deadline ⏰ — Personalized Reminder System</span>
              </div>
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85">
                Configure personalized alerts for registration deadlines, export 1-click `.ics` calendar files to Google Calendar, and monitor live ticking clocks.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  setTestNotificationToast('🔔 Test Alert: Your registration for JU HackSprint 2026 closes in 24 hours!');
                  setTimeout(() => setTestNotificationToast(null), 5000);
                }}
                className="px-3.5 py-2 text-xs font-bold text-[#44315F] y2k-chrome-surface rounded-xl hover:brightness-105 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Test Alert Banner</span>
              </button>
            </div>
          </div>

          {/* Active Reminders List */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-[#44315F] dark:text-[#FCFAFF] font-display flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF]" />
              <span>Your Configured Deadline Reminders ({reminders.length})</span>
            </h3>

            {reminders.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reminders.map((rem) => {
                  const evObj = events.find((h) => h.id === rem.hackathonId);

                  return (
                    <div
                      key={rem.id}
                      className="glass-panel rounded-3xl p-5 space-y-4 shadow-sm flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono text-[#44315F] dark:text-[#FFF0A8] font-bold bg-[#FFF0A8]/45 dark:bg-[#FFF0A8]/15 px-2.5 py-0.5 rounded-full border border-[#FFF0A8] dark:border-[#FFF0A8]/35">
                            Alert {rem.remindTiming} Before Deadline
                          </span>
                          <span className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF]">Method: {rem.deliveryMethod}</span>
                        </div>

                        <h4 className="text-base font-bold text-[#44315F] dark:text-[#FCFAFF] leading-snug font-display">
                          {rem.hackathonTitle}
                        </h4>

                        <div className="p-3 bg-[#FCFAFF] dark:bg-[#291B3E] rounded-2xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25 space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-[#6A528C] dark:text-[#DCD2FF]">
                            <span>Deadline Countdown:</span>
                            <span className="font-mono font-bold text-[#44315F] dark:text-[#F6C5E8]">
                              {getCountdown(rem.registrationDeadline)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/20 flex items-center justify-between">
                        {evObj && (
                          <button
                            onClick={() => exportIcsCalendarFile(evObj)}
                            className="text-xs text-[#44315F] dark:text-[#B8DFFF] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Export Calendar (.ics)</span>
                          </button>
                        )}

                        <button
                          onClick={() => handleDeleteReminder(rem.id)}
                          className="text-xs text-rose-500 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-12 text-center text-xs text-[#6A528C] dark:text-[#DCD2FF] glass-panel rounded-3xl space-y-2">
                <Bell className="w-8 h-8 text-[#6A528C] dark:text-[#B8DFFF] mx-auto" />
                <p>No active deadline reminders set yet. Browse Kolkata or India Spotlight events and click "Set Reminder"!</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: TEAM MATCHER BOARD */}
      {activeTab === 'teams' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <span className="text-xs text-[#6A528C] dark:text-[#DCD2FF] shrink-0">Filter Role Needed:</span>
              {['All', 'AI/ML', 'Frontend', 'Backend', 'UI/UX', 'Pitch'].map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRoleFilter(role)}
                  className={`px-3 py-1 text-xs rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${
                    selectedRoleFilter === role
                      ? 'bg-[#B8DFFF]/45 dark:bg-[#B8DFFF]/20 text-[#44315F] dark:text-[#FFF0A8] border-[#B8DFFF] font-bold'
                      : 'glass-panel text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowPostTeamModal(true)}
              className="px-4 py-2 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Post Team Listing</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeamPosts.map((post) => (
              <div
                key={post.id}
                className="glass-panel rounded-3xl p-5 space-y-4 hover:border-[#B8DFFF] transition-colors flex flex-col justify-between shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#6A528C] dark:text-[#DCD2FF]">
                    <span className="font-mono text-[#44315F] dark:text-[#FFF0A8] font-bold">{post.teamName}</span>
                    <span>{post.createdAt}</span>
                  </div>

                  <h3 className="text-base font-bold text-[#44315F] dark:text-[#FCFAFF] font-display">{post.hackathonTitle}</h3>
                  <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85 line-clamp-3 leading-relaxed">{post.description}</p>

                  <div className="space-y-1 pt-2">
                    <span className="text-[11px] font-mono text-[#6A528C] dark:text-[#B8DFFF] uppercase">Roles Needed:</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {post.rolesNeeded.map((r, i) => (
                        <span key={i} className="text-xs bg-[#DCD2FF]/45 dark:bg-[#291B3E] text-[#44315F] dark:text-[#FFF0A8] px-2.5 py-1 rounded-xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25 font-mono">
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/20 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[#6A528C] dark:text-[#DCD2FF]/75">Lead: </span>
                    <span className="text-[#44315F] dark:text-[#FCFAFF] font-semibold">{post.creatorName}</span>
                  </div>
                  <span className="text-[#44315F] dark:text-[#B8DFFF] font-mono font-bold">{post.contactHandle}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: AI PITCH GENERATOR */}
      {activeTab === 'pitch-generator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-5 shadow-sm">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-[#44315F] dark:text-[#FCFAFF] font-display">Hackathon Pitch Deck Generator</h2>
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85">
                Powered by Gemini 3.8 Flash. Enter your project idea to generate a structured pitch script for judges.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">Project Theme / Problem</label>
                <input
                  type="text"
                  value={pitchTopic}
                  onChange={(e) => setPitchTopic(e.target.value)}
                  className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">Target Audience</label>
                <input
                  type="text"
                  value={pitchTargetAudience}
                  onChange={(e) => setPitchTargetAudience(e.target.value)}
                  className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">Tech Stack Used</label>
                <input
                  type="text"
                  value={pitchTechStack}
                  onChange={(e) => setPitchTechStack(e.target.value)}
                  className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>

              <button
                onClick={handleGeneratePitch}
                disabled={pitchLoading}
                className="w-full py-3 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{pitchLoading ? 'Generating Pitch Script...' : 'Generate Hackathon Pitch'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 glass-panel-elevated rounded-3xl p-6 space-y-4 min-h-[400px]">
            <div className="flex items-center justify-between border-b border-[#DCD2FF]/60 dark:border-[#DCD2FF]/20 pb-3">
              <span className="text-xs font-mono text-[#44315F] dark:text-[#FFF0A8] font-bold">Generated Pitch Deck Outline</span>
              {generatedPitch && (
                <button
                  onClick={() => onOpenAiBuddyWithContext(`Refine Pitch: ${generatedPitch}`)}
                  className="text-xs font-bold text-[#44315F] dark:text-[#B8DFFF] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Refine with AI Mentor</span>
                </button>
              )}
            </div>

            {pitchLoading ? (
              <div className="flex flex-col items-center justify-center h-64 space-y-3">
                <Sparkles className="w-8 h-8 text-[#44315F] dark:text-[#B8DFFF] animate-spin" />
                <span className="text-xs text-[#6A528C] dark:text-[#DCD2FF] font-mono">Crafting winning pitch structure...</span>
              </div>
            ) : generatedPitch ? (
              <div className="prose prose-xs max-w-none text-[#44315F] dark:text-[#FCFAFF] whitespace-pre-line leading-relaxed font-sans">
                {generatedPitch}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center space-y-2 text-[#6A528C] dark:text-[#DCD2FF]/75">
                <Sparkles className="w-8 h-8 opacity-60" />
                <p className="text-xs">Fill out your project concept on the left and click Generate.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reminder Config Modal */}
      {reminderModalEvent && (
        <div className="fixed inset-0 z-50 bg-[#291B3E]/70 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={handleSaveReminder} className="glass-panel-elevated rounded-3xl max-w-md w-full p-6 space-y-5 relative shadow-2xl">
            <button
              type="button"
              onClick={() => setReminderModalEvent(null)}
              className="absolute top-4 right-4 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#44315F] dark:text-[#FFF0A8] font-bold text-sm">
                <Bell className="w-4 h-4" />
                <span>Configure Deadline Reminder</span>
              </div>
              <h3 className="text-base font-bold text-[#44315F] dark:text-[#FCFAFF] font-display">{reminderModalEvent.title}</h3>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-[#44315F] dark:text-[#DCD2FF]">When to notify me:</label>
                <div className="grid grid-cols-3 gap-2 mt-1.5">
                  {[
                    { id: '24h', label: '24 Hours Before' },
                    { id: '3d', label: '3 Days Before' },
                    { id: '1w', label: '1 Week Before' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setReminderTiming(t.id as any)}
                      className={`p-2 rounded-xl border text-center transition-all cursor-pointer font-bold ${
                        reminderTiming === t.id
                          ? 'bg-[#FFF0A8]/55 dark:bg-[#FFF0A8]/20 text-[#44315F] dark:text-[#FFF0A8] border-[#FFF0A8]'
                          : 'bg-[#FCFAFF] dark:bg-[#291B3E] border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[#6A528C] dark:text-[#DCD2FF]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#44315F] dark:text-[#DCD2FF]">Delivery Channel:</label>
                <div className="grid grid-cols-3 gap-2 mt-1.5">
                  {[
                    { id: 'in-app', label: 'In-App Radar' },
                    { id: 'browser', label: 'Browser Push' },
                    { id: 'email', label: 'Email Digest' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setReminderMethod(m.id as any)}
                      className={`p-2 rounded-xl border text-center transition-all cursor-pointer font-bold ${
                        reminderMethod === m.id
                          ? 'bg-[#B8DFFF]/45 dark:bg-[#B8DFFF]/20 text-[#44315F] dark:text-[#B8DFFF] border-[#B8DFFF]'
                          : 'bg-[#FCFAFF] dark:bg-[#291B3E] border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[#6A528C] dark:text-[#DCD2FF]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {reminderMethod === 'email' && (
                <div>
                  <label className="font-semibold text-[#44315F] dark:text-[#DCD2FF]">Notification Email Address:</label>
                  <input
                    type="email"
                    required
                    placeholder="student@example.com"
                    value={reminderEmail}
                    onChange={(e) => setReminderEmail(e.target.value)}
                    className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                  />
                </div>
              )}
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => exportIcsCalendarFile(reminderModalEvent)}
                className="px-3 py-2 text-xs font-bold text-[#44315F] y2k-chrome-surface rounded-xl hover:brightness-105 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Google/iCal (.ics)</span>
              </button>

              <button
                type="submit"
                className="px-4 py-2 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Save Reminder</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Event Details Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-[#291B3E]/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel-elevated rounded-3xl max-w-lg w-full p-6 space-y-5 relative shadow-2xl">
            <button
              onClick={() => setSelectedEvent(null)}
              className="absolute top-4 right-4 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono text-[#44315F] dark:text-[#B8DFFF] font-bold">{selectedEvent.organizer}</span>
                {selectedEvent.institution && (
                  <span className="text-[10px] bg-[#DCD2FF]/45 dark:bg-[#291B3E] text-[#44315F] dark:text-[#FCFAFF] px-2 py-0.5 rounded-full font-mono">
                    {selectedEvent.institution}
                  </span>
                )}
              </div>
              <h3 className="text-xl font-bold text-[#44315F] dark:text-[#FCFAFF] font-display">{selectedEvent.title}</h3>
              
              {selectedEvent.workshopHost && (
                <div className="text-xs font-medium text-[#44315F] dark:text-[#FFF0A8] bg-[#FFF0A8]/35 dark:bg-[#FFF0A8]/15 p-2 rounded-xl border border-[#FFF0A8] dark:border-[#FFF0A8]/35">
                  🛠️ Hosted by: {selectedEvent.workshopHost} {selectedEvent.speakerName ? `| Speaker: ${selectedEvent.speakerName}` : ''}
                </div>
              )}

              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF] leading-relaxed">{selectedEvent.description}</p>
            </div>

            <div className="space-y-2 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/20 pt-3">
              <span className="text-xs font-semibold text-[#44315F] dark:text-[#FCFAFF] uppercase font-mono">Event Requirements & Checklist</span>
              <ul className="space-y-1.5 text-xs text-[#44315F] dark:text-[#FCFAFF]">
                {selectedEvent.checklist.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/20">
              <button
                onClick={() => {
                  setSelectedEvent(null);
                  setActiveTab('teams');
                }}
                className="text-xs font-bold text-[#44315F] dark:text-[#FFF0A8] hover:underline cursor-pointer"
              >
                Find Teammates →
              </button>

              <a
                href={selectedEvent.link}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <span>Go to Official Event Page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Post Team Modal */}
      {showPostTeamModal && (
        <div className="fixed inset-0 z-50 bg-[#291B3E]/70 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={handlePostTeam} className="glass-panel-elevated rounded-3xl max-w-lg w-full p-6 space-y-4 relative shadow-2xl">
            <button
              type="button"
              onClick={() => setShowPostTeamModal(false)}
              className="absolute top-4 right-4 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-[#44315F] dark:text-[#FCFAFF] font-display">Post Team Member Listing</h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">Team Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. KolkataByteCraft"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">Your Name & Role</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={newCreatorName}
                    onChange={(e) => setNewCreatorName(e.target.value)}
                    className="bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Full-Stack Lead (JU)"
                    value={newCreatorRole}
                    onChange={(e) => setNewCreatorRole(e.target.value)}
                    className="bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">Project Goal</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe your project concept..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF] resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">Contact Handle</label>
                <input
                  type="text"
                  placeholder="e.g. @devname on Discord or Telegram"
                  value={newContactHandle}
                  onChange={(e) => setNewContactHandle(e.target.value)}
                  className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl cursor-pointer"
            >
              Publish Team Listing
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
