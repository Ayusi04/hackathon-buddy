import { useState, useEffect } from 'react';
import { 
  School, GraduationCap, Building2, MapPin, Search, ExternalLink, 
  CheckCircle2, Clock, Sparkles, Star, Bell, ShieldCheck, Download, 
  Filter, Calendar, ChevronRight, X, AlertCircle, RefreshCw, BookOpen, UserCheck
} from 'lucide-react';
import { WB_INSTITUTIONS, WB_EVENTS } from '../data/wbInstitutions';
import { WBInstitution, WBEvent, InstitutionCategory, EligibilityScope } from '../types';
import { computeEventDateStatus } from '../utils/dateUtils';
import { useAuth } from '../context/AuthContext';
import { loadWorkspaceState, saveWorkspaceStatePatch } from '../services/userDataService';
import { authFetch } from '../utils/authFetch';

interface WBInstitutionRadarViewProps {
  onOpenAiBuddyWithContext?: (context: string) => void;
}

export function WBInstitutionRadarView({ onOpenAiBuddyWithContext }: WBInstitutionRadarViewProps) {
  const { firebaseUser } = useAuth();
  const uid = firebaseUser?.uid || '';
  // Institutions & Events State
  const [institutions] = useState<WBInstitution[]>(WB_INSTITUTIONS);
  const [events, setEvents] = useState<WBEvent[]>(WB_EVENTS);

  // Selected Institution for Detailed Profile Modal
  const [selectedInstitutionProfile, setSelectedInstitutionProfile] = useState<WBInstitution | null>(null);
  const [selectedEventDetails, setSelectedEventDetails] = useState<WBEvent | null>(null);

  // User Followed Home Institution (per-user Firestore)
  const [followedInstId, setFollowedInstId] = useState<string>('inst-ju');

  useEffect(() => {
    if (!uid) {
      setFollowedInstId('inst-ju');
      return;
    }
    loadWorkspaceState(uid)
      .then((ws) => {
        if (ws.followedInstitutionId) setFollowedInstId(ws.followedInstitutionId);
      })
      .catch(() => {});
  }, [uid]);

  const handleSetFollowedInstitution = (id: string) => {
    setFollowedInstId(id);
    if (uid) {
      void saveWorkspaceStatePatch(uid, { followedInstitutionId: id }).catch(() => {});
    }
  };

  const followedInstObj = institutions.find(i => i.id === followedInstId) || institutions[0];

  // Active Primary Tab: 'directory' | 'open-events' | 'followed-feed' | 'ai-crawler'
  const [activeTab, setActiveTab] = useState<'directory' | 'open-events' | 'followed-feed' | 'ai-crawler'>('directory');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All');
  const [selectedEligibility, setSelectedEligibility] = useState<string>('All');
  const [wbjeeOnlyFilter, setWbjeeOnlyFilter] = useState(false);
  const [govtOnlyFilter, setGovtOnlyFilter] = useState(false);

  // AI Live Event Crawler State
  const [crawlingLoading, setCrawlingLoading] = useState(false);
  const [crawledEvents, setCrawledEvents] = useState<WBEvent[]>([]);
  const [crawlerQuery, setCrawlerQuery] = useState('Jadavpur University & MAKAUT tech events');

  // Live countdown ticker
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
    return `${days}d ${hours}h ${mins}m`;
  };

  // Run AI live discovery crawl
  const handleRunLiveCrawl = async () => {
    setCrawlingLoading(true);
    try {
      const res = await authFetch('/api/wb-institutions/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          institutionName: crawlerQuery,
          district: selectedDistrict,
          category: selectedCategory
        })
      });
      const data = await res.json();
      if (Array.isArray(data.events) && data.events.length > 0) {
        setCrawledEvents(data.events);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCrawlingLoading(false);
    }
  };

  // 1-Click Calendar Download
  const handleExportIcs = (event: WBEvent) => {
    const targetDate = new Date(event.registrationDeadline || event.startDate);
    const startDateStr = targetDate.toISOString().replace(/-|:|\.\d\d\d/g, '');
    const endDateStr = new Date(targetDate.getTime() + 2 * 3600000).toISOString().replace(/-|:|\.\d\d\d/g, '');

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Hackathon Buddy//WB Institution Radar//EN',
      'BEGIN:VEVENT',
      `SUMMARY:🎓 Deadline: ${event.title}`,
      `DESCRIPTION:${event.description}. Official Reg: ${event.officialRegLink}`,
      `LOCATION:${event.institutionName}, ${event.city}`,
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
  };

  // Filtered Institutions
  const filteredInstitutions = institutions.filter((inst) => {
    const matchesSearch =
      !searchQuery ||
      inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.district.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'All' ? true : inst.category === selectedCategory;
    const matchesDistrict = selectedDistrict === 'All' ? true : inst.district === selectedDistrict;
    const matchesWbjee = !wbjeeOnlyFilter || inst.isWbjee;
    const matchesGovt = !govtOnlyFilter || inst.isGovernment;

    return matchesSearch && matchesCategory && matchesDistrict && matchesWbjee && matchesGovt;
  });

  // Filtered Events
  const filteredEvents = events.filter((ev) => {
    const matchesSearch =
      !searchQuery ||
      ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.institutionName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.subCategory.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.city.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'All' ? true : ev.institutionCategory === selectedCategory;
    const matchesDistrict = selectedDistrict === 'All' ? true : ev.district === selectedDistrict;
    const matchesEligibility = selectedEligibility === 'All' ? true : ev.eligibilityScope === selectedEligibility;

    if (activeTab === 'open-events' && ev.eligibilityScope === 'Restricted to Home Campus') {
      return false;
    }

    if (activeTab === 'followed-feed' && ev.institutionId !== followedInstId) {
      return false;
    }

    return matchesSearch && matchesCategory && matchesDistrict && matchesEligibility;
  });

  // Unique list of districts in WB dataset for dropdown
  const wbDistricts = Array.from(new Set(institutions.map(i => i.district))).sort();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* Top Lockup Header */}
      <div className="glass-panel-elevated rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DCD2FF]/50 dark:bg-[#44315F]/75 border border-[#DCD2FF] dark:border-[#DCD2FF]/35 text-xs font-rounded font-bold text-[#44315F] dark:text-[#FFF0A8]">
            <GraduationCap className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF]" />
            <span>WB INSTITUTION RADAR — West Bengal's Complete College Discovery System</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-rounded text-[#44315F] dark:text-[#FCFAFF] tracking-tight flex flex-wrap items-center gap-3">
            <span>West Bengal Colleges &amp; Universities Hub</span>
            <span className="text-xs font-mono bg-[#B8DFFF]/45 dark:bg-[#B8DFFF]/15 text-[#44315F] dark:text-[#B8DFFF] px-2.5 py-1 rounded-full border border-[#B8DFFF] dark:border-[#B8DFFF]/35 font-bold">
              60+ Institutions Tracked
            </span>
          </h1>
          <p className="text-sm text-[#6A528C] dark:text-[#DCD2FF]/85 max-w-3xl leading-relaxed">
            Discover technology events, hackathons, robotics competitions, workshops, and college techfests organized across Government Engineering Colleges, State Universities, Private Colleges, WBJEE participating institutes, and Central Institutions across West Bengal.
          </p>
        </div>

        {/* Follow Home Institution Quick Picker */}
        <div className="glass-panel p-3.5 rounded-2xl space-y-1.5 shrink-0 max-w-xs">
          <div className="flex items-center gap-1.5 text-xs font-rounded font-bold text-[#44315F] dark:text-[#FFF0A8]">
            <Star className="w-3.5 h-3.5 fill-[#FFF0A8] text-[#44315F] dark:text-[#FFF0A8]" />
            <span>Follow Your Home Institution</span>
          </div>
          <select
            value={followedInstId}
            onChange={(e) => handleSetFollowedInstitution(e.target.value)}
            className="w-full bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF] cursor-pointer"
          >
            {institutions.map((inst) => (
              <option key={inst.id} value={inst.id}>
                {inst.shortName} — {inst.name} ({inst.city})
              </option>
            ))}
          </select>
          <div className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF]/80 truncate">
            Selected: <span className="font-bold text-[#44315F] dark:text-[#B8DFFF]">{followedInstObj.name}</span>
          </div>
        </div>
      </div>

      {/* Main Tab Bar */}
      <div className="flex items-center gap-2 border-b border-[#DCD2FF]/60 dark:border-[#DCD2FF]/15 pb-2 overflow-x-auto">
        {[
          { id: 'directory', label: 'INSTITUTIONS DIRECTORY', badge: filteredInstitutions.length },
          { id: 'open-events', label: 'OPEN TO ALL STUDENTS EVENTS', badge: events.filter(e => e.eligibilityScope !== 'Restricted to Home Campus').length },
          { id: 'followed-feed', label: `MY CAMPUS FEED (${followedInstObj.shortName})`, badge: events.filter(e => e.institutionId === followedInstId).length },
          { id: 'ai-crawler', label: 'LIVE AI DISCOVERY CRAWLER' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${
              activeTab === tab.id
                ? 'y2k-holographic-btn text-[#44315F] shadow-md'
                : 'glass-panel text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
            }`}
          >
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span className={`px-1.5 py-0.2 text-[10px] font-mono rounded-full font-extrabold ${
                activeTab === tab.id ? 'bg-[#44315F]/15 text-[#44315F]' : 'bg-[#DCD2FF]/50 dark:bg-[#44315F] text-[#44315F] dark:text-[#DCD2FF]'
              }`}>
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="glass-panel p-4 rounded-2xl space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6A528C] dark:text-[#DCD2FF]/70" />
            <input
              type="text"
              placeholder="Search by college name, city, fest (e.g., Jadavpur, Heritage, Srijan, MAKAUT)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl pl-10 pr-4 py-2 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF] font-sans"
            />
          </div>

          {/* Category Dropdown */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[#44315F] dark:text-[#FCFAFF] rounded-xl px-3 py-2 font-medium focus:outline-none cursor-pointer"
            >
              <option value="All">All Categories (Govt, Private, Univ)</option>
              <option value="Government Engineering Colleges">Government Engineering Colleges</option>
              <option value="Private Engineering Colleges">Private Engineering Colleges</option>
              <option value="State Universities">State Universities</option>
              <option value="Private Universities">Private Universities</option>
              <option value="Central & National Institutions">Central & National Institutions</option>
            </select>

            {/* District Dropdown */}
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[#44315F] dark:text-[#FCFAFF] rounded-xl px-3 py-2 font-medium focus:outline-none cursor-pointer"
            >
              <option value="All">All Districts in WB</option>
              {wbDistricts.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            {/* Eligibility Scope Dropdown */}
            {activeTab !== 'directory' && (
              <select
                value={selectedEligibility}
                onChange={(e) => setSelectedEligibility(e.target.value)}
                className="bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[#44315F] dark:text-[#FCFAFF] rounded-xl px-3 py-2 font-medium focus:outline-none cursor-pointer"
              >
                <option value="All">All Eligibility Rules</option>
                <option value="Open to All Colleges">Open to All Colleges</option>
                <option value="Open to All Universities">Open to All Universities</option>
                <option value="Restricted to Home Campus">Restricted to Home Campus</option>
              </select>
            )}
          </div>
        </div>

        {/* Quick Toggles: WBJEE & Govt */}
        <div className="flex items-center gap-4 text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF] pt-1 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/15">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={wbjeeOnlyFilter}
              onChange={(e) => setWbjeeOnlyFilter(e.target.checked)}
              className="rounded accent-[#44315F] cursor-pointer"
            />
            <span>WBJEE Participating Colleges</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={govtOnlyFilter}
              onChange={(e) => setGovtOnlyFilter(e.target.checked)}
              className="rounded accent-[#44315F] cursor-pointer"
            />
            <span>Government &amp; State Institutions Only</span>
          </label>
        </div>
      </div>

      {/* TAB 1: INSTITUTIONS DIRECTORY */}
      {activeTab === 'directory' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h2 className="text-xl font-bold font-rounded text-[#44315F] dark:text-[#FCFAFF] flex items-center gap-2">
                <School className="w-5 h-5 text-[#44315F] dark:text-[#B8DFFF]" />
                <span>West Bengal Colleges &amp; Universities Directory</span>
              </h2>
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
                Explore government, autonomous, state, and private engineering institutions throughout West Bengal.
              </p>
            </div>
            <span className="text-xs font-mono text-[#44315F] dark:text-[#FFF0A8] font-bold bg-[#DCD2FF]/45 dark:bg-[#44315F] px-3 py-1 rounded-full border border-[#DCD2FF] dark:border-[#DCD2FF]/30">
              {filteredInstitutions.length} Institutions
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInstitutions.map((inst) => {
              const isFollowed = inst.id === followedInstId;
              const instEvents = events.filter(e => e.institutionId === inst.id);

              return (
                <div
                  key={inst.id}
                  className="glass-panel creative-card-border rounded-3xl p-6 transition-all flex flex-col justify-between space-y-4 group relative"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#44315F] dark:text-[#DCD2FF] bg-[#DCD2FF]/50 dark:bg-[#44315F] border border-[#DCD2FF] dark:border-[#DCD2FF]/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <span>{inst.logoBadge}</span>
                      </span>

                      <div className="flex items-center gap-1">
                        {inst.isGovernment && (
                          <span className="text-[10px] bg-[#B8DFFF]/45 dark:bg-[#B8DFFF]/15 text-[#44315F] dark:text-[#B8DFFF] border border-[#B8DFFF] dark:border-[#B8DFFF]/35 px-2 py-0.5 rounded-full font-bold">
                            Govt
                          </span>
                        )}
                        {inst.isWbjee && (
                          <span className="text-[10px] bg-[#FFF0A8]/55 dark:bg-[#FFF0A8]/15 text-[#44315F] dark:text-[#FFF0A8] border border-[#FFF0A8] dark:border-[#FFF0A8]/35 px-2 py-0.5 rounded-full font-bold">
                            WBJEE
                          </span>
                        )}
                      </div>
                    </div>

                    <h3 className="text-lg font-bold font-rounded text-[#44315F] dark:text-[#FCFAFF] transition-colors leading-snug">
                      {inst.name}
                    </h3>

                    <div className="flex items-center gap-2 text-xs text-[#6A528C] dark:text-[#DCD2FF]/80 font-semibold">
                      <MapPin className="w-3.5 h-3.5 text-[#44315F] dark:text-[#F6C5E8]" />
                      <span>{inst.city}, {inst.district} District</span>
                      <span>• Estd. {inst.establishedYear}</span>
                    </div>

                    <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85 line-clamp-2 leading-relaxed">
                      {inst.description}
                    </p>

                    {/* Popular Fests Badges */}
                    {inst.popularTechFests && (
                      <div className="space-y-1">
                        <span className="text-[10px] font-rounded font-bold text-[#6A528C] dark:text-[#DCD2FF]/75 uppercase">Popular Fests &amp; Hackathons:</span>
                        <div className="flex flex-wrap gap-1">
                          {inst.popularTechFests.map((fest, idx) => (
                            <span key={idx} className="text-[10px] bg-[#FCFAFF] dark:bg-[#291B3E] text-[#44315F] dark:text-[#DCD2FF] px-2 py-0.5 rounded-full border border-[#DCD2FF] dark:border-[#DCD2FF]/20 font-mono">
                              🎉 {fest}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/15 flex items-center justify-between">
                    <button
                      onClick={() => handleSetFollowedInstitution(inst.id)}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-xl border transition-all flex items-center gap-1 cursor-pointer ${
                        isFollowed
                          ? 'bg-[#FFF0A8]/55 dark:bg-[#FFF0A8]/15 text-[#44315F] dark:text-[#FFF0A8] border-[#FFF0A8] font-bold'
                          : 'bg-[#FCFAFF] dark:bg-[#291B3E] border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${isFollowed ? 'fill-[#FFF0A8] text-[#44315F] dark:text-[#FFF0A8]' : ''}`} />
                      <span>{isFollowed ? 'Following' : 'Follow'}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedInstitutionProfile(inst)}
                        className="px-3 py-1.5 text-xs font-bold text-[#44315F] y2k-holographic-btn rounded-xl transition-all flex items-center gap-1 cursor-pointer shadow-sm"
                      >
                        <span>Profile &amp; Events ({instEvents.length})</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2 & 3: EVENTS LISTINGS (OPEN TO ALL / FOLLOWED FEED) */}
      {(activeTab === 'open-events' || activeTab === 'followed-feed') && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h2 className="text-xl font-bold font-rounded text-[#44315F] dark:text-[#FCFAFF] flex items-center gap-2">
                {activeTab === 'followed-feed' ? (
                  <>
                    <Star className="w-5 h-5 text-[#44315F] dark:text-[#FFF0A8] fill-[#FFF0A8]" />
                    <span>Personalized Feed: {followedInstObj.name}</span>
                  </>
                ) : (
                  <>
                    <GlobeIcon className="w-5 h-5 text-[#44315F] dark:text-[#B8DFFF]" />
                    <span>Open To All Students Events in West Bengal</span>
                  </>
                )}
              </h2>
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
                {activeTab === 'followed-feed'
                  ? `Events, hackathons, and workshops hosted by ${followedInstObj.name}.`
                  : 'Events organized by West Bengal institutions open to participants from any college or university.'}
              </p>
            </div>
            <span className="text-xs font-mono text-[#44315F] dark:text-[#FFF0A8] font-bold bg-[#DCD2FF]/45 dark:bg-[#44315F] px-3 py-1 rounded-full border border-[#DCD2FF] dark:border-[#DCD2FF]/30">
              {filteredEvents.length} Events Listed
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((ev) => (
              <div
                key={ev.id}
                className="glass-panel creative-card-border rounded-3xl p-6 transition-all flex flex-col justify-between space-y-4 group relative"
              >
                <div className="space-y-3">
                  {/* Eligibility & Verified Source Pill */}
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-extrabold text-[#44315F] dark:text-[#DCD2FF] bg-[#DCD2FF]/50 dark:bg-[#44315F] border border-[#DCD2FF] dark:border-[#DCD2FF]/35 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shrink-0">
                      <GraduationCap className="w-3.5 h-3.5 text-[#44315F] dark:text-[#B8DFFF]" />
                      <span>{ev.eligibilityScope}</span>
                    </span>

                    {ev.sourceVerification?.isVerified && (
                      <span className="font-mono text-[10px] font-bold text-[#44315F] dark:text-[#B8DFFF] bg-[#B8DFFF]/45 dark:bg-[#B8DFFF]/15 border border-[#B8DFFF] dark:border-[#B8DFFF]/35 px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                        <ShieldCheck className="w-3 h-3 text-[#44315F] dark:text-[#B8DFFF]" />
                        <span>Verified</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold font-rounded text-[#44315F] dark:text-[#FCFAFF] transition-colors leading-snug">
                    {ev.title}
                  </h3>

                  <div className="text-xs font-semibold text-[#6A528C] dark:text-[#DCD2FF]/80 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5 text-[#44315F] dark:text-[#F6C5E8]" />
                    <span>{ev.institutionName} • {ev.city}</span>
                  </div>

                  <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85 line-clamp-2 leading-relaxed">
                    {ev.description}
                  </p>

                  {/* Deadline & Fee with Computed Status Badge */}
                  {(() => {
                    const dateStatus = computeEventDateStatus(
                      ev.registrationOpenDate,
                      ev.registrationDeadline,
                      ev.startDate,
                      ev.endDate,
                      ev.statusOverride
                    );
                    return (
                      <div className="p-3 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/20 rounded-xl space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${dateStatus.badgeBg}`}>
                            {dateStatus.badgeEmoji} {dateStatus.badgeLabel}
                          </span>
                          <span className="font-bold text-[#44315F] dark:text-[#FFF0A8] font-mono">
                            {ev.fee || ev.prizes}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs font-mono font-bold">
                          <span className="text-[#6A528C] dark:text-[#DCD2FF]/75 text-[11px]">Deadline:</span>
                          <span className="text-[#44315F] dark:text-[#F6C5E8] tabular-nums">
                            {dateStatus.countdownLabel}
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="pt-4 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/15 flex items-center justify-between">
                  <button
                    onClick={() => handleExportIcs(ev)}
                    className="text-xs font-semibold text-[#44315F] dark:text-[#B8DFFF] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>.ics Calendar</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedEventDetails(ev)}
                      className="text-xs font-semibold text-[#44315F] dark:text-[#FFF0A8] hover:underline cursor-pointer"
                    >
                      Details
                    </button>

                    <a
                      href={ev.officialRegLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 text-xs font-bold text-[#44315F] y2k-holographic-btn rounded-xl transition-all flex items-center gap-1 cursor-pointer shadow-sm"
                    >
                      <span>Official Register</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: LIVE AI DISCOVERY CRAWLER */}
      {activeTab === 'ai-crawler' && (
        <div className="glass-panel-elevated rounded-3xl p-6 space-y-6 shadow-sm">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#44315F] dark:text-[#FFF0A8] font-bold font-rounded text-lg">
              <Sparkles className="w-5 h-5 text-[#44315F] dark:text-[#B8DFFF] animate-spin" />
              <span>Smart Event Discovery — Institutional Crawler</span>
            </div>
            <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85">
              Continuously crawls official West Bengal university portals, engineering college notice boards, and RSS feeds to synthesize newly announced technical events with source links.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Enter College or University Name (e.g. Jadavpur University, KGEC, Heritage, NIT Durgapur)..."
              value={crawlerQuery}
              onChange={(e) => setCrawlerQuery(e.target.value)}
              className="flex-1 bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl px-3.5 py-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
            />

            <button
              onClick={handleRunLiveCrawl}
              disabled={crawlingLoading}
              className="px-5 py-2.5 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shrink-0"
            >
              <RefreshCw className={`w-4 h-4 ${crawlingLoading ? 'animate-spin' : ''}`} />
              <span>{crawlingLoading ? 'Crawling Institutional Portals...' : 'Discover Newly Announced Events'}</span>
            </button>
          </div>

          {crawlingLoading ? (
            <div className="p-12 text-center text-xs text-[#6A528C] dark:text-[#DCD2FF] bg-[#FCFAFF] dark:bg-[#291B3E] rounded-2xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25 space-y-3">
              <Sparkles className="w-8 h-8 text-[#44315F] dark:text-[#B8DFFF] animate-spin mx-auto" />
              <p className="font-mono">Verifying RSS feeds &amp; official notice boards across West Bengal...</p>
            </div>
          ) : crawledEvents.length > 0 ? (
            <div className="space-y-4 pt-2">
              <h3 className="text-sm font-bold font-rounded text-[#44315F] dark:text-[#FCFAFF] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF]" />
                <span>Newly Discovered Verified Institutional Events ({crawledEvents.length})</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {crawledEvents.map((ev, i) => (
                  <div key={i} className="bg-[#FCFAFF] dark:bg-[#291B3E] p-4 rounded-2xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#44315F] dark:text-[#DCD2FF]">{ev.institutionName}</span>
                      <span className="text-[10px] bg-[#B8DFFF]/45 dark:bg-[#B8DFFF]/15 text-[#44315F] dark:text-[#B8DFFF] px-2 py-0.5 rounded-full font-mono font-bold">Source Verified</span>
                    </div>
                    <h4 className="text-sm font-bold text-[#44315F] dark:text-[#FCFAFF]">{ev.title}</h4>
                    <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85">{ev.description}</p>
                    <div className="pt-2 flex items-center justify-between text-xs">
                      <span className="font-mono text-[#44315F] dark:text-[#FFF0A8] font-bold">{ev.fee || 'Free Registration'}</span>
                      <a href={ev.officialRegLink} target="_blank" rel="noopener noreferrer" className="text-[#44315F] dark:text-[#B8DFFF] hover:underline flex items-center gap-1 font-semibold">
                        <span>Register</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-[#6A528C] dark:text-[#DCD2FF]/80 bg-[#FCFAFF] dark:bg-[#291B3E] rounded-2xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25">
              Enter institution query above and click "Discover Newly Announced Events" to query institutional portals.
            </div>
          )}
        </div>
      )}

      {/* INSTITUTION PROFILE MODAL */}
      {selectedInstitutionProfile && (
        <div className="fixed inset-0 z-50 bg-[#291B3E]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FCFAFF] dark:bg-[#291B3E] border-2 border-[#DCD2FF] dark:border-[#DCD2FF]/30 rounded-3xl max-w-2xl w-full p-6 space-y-5 relative shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedInstitutionProfile(null)}
              className="absolute top-4 right-4 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#44315F] dark:text-[#DCD2FF] bg-[#DCD2FF]/50 dark:bg-[#44315F] px-2.5 py-0.5 rounded-full border border-[#DCD2FF] dark:border-[#DCD2FF]/30">
                  {selectedInstitutionProfile.logoBadge}
                </span>
                <span className="text-xs font-mono text-[#6A528C] dark:text-[#DCD2FF]/80">Estd. {selectedInstitutionProfile.establishedYear}</span>
              </div>
              <h3 className="text-2xl font-bold font-rounded text-[#44315F] dark:text-[#FCFAFF]">{selectedInstitutionProfile.name}</h3>
              <div className="flex items-center gap-2 text-xs text-[#6A528C] dark:text-[#DCD2FF]/80">
                <MapPin className="w-3.5 h-3.5 text-[#44315F] dark:text-[#F6C5E8]" />
                <span>{selectedInstitutionProfile.city}, {selectedInstitutionProfile.district} District</span>
              </div>
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85 leading-relaxed">{selectedInstitutionProfile.description}</p>
            </div>

            {/* Upcoming Tracked Events List for this Institution */}
            <div className="space-y-3 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/15 pt-4">
              <h4 className="text-xs font-bold text-[#44315F] dark:text-[#FCFAFF] uppercase font-rounded">
                Tracked Technology Events ({events.filter(e => e.institutionId === selectedInstitutionProfile.id).length})
              </h4>

              {events.filter(e => e.institutionId === selectedInstitutionProfile.id).length > 0 ? (
                <div className="space-y-3">
                  {events.filter(e => e.institutionId === selectedInstitutionProfile.id).map(ev => (
                    <div key={ev.id} className="p-3.5 bg-[#FCFAFF] dark:bg-[#1E1330] rounded-2xl border border-[#DCD2FF] dark:border-[#DCD2FF]/20 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#44315F] dark:text-[#FCFAFF]">{ev.title}</span>
                        <span className="text-[10px] font-mono text-[#44315F] dark:text-[#B8DFFF] font-bold">{ev.eligibilityScope}</span>
                      </div>
                      <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85">{ev.description}</p>
                      <div className="flex items-center justify-between pt-1 text-xs">
                        <span className="text-[#44315F] dark:text-[#FFF0A8] font-mono font-bold">{ev.fee || ev.prizes}</span>
                        <a href={ev.officialRegLink} target="_blank" rel="noopener noreferrer" className="text-[#44315F] dark:text-[#B8DFFF] hover:underline flex items-center gap-1 font-semibold">
                          <span>Official Portal Registration</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/75">No active events listed right now for this institution.</p>
              )}
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/15">
              <button
                onClick={() => handleSetFollowedInstitution(selectedInstitutionProfile.id)}
                className="text-xs font-semibold text-[#44315F] dark:text-[#FFF0A8] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Star className="w-4 h-4 fill-[#FFF0A8] text-[#44315F] dark:text-[#FFF0A8]" />
                <span>Follow {selectedInstitutionProfile.shortName}</span>
              </button>

              <a
                href={selectedInstitutionProfile.website}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <span>Official Institution Website</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* EVENT DETAILS MODAL */}
      {selectedEventDetails && (
        <div className="fixed inset-0 z-50 bg-[#291B3E]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FCFAFF] dark:bg-[#291B3E] border-2 border-[#DCD2FF] dark:border-[#DCD2FF]/30 rounded-3xl max-w-lg w-full p-6 space-y-5 relative shadow-2xl">
            <button
              onClick={() => setSelectedEventDetails(null)}
              className="absolute top-4 right-4 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#44315F] dark:text-[#DCD2FF] bg-[#DCD2FF]/50 dark:bg-[#44315F] px-2.5 py-0.5 rounded-full border border-[#DCD2FF] dark:border-[#DCD2FF]/30">
                  {selectedEventDetails.institutionName}
                </span>
                <span className="text-xs font-mono text-[#44315F] dark:text-[#FFF0A8] font-bold">{selectedEventDetails.eligibilityScope}</span>
              </div>
              <h3 className="text-xl font-bold font-rounded text-[#44315F] dark:text-[#FCFAFF]">{selectedEventDetails.title}</h3>
              <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85 leading-relaxed">{selectedEventDetails.description}</p>
            </div>

            <div className="space-y-2 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/15 pt-3">
              <span className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF] uppercase font-rounded">Participation Requirements</span>
              <ul className="space-y-1.5 text-xs text-[#44315F] dark:text-[#FCFAFF]">
                {selectedEventDetails.checklist.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/15">
              <button
                onClick={() => handleExportIcs(selectedEventDetails)}
                className="text-xs font-semibold text-[#44315F] dark:text-[#B8DFFF] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export (.ics)</span>
              </button>

              <a
                href={selectedEventDetails.officialRegLink}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <span>Go to Official Registration</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function GlobeIcon(props: any) {
  return (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" strokeWidth="2"/>
      <path strokeWidth="2" d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
    </svg>
  );
}
