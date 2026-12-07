import React, { useState } from 'react';
import { Users, UserPlus, Sparkles, MessageSquare, ShieldCheck, Search, BookOpen, Rocket } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface TeammateProfile {
  id: string;
  name: string;
  college: string;
  role: string;
  skills: string[];
  bio: string;
  lookingFor: string;
}

interface TeamProjectIdea {
  id: string;
  title: string;
  author: string;
  description: string;
  techStack: string[];
  teamSizeNeeded: number;
}

const SAMPLE_TEAMMATES: TeammateProfile[] = [
  {
    id: 't-1',
    name: 'Aarav Sharma',
    college: 'Jadavpur University',
    role: 'Full-Stack Developer',
    skills: ['React', 'Node.js', 'Python', 'Tailwind'],
    bio: 'Built 4 hackathon MVPs. Passionate about AI integrations and clean UI.',
    lookingFor: 'UI/UX Designer & ML Engineer for upcoming Smart India Hackathon',
  },
  {
    id: 't-2',
    name: 'Ananya Roy',
    college: 'IIT Kharagpur',
    role: 'AI / ML Engineer',
    skills: ['PyTorch', 'TensorFlow', 'FastAPI', 'Python'],
    bio: 'NLP enthusiast with experience in LLM agent workflows and RAG pipelines.',
    lookingFor: 'Full-Stack Developer for Generative AI Track',
  },
  {
    id: 't-3',
    name: 'Rohan Sen',
    college: 'Presidency University',
    role: 'UI/UX & Frontend',
    skills: ['Figma', 'React', 'Tailwind', 'TypeScript'],
    bio: 'Creating delightful user experiences with high-fidelity design systems.',
    lookingFor: 'Backend & Blockchain developer',
  },
];

const SAMPLE_IDEAS: TeamProjectIdea[] = [
  {
    id: 'idea-1',
    title: 'CampusGreen: AI Carbon Footprint Tracker for Universities',
    author: 'Aarav Sharma',
    description: 'An IoT and AI platform that monitors campus energy consumption, recycling rates, and student green initiatives with automated gamification badges.',
    techStack: ['React', 'Python', 'FastAPI', 'Tailwind'],
    teamSizeNeeded: 3,
  },
  {
    id: 'idea-2',
    title: 'MediRoute: AI Emergency Ambulance Dispatch & Traffic Predictor',
    author: 'Ananya Roy',
    description: 'Real-time routing optimization using predictive traffic modeling to ensure faster emergency medical transit across congested urban areas.',
    techStack: ['Node.js', 'React', 'Python', 'Mapbox API'],
    teamSizeNeeded: 2,
  },
];

interface TeamFinderCommunityViewProps {
  onOpenAiBuddyWithContext?: (ctx: string) => void;
}

