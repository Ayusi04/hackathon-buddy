import { useState, useEffect } from 'react';
import { 
  Trophy, Users, Calendar, Clock, ExternalLink, Sparkles, 
  Search, Plus, CheckSquare, MessageSquare, Send, X, ArrowRight, ShieldCheck
} from 'lucide-react';
import { HACKATHONS, INITIAL_TEAM_POSTS } from '../data/hackathons';
import { Hackathon, TeamPost } from '../types';

interface HackathonRadarViewProps {
  onOpenAiBuddyWithContext: (context: string) => void;
}

export function HackathonRadarView({ onOpenAiBuddyWithContext }: HackathonRadarViewProps) {
  const [hackathons, setHackathons] = useState<Hackathon[]>(HACKATHONS);
  const [teamPosts, setTeamPosts] = useState<TeamPost[]>(INITIAL_TEAM_POSTS);
  const [selectedHackathon, setSelectedHackathon] = useState<Hackathon | null>(null);
  const [activeTab, setActiveTab] = useState<'hackathons' | 'teams' | 'pitch-generator'>('hackathons');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('All');

  const [showPostTeamModal, setShowPostTeamModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newCreatorName, setNewCreatorName] = useState('');
  const [newCreatorRole, setNewCreatorRole] = useState('Full-Stack Developer');
  const [newRolesNeeded, setNewRolesNeeded] = useState<string[]>(['AI/ML Engineer']);
  const [newDescription, setNewDescription] = useState('');
  const [newContactHandle, setNewContactHandle] = useState('');

  const [pitchTopic, setPitchTopic] = useState('AI for Student Productivity & Hackathons');
  const [pitchTargetAudience, setPitchTargetAudience] = useState('College Students & Hackathon Judges');
  const [pitchTechStack, setPitchTechStack] = useState('React, Tailwind CSS, Gemini API, Node.js');
  const [pitchLoading, setPitchLoading] = useState(false);
  const [generatedPitch, setGeneratedPitch] = useState<string | null>(null);

  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getCountdown = (isoString: string) => {
    const target = new Date(isoString).getTime();
    const diff = target - now;
    if (diff <= 0) return 'EVENT STARTED';
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    return `${days}d ${hours}h ${mins}m ${secs}s`;
  };

  const handlePostTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName || !newCreatorName || !newDescription) return;

    const post: TeamPost = {
      id: 'tp-' + Date.now(),
      hackathonId: selectedHackathon ? selectedHackathon.id : HACKATHONS[0].id,
      hackathonTitle: selectedHackathon ? selectedHackathon.title : HACKATHONS[0].title,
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
      const res = await fetch('/api/gemini/generate-pitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: pitchTopic,
          targetAudience: pitchTargetAudience,
          techStack: pitchTechStack.split(',').map(s => s.trim())
        })
      });
      const data = await res.json();
      if (data.pitch) {
        setGeneratedPitch(data.pitch);
      } else {
        setGeneratedPitch('Failed to generate pitch script.');
      }
    } catch (err: any) {
      setGeneratedPitch('Error: ' + err.message);
    } finally {
      setPitchLoading(false);
    }
  };

  const filteredHackathons = hackathons.filter(h => 
    h.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    h.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredTeamPosts = teamPosts.filter(p =>
    selectedRoleFilter === 'All' ? true : p.rolesNeeded.some(r => r.includes(selectedRoleFilter))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-xs text-amber-600 dark:text-amber-300">
            <Trophy className="w-3.5 h-3.5" />
            <span>Hackathon Radar & Team Matcher</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Discover Hackathons & Build Your Dream Team
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Never miss an opportunity. Find global hackathons, match with teammates, generate winning pitch decks with AI, and track your submissions.
          </p>
        </div>

        <button
          onClick={() => setActiveTab('pitch-generator')}
          className="px-4 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 rounded-xl shadow-lg shadow-purple-500/20 transition-all flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>AI Pitch Generator</span>
        </button>
      </div>

      {/* Main Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('hackathons')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'hackathons'
              ? 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          🏆 Upcoming Hackathons ({hackathons.length})
        </button>

        <button
          onClick={() => setActiveTab('teams')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'teams'
              ? 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          🤝 Team Matcher Board ({teamPosts.length})
        </button>

        <button
          onClick={() => setActiveTab('pitch-generator')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'pitch-generator'
              ? 'bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/40'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          ✨ AI Pitch Deck Generator
        </button>
      </div>

      {/* Tab 1: Hackathons */}
      {activeTab === 'hackathons' && (
        <div className="space-y-6">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search hackathons by title or tag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHackathons.map((h) => (
              <div
                key={h.id}
                className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl p-6 transition-all flex flex-col justify-between space-y-4 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono">{h.mode}</span>
                    <span className="text-amber-600 dark:text-amber-400 font-mono font-bold">{h.prizePool}</span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{h.title}</h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{h.organizer}</div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{h.description}</p>

                  <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-cyan-500/30 rounded-xl space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-cyan-500" />
                        <span>Registration Deadline:</span>
                      </span>
                    </div>
                    <div className="text-sm font-mono font-bold text-cyan-600 dark:text-cyan-400 tabular-nums">
                      {getCountdown(h.startDate)}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                    {h.tags.map((t, idx) => (
                      <span key={idx}>
                        {t}{idx < h.tags.length - 1 ? ' ·' : ''}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <button
                    onClick={() => setSelectedHackathon(h)}
                    className="text-xs text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer"
                  >
                    Details & Checklist
                  </button>

                  <a
                    href={h.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 rounded-lg hover:opacity-90 flex items-center gap-1 cursor-pointer"
                  >
                    <span>Register</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Teams */}
      {activeTab === 'teams' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">Filter Role Needed:</span>
              {['All', 'AI/ML', 'Frontend', 'Backend', 'UI/UX', 'Pitch'].map((role) => (
                <button
                  key={role}
                  onClick={() => setSelectedRoleFilter(role)}
                  className={`px-3 py-1 text-xs rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                    selectedRoleFilter === role
                      ? 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border-cyan-500/40'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowPostTeamModal(true)}
              className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 hover:opacity-90 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Post Team Listing</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeamPosts.map((post) => (
              <div
                key={post.id}
                className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex flex-col justify-between shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono text-cyan-600 dark:text-cyan-400 font-bold">{post.teamName}</span>
                    <span>{post.createdAt}</span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{post.hackathonTitle}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3">{post.description}</p>

                  <div className="space-y-1 pt-2">
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 uppercase">Roles Needed:</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {post.rolesNeeded.map((r, i) => (
                        <span key={i} className="text-xs bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-cyan-300 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-800 font-mono">
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Lead: </span>
                    <span className="text-slate-900 dark:text-slate-200 font-semibold">{post.creatorName}</span>
                  </div>
                  <span className="text-cyan-600 dark:text-cyan-400 font-mono">{post.contactHandle}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Pitch Generator */}
      {activeTab === 'pitch-generator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5 shadow-sm">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Hackathon Pitch Deck Generator</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Powered by Gemini 3.8 Flash. Enter your project idea to generate a structured pitch script for judges.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Project Theme / Problem</label>
                <input
                  type="text"
                  value={pitchTopic}
                  onChange={(e) => setPitchTopic(e.target.value)}
                  className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Target Audience</label>
                <input
                  type="text"
                  value={pitchTargetAudience}
                  onChange={(e) => setPitchTargetAudience(e.target.value)}
                  className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Tech Stack Used</label>
                <input
                  type="text"
                  value={pitchTechStack}
                  onChange={(e) => setPitchTechStack(e.target.value)}
                  className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <button
                onClick={handleGeneratePitch}
                disabled={pitchLoading}
                className="w-full py-3 text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                <Sparkles className="w-4 h-4" />
                <span>{pitchLoading ? 'Generating Pitch Script...' : 'Generate Hackathon Pitch'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 min-h-[400px]">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <span className="text-xs font-mono text-purple-600 dark:text-purple-400">Generated Pitch Deck Outline</span>
              {generatedPitch && (
                <button
                  onClick={() => onOpenAiBuddyWithContext(`Refine Pitch: ${generatedPitch}`)}
                  className="text-xs text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Refine with AI Mentor</span>
                </button>
              )}
            </div>

            {pitchLoading ? (
              <div className="flex flex-col items-center justify-center h-64 space-y-3">
                <Sparkles className="w-8 h-8 text-purple-500 animate-spin" />
                <span className="text-xs text-slate-500 font-mono">Crafting winning pitch structure...</span>
              </div>
            ) : generatedPitch ? (
              <div className="prose prose-xs max-w-none text-slate-800 dark:text-slate-300 whitespace-pre-line leading-relaxed font-sans">
                {generatedPitch}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center space-y-2 text-slate-400">
                <Sparkles className="w-8 h-8 text-slate-400 dark:text-slate-700" />
                <p className="text-xs">Fill out your project concept on the left and click Generate.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Details Modal */}
      {selectedHackathon && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-5 relative">
            <button
              onClick={() => setSelectedHackathon(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <span className="text-xs font-mono text-cyan-600 dark:text-cyan-400">{selectedHackathon.organizer}</span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selectedHackathon.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">{selectedHackathon.description}</p>
            </div>

            <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-3">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase">Submission Checklist</span>
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                {selectedHackathon.checklist.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={() => {
                  setSelectedHackathon(null);
                  setActiveTab('teams');
                }}
                className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline"
              >
                Find Teammates →
              </button>

              <a
                href={selectedHackathon.link}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 text-xs font-semibold text-white bg-cyan-600 dark:bg-cyan-500 rounded-lg flex items-center gap-1"
              >
                <span>Go to Official Page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Post Team Modal */}
      {showPostTeamModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handlePostTeam} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 relative">
            <button
              type="button"
              onClick={() => setShowPostTeamModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Post Team Member Listing</h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Team Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. NeuralCrafters"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Your Name & Role</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={newCreatorName}
                    onChange={(e) => setNewCreatorName(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Full-Stack Lead"
                    value={newCreatorRole}
                    onChange={(e) => setNewCreatorRole(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Project Goal</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe your project concept..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs text-slate-900 dark:text-white focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Contact Handle</label>
                <input
                  type="text"
                  placeholder="e.g. @devname on Discord"
                  value={newContactHandle}
                  onChange={(e) => setNewContactHandle(e.target.value)}
                  className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs text-slate-900 dark:text-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 hover:opacity-90 rounded-xl cursor-pointer"
            >
              Publish Team Listing
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
