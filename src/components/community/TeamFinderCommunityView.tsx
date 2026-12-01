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
  onOpenAiBuddyWithContext: (ctx: string) => void;
}

export function TeamFinderCommunityView({ onOpenAiBuddyWithContext }: TeamFinderCommunityViewProps) {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'teammates' | 'ideas' | 'mentors'>('teammates');
  const [searchQuery, setSearchQuery] = useState('');
  const [connectedMap, setConnectedMap] = useState<Record<string, boolean>>({});
  const [newIdeaTitle, setNewIdeaTitle] = useState('');
  const [newIdeaDesc, setNewIdeaDesc] = useState('');
  const [ideas, setIdeas] = useState<TeamProjectIdea[]>(SAMPLE_IDEAS);

  const handleConnect = (id: string) => {
    setConnectedMap((prev) => ({ ...prev, [id]: !prev[id] }));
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
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 text-white p-8 border border-purple-500/20 shadow-2xl">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs text-pink-300 font-semibold">
            <Users className="w-3.5 h-3.5" />
            <span>Hackathon Buddy Community Hub</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Find Teammates &amp; Collaborate</h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Connect with skilled student developers across colleges, form dream teams for upcoming hackathons, share project ideas, and get guidance from mentors.
          </p>
        </div>
      </div>

      {/* Navigation tabs & search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('teammates')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'teammates'
                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Find Teammates
          </button>
          <button
            onClick={() => setActiveTab('ideas')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'ideas'
                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Project Ideas Board
          </button>
          <button
            onClick={() => setActiveTab('mentors')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'mentors'
                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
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
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">{t.name}</h3>
                      <p className="text-xs text-purple-600 dark:text-cyan-400 font-semibold">{t.role}</p>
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
                    onClick={() => handleConnect(t.id)}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      isConnected
                        ? 'bg-emerald-500 text-white shadow-md'
                        : 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md hover:opacity-90'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{isConnected ? 'Connected ✓' : 'Connect'}</span>
                  </button>
                  <button
                    onClick={() => onOpenAiBuddyWithContext(`How can I collaborate effectively with ${t.name} who specializes in ${t.role}?`)}
                    className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                    title="Ask AI about collaboration"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>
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
                className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 text-white text-xs font-bold shadow-md hover:opacity-90 cursor-pointer"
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
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">{idea.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Proposed by {idea.author}</p>
                  </div>
                  <span className="text-[10px] font-mono bg-cyan-500/10 text-cyan-500 px-2.5 py-1 rounded-full font-semibold">
                    Needs {idea.teamSizeNeeded} Teammates
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{idea.description}</p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {idea.techStack.map((tech, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-medium"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <button
                    onClick={() => onOpenAiBuddyWithContext(`Review this hackathon project idea and suggest enhancements: ${idea.title} - ${idea.description}`)}
                    className="text-xs font-semibold text-pink-600 dark:text-cyan-400 hover:underline flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Evaluate with AI Buddy</span>
                  </button>
                  <button
                    onClick={() => alert(`Connection request sent to ${idea.author}!`)}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
                  >
                    Join Team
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
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
                DR
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Dr. Rajesh Mukherjee</h3>
                <p className="text-xs text-cyan-500 font-semibold">Professor &amp; AI Research Lead, Jadavpur Univ.</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Specializes in Machine Learning, Computer Vision, and mentoring winning hackathon teams for Google Solutions Challenge and Smart India Hackathon.
            </p>
            <button
              onClick={() => onOpenAiBuddyWithContext('Ask Dr. Rajesh Mukherjee mentor advice on AI system architecture for hackathons.')}
              className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-cyan-500" />
              <span>Request Mentorship Guidance</span>
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                PS
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Priya Sengupta</h3>
                <p className="text-xs text-pink-500 font-semibold">Senior Cloud Architect &amp; Ex-Google Developer Expert</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Expert in scalable cloud deployments, system architecture, rapid MVP development, and pitching to venture judges.
            </p>
            <button
              onClick={() => onOpenAiBuddyWithContext('Ask Priya Sengupta how to scale backend architecture and pitch to judges.')}
              className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-pink-500" />
              <span>Request Mentorship Guidance</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