export function TeamFinderCommunityView({ onOpenAiBuddyWithContext }: TeamFinderCommunityViewProps) {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'teammates' | 'ideas' | 'mentors'>('teammates');
  const [searchQuery, setSearchQuery] = useState('');
  const [connectedMap, setConnectedMap] = useState<Record<string, boolean>>({});
  const [joinedIdeas, setJoinedIdeas] = useState<Record<string, boolean>>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [newIdeaTitle, setNewIdeaTitle] = useState('');
  const [newIdeaDesc, setNewIdeaDesc] = useState('');
  const [ideas, setIdeas] = useState<TeamProjectIdea[]>(SAMPLE_IDEAS);

  const handleConnect = (id: string, name: string) => {
    setConnectedMap((prev) => {
      const nextState = !prev[id];
      setStatusMessage(
        nextState ? `Saved connection note for ${name} (sample directory profile).` : null
      );
      return { ...prev, [id]: nextState };
    });
  };

  const handlePostIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIdeaTitle.trim() || !newIdeaDesc.trim()) return;
    const item: TeamProjectIdea = {
      id: `idea-${Date.now()}`,
      title: newIdeaTitle.trim(),
      author: profile?.fullName || 'Student Developer',
      description: newIdeaDesc.trim(),
      techStack: ['React', 'Node.js', 'AI'],
      teamSizeNeeded: 3,
    };
    setIdeas([item, ...ideas]);
    setNewIdeaTitle('');
    setNewIdeaDesc('');
    setStatusMessage('Published your project idea to this session board.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-8">
      {/* Hero Banner */}
      <div className="glass-panel-elevated rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#6D4DA8] dark:text-[#D5FF72]">
            <Users className="w-3.5 h-3.5" />
            <span>Community &amp; Team Finder · Sample Directory</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#211A29] dark:text-[#F8F5F0]">
            Find Teammates &amp; Collaborate
          </h1>
          <p className="text-sm text-[#6E5C8A] dark:text-[#B9A1E8] leading-relaxed">
            Explore sample student developer roles, share your hackathon project idea, or ask AI Buddy for team collaboration advice.
          </p>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-2xl bg-[#B9A1E8]/15 border border-[#B9A1E8]/35 text-xs text-[#211A29] dark:text-[#D5FF72] flex items-center justify-between gap-3">
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="font-semibold hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation tabs & search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-1 bg-white dark:bg-[#30253A] border border-[#E2D9EC] dark:border-[#B9A1E8]/20 rounded-2xl w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('teammates')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'teammates'
                ? 'bg-gradient-to-r from-[#D5FF72] to-[#B9A1E8] text-[#211A29] shadow-md'
                : 'text-[#6E5C8A] dark:text-[#B9A1E8] hover:text-[#211A29] dark:hover:text-[#F8F5F0]'
            }`}
          >
            Find Teammates
          </button>
          <button
            onClick={() => setActiveTab('ideas')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'ideas'
                ? 'bg-gradient-to-r from-[#D5FF72] to-[#B9A1E8] text-[#211A29] shadow-md'
                : 'text-[#6E5C8A] dark:text-[#B9A1E8] hover:text-[#211A29] dark:hover:text-[#F8F5F0]'
            }`}
          >
            Project Ideas Board
          </button>
          <button
            onClick={() => setActiveTab('mentors')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'mentors'
                ? 'bg-gradient-to-r from-[#D5FF72] to-[#B9A1E8] text-[#211A29] shadow-md'
                : 'text-[#6E5C8A] dark:text-[#B9A1E8] hover:text-[#211A29] dark:hover:text-[#F8F5F0]'
            }`}
          >
            Expert Mentors
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by skill or college..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
          />
        </div>
      </div>

      {/* Tab 1: Teammates */}
      {activeTab === 'teammates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SAMPLE_TEAMMATES.filter(
            (t) =>
              t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              t.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
              t.college.toLowerCase().includes(searchQuery.toLowerCase())
          ).map((t) => {
            const isConnected = connectedMap[t.id];
            return (
              <div
                key={t.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-base font-bold text-[#211A29] dark:text-[#F8F5F0]">{t.name}</h3>
                      <p className="text-xs text-[#6D4DA8] dark:text-[#D5FF72] font-semibold">{t.role}</p>
                    </div>
                    <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full text-slate-600 dark:text-slate-300">
                      {t.college}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{t.bio}</p>

                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-slate-400">Looking For:</span>
                    <p className="text-xs text-slate-700 dark:text-slate-200 font-medium">{t.lookingFor}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {t.skills.map((s, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-300 text-[11px] font-semibold"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <button
                    onClick={() => handleConnect(t.id, t.name)}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      isConnected
                        ? 'bg-emerald-500 text-white shadow-md'
                        : 'bg-gradient-to-r from-[#D5FF72] to-[#B9A1E8] text-[#211A29] shadow-md hover:opacity-90'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{isConnected ? 'Connected ✓' : 'Connect'}</span>
                  </button>
                  {onOpenAiBuddyWithContext && (
                    <button
                      onClick={() => onOpenAiBuddyWithContext(`How can I collaborate effectively with ${t.name} who specializes in ${t.role}?`)}
                      className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                      title="Ask AI about collaboration"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: Project Ideas Board */}
      {activeTab === 'ideas' && (
        <div className="space-y-8">
          {/* Post Idea Form */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-pink-500" />
              <span>Share Your Hackathon Project Idea</span>
            </h3>
            <form onSubmit={handlePostIdea} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Project Title</label>
                  <input
                    type="text"
                    required
                    value={newIdeaTitle}
                    onChange={(e) => setNewIdeaTitle(e.target.value)}
                    placeholder="e.g. AgriSmart: AI Crop Disease Detector"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Author</label>
                  <input
                    type="text"
                    disabled
                    value={profile?.fullName || 'Student Developer'}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs text-slate-400"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Project Description &amp; Goals</label>
                <textarea
                  required
                  rows={3}
                  value={newIdeaDesc}
                  onChange={(e) => setNewIdeaDesc(e.target.value)}
                  placeholder="Describe the problem, your solution, and what kind of teammates you need..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                />
              </div>
              <button
                type="submit"
                className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-[#D5FF72] to-[#B9A1E8] text-[#211A29] text-xs font-bold shadow-md hover:opacity-90 cursor-pointer"
              >
                Publish Project Idea
              </button>
            </form>
          </div>

          {/* Ideas Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ideas.map((idea) => (
              <div
                key={idea.id}
                className="bg-white dark:bg-[#30253A] border border-[#E2D9EC] dark:border-[#B9A1E8]/20 rounded-3xl p-6 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-base font-bold text-[#211A29] dark:text-[#F8F5F0]">{idea.title}</h4>
                    <p className="text-xs text-[#8E7AAE] mt-0.5">Proposed by {idea.author}</p>
                  </div>
                  <span className="text-[10px] font-mono bg-[#B9A1E8]/15 text-[#6D4DA8] dark:text-[#D5FF72] px-2.5 py-1 rounded-full font-semibold">
                    Needs {idea.teamSizeNeeded} Teammates
                  </span>
                </div>

                <p className="text-xs text-[#6E5C8A] dark:text-[#B9A1E8] leading-relaxed">{idea.description}</p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {idea.techStack.map((tech, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-lg bg-[#F8F5F0] dark:bg-[#211A29] text-[#6E5C8A] dark:text-[#B9A1E8] text-[11px] font-medium"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#E2D9EC] dark:border-[#B9A1E8]/20 flex items-center justify-between">
                  {onOpenAiBuddyWithContext ? (
                    <button
                      onClick={() => onOpenAiBuddyWithContext(`Review this hackathon project idea and suggest enhancements: ${idea.title} - ${idea.description}`)}
                      className="text-xs font-semibold text-[#6D4DA8] dark:text-[#D5FF72] hover:underline flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Evaluate with AI Buddy</span>
                    </button>
                  ) : (
                    <span className="text-[11px] font-mono text-slate-400">Sample Idea</span>
                  )}
                  <button
                    onClick={() => {
                      setJoinedIdeas((prev) => ({ ...prev, [idea.id]: true }));
                      setStatusMessage(`Marked interest in joining "${idea.title}" (${idea.author}).`);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold hover:opacity-90 cursor-pointer ${
                      joinedIdeas[idea.id]
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 dark:bg-slate-800 text-white'
                    }`}
                  >
                    {joinedIdeas[idea.id] ? 'Interested ✓' : 'Join Team'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Mentors */}
      {activeTab === 'mentors' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-panel rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#D5FF72] to-[#B9A1E8] flex items-center justify-center text-[#211A29] font-bold text-lg">
                DR
              </div>
              <div>
                <h3 className="text-base font-bold text-[#211A29] dark:text-[#F8F5F0]">Dr. Rajesh Mukherjee</h3>
                <p className="text-xs text-[#6D4DA8] dark:text-[#D5FF72] font-semibold">Sample Mentor · AI Research Lead</p>
              </div>
            </div>
            <p className="text-xs text-[#6E5C8A] dark:text-[#B9A1E8] leading-relaxed">
              Specializes in Machine Learning, Computer Vision, and mentoring winning hackathon teams for Google Solutions Challenge and Smart India Hackathon.
            </p>
            {onOpenAiBuddyWithContext && (
              <button
                onClick={() => onOpenAiBuddyWithContext('Give me senior mentor advice on AI system architecture for hackathons.')}
                className="w-full py-2.5 rounded-xl bg-[#F8F5F0] dark:bg-white/[0.06] hover:bg-[#B9A1E8]/20 dark:hover:bg-white/10 text-xs font-semibold text-[#211A29] dark:text-[#F8F5F0] flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#6D4DA8] dark:text-[#D5FF72]" />
                <span>Simulate Mentor Q&amp;A with AI Buddy</span>
              </button>
            )}
          </div>

          <div className="glass-panel rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                PS
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Priya Sengupta</h3>
                <p className="text-xs text-purple-400 font-semibold">Sample Mentor · Cloud Architecture</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Expert in scalable cloud deployments, system architecture, rapid MVP development, and pitching to venture judges.
            </p>
            {onOpenAiBuddyWithContext && (
              <button
                onClick={() => onOpenAiBuddyWithContext('How should a student team scale backend architecture and pitch clearly to judges?')}
                className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/10 text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-purple-400" />
                <span>Simulate Mentor Q&amp;A with AI Buddy</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
