import { useEffect, useState } from 'react';
import { Sparkles, ExternalLink, Github, Star, Plus, X } from 'lucide-react';
import { SHOWCASE_PROJECTS } from '../data/showcaseProjects';
import { ShowcaseProject } from '../types';
import { useAuth } from '../context/AuthContext';
import {
  createShowcaseProjectDoc,
  loadShowcaseProjectsDocs,
  updateShowcaseLikesDoc,
} from '../services/userDataService';

export function ShowcaseView() {
  const { firebaseUser, profile } = useAuth();
  const uid = firebaseUser?.uid || '';

  const [projects, setProjects] = useState<ShowcaseProject[]>(SHOWCASE_PROJECTS);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState(profile?.fullName || '');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [techStack, setTechStack] = useState('React, Tailwind, Node.js, Gemini API');
  const [githubUrl, setGithubUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');

  const [likedProjects, setLikedProjects] = useState<string[]>([]);

  useEffect(() => {
    if (profile?.fullName && !author) {
      setAuthor(profile.fullName);
    }
  }, [profile?.fullName, author]);

  useEffect(() => {
    if (!uid) return;
    loadShowcaseProjectsDocs<ShowcaseProject>()
      .then((userSubmitted) => {
        if (userSubmitted.length > 0) {
          setProjects([...userSubmitted, ...SHOWCASE_PROJECTS]);
        }
      })
      .catch(() => {});
  }, [uid]);

  const toggleLike = (id: string) => {
    setLikedProjects((prev) => {
      const isLiked = prev.includes(id);
      const next = isLiked ? prev.filter((p) => p !== id) : [...prev, id];
      setProjects((current) =>
        current.map((p) => {
          if (p.id !== id) return p;
          const nextLikes = Math.max(0, p.likes + (isLiked ? -1 : 1));
          if (!SHOWCASE_PROJECTS.some((sp) => sp.id === id)) {
            void updateShowcaseLikesDoc(id, nextLikes).catch(() => {});
          }
          return { ...p, likes: nextLikes };
        })
      );
      return next;
    });
  };

  const handleSubmitProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !author || !description) return;

    const newProject: ShowcaseProject = {
      id: 'sp-' + Date.now(),
      title,
      author,
      tagline: tagline || title,
      description,
      techStack: techStack.split(',').map((s) => s.trim()).filter(Boolean),
      githubUrl: githubUrl || 'https://github.com',
      demoUrl: demoUrl || undefined,
      likes: 1,
      createdAt: 'Just now',
    };

    setProjects([newProject, ...projects]);
    if (uid) {
      void createShowcaseProjectDoc(uid, newProject).catch(() => {});
    }
    setShowSubmitModal(false);
    setTitle('');
    setDescription('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      <div className="glass-panel-elevated rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DCD2FF]/50 dark:bg-[#44315F]/75 border border-[#DCD2FF] dark:border-[#DCD2FF]/35 text-xs font-rounded font-bold text-[#44315F] dark:text-[#FFF0A8]">
            <Star className="w-3.5 h-3.5 text-[#44315F] dark:text-[#FFF0A8] fill-[#FFF0A8]" />
            <span>Community Project Showcase</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-rounded text-[#44315F] dark:text-[#FCFAFF] tracking-tight">
            Explore Hackathon Winning Projects
          </h1>
          <p className="text-sm text-[#6A528C] dark:text-[#DCD2FF]/85 max-w-2xl">
            Get inspired by real projects built by student developers, upvote your favorites, and showcase your own hackathon creations.
          </p>
        </div>

        <button
          onClick={() => setShowSubmitModal(true)}
          className="px-4 py-2.5 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Showcase Your Project</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => {
          const isLiked = likedProjects.includes(project.id);

          return (
            <div
              key={project.id}
              className="glass-panel creative-card-border rounded-3xl p-6 transition-all flex flex-col justify-between space-y-4 hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                {project.hackathonWinner && (
                  <span className="inline-block text-[11px] font-rounded font-bold text-[#44315F] dark:text-[#FFF0A8] bg-[#FFF0A8]/55 dark:bg-[#FFF0A8]/15 border border-[#FFF0A8] dark:border-[#FFF0A8]/35 px-2.5 py-0.5 rounded-full">
                    {project.hackathonWinner}
                  </span>
                )}

                <h3 className="text-xl font-bold font-rounded text-[#44315F] dark:text-[#FCFAFF] pt-1">{project.title}</h3>
                <p className="text-xs text-[#6A528C] dark:text-[#B8DFFF] font-semibold">{project.tagline}</p>
                <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85 leading-relaxed line-clamp-3">
                  {project.description}
                </p>

                <div className="flex flex-wrap items-center gap-1.5 pt-2">
                  {project.techStack.map((tech, i) => (
                    <span
                      key={i}
                      className="text-[10px] bg-[#FCFAFF] dark:bg-[#291B3E] text-[#44315F] dark:text-[#DCD2FF] px-2 py-0.5 rounded-full border border-[#DCD2FF] dark:border-[#DCD2FF]/25 font-mono"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#DCD2FF]/60 dark:border-[#DCD2FF]/15 flex items-center justify-between text-xs">
                <button
                  onClick={() => toggleLike(project.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border transition-colors cursor-pointer ${
                    isLiked
                      ? 'bg-[#FFF0A8]/45 dark:bg-[#FFF0A8]/15 text-[#44315F] dark:text-[#FFF0A8] border-[#FFF0A8]'
                      : 'bg-[#FCFAFF] dark:bg-[#291B3E] text-[#6A528C] dark:text-[#DCD2FF] border-[#DCD2FF] dark:border-[#DCD2FF]/20 hover:text-[#44315F] dark:hover:text-[#FCFAFF]'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${isLiked ? 'fill-[#FFF0A8] text-[#44315F] dark:text-[#FFF0A8]' : ''}`} />
                  <span className="font-mono font-bold">{project.likes}</span>
                </button>

                <div className="flex items-center gap-2">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 text-[#44315F] dark:text-[#DCD2FF] hover:bg-[#DCD2FF]/45 dark:hover:bg-[#44315F] bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/20 rounded-xl transition-colors"
                      title="GitHub Repository"
                    >
                      <Github className="w-4 h-4" />
                    </a>
                  )}

                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 text-xs font-bold text-[#44315F] y2k-chrome-surface rounded-xl flex items-center gap-1 transition-all"
                    >
                      <span>Live Demo</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-[#291B3E]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitProject}
            className="bg-[#FCFAFF] dark:bg-[#291B3E] border-2 border-[#DCD2FF] dark:border-[#DCD2FF]/30 rounded-3xl max-w-lg w-full p-6 space-y-4 relative shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setShowSubmitModal(false)}
              className="absolute top-4 right-4 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-extrabold font-rounded text-[#44315F] dark:text-[#FCFAFF]">Showcase Your Project</h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">Project Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. EcoPulse AI"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">Author / Team</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Chen (MIT)"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">Elevator Tagline</label>
                <input
                  type="text"
                  placeholder="e.g. Snap receipts to calculate carbon offsets"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">Project Summary</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Explain what your project does..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF] resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">GitHub URL</label>
                  <input
                    type="url"
                    placeholder="https://github.com/..."
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">Live Demo URL</label>
                  <input
                    type="url"
                    placeholder="https://demo.vercel.app"
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                    className="w-full mt-1 bg-[#FCFAFF] dark:bg-[#1E1330] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 rounded-xl p-2.5 text-xs text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 text-xs font-extrabold text-[#44315F] y2k-holographic-btn rounded-xl cursor-pointer"
            >
              Publish to Showcase
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
