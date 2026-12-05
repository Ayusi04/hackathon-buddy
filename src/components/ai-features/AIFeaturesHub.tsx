import React, { useState } from 'react';
import {
  Sparkles,
  Trophy,
  Code2,
  FileText,
  PlayCircle,
  Briefcase,
  Wrench,
  Github,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Copy,
  Check,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authFetch } from '../../utils/authFetch';

type AIToolTab = 'readiness' | 'github' | 'evaluator' | 'docs' | 'arena' | 'matcher' | 'troubleshooter';

export function AIFeaturesHub() {
  const { profile } = useAuth();
  const [activeTool, setActiveTool] = useState<AIToolTab>('readiness');
  const [hubError, setHubError] = useState<string | null>(null);

  // Tool 1: Readiness Score state
  const [readinessLoading, setReadinessLoading] = useState(false);
  const [readinessResult, setReadinessResult] = useState<any>(null);
  const [readinessForm, setReadinessForm] = useState({
    skills: profile?.skills?.join(', ') || 'React, JavaScript, Python',
    experienceLevel: 'Intermediate',
    projectCount: '3',
    hackathonCount: '1',
    teamExperience: 'Good',
    presentationExperience: 'Moderate',
  });

  // Tool 2: GitHub Analyser state
  const [githubLoading, setGithubLoading] = useState(false);
  const [githubResult, setGithubResult] = useState<any>(null);
  const [githubUsername, setGithubUsername] = useState('student-developer');

  // Tool 3: Project Evaluator state
  const [evalLoading, setEvalLoading] = useState(false);
  const [evalResult, setEvalResult] = useState<any>(null);
  const [evalForm, setEvalForm] = useState({
    title: 'SmartCampus AI Assistant',
    description: 'An AI-powered campus navigation and emergency alert system for university students.',
    techStack: 'React, Python, FastAPI, Tailwind',
  });

  // Tool 4: Doc Generator state
  const [docLoading, setDocLoading] = useState(false);
  const [docResult, setDocResult] = useState<string | null>(null);
  const [docCopied, setDocCopied] = useState(false);
  const [docForm, setDocForm] = useState({
    projectName: 'MediRoute',
    summary: 'Real-time ambulance dispatch optimization using predictive traffic modeling.',
    techStack: 'Node.js, React, Mapbox API',
    features: 'Live tracking, automated dispatch, hospital bed availability tracker',
  });

  // Tool 5: Mock Arena state
  const [arenaLoading, setArenaLoading] = useState(false);
  const [arenaResult, setArenaResult] = useState<any>(null);
  const [arenaForm, setArenaForm] = useState({
    difficulty: 'Beginner',
    problemStatement: 'Build a web application that helps citizens report civic issues (potholes, water leakage) with auto-geotagging.',
    studentSolution: 'Created a React frontend with Leaflet maps integration and a Node.js REST API storing reports in MongoDB.',
  });

  // Tool 6: Opportunity Matcher state
  const [matcherLoading, setMatcherLoading] = useState(false);
  const [matcherResult, setMatcherResult] = useState<any>(null);

  // Tool 7: Troubleshooter state
  const [troubleLoading, setTroubleLoading] = useState(false);
  const [troubleResult, setTroubleResult] = useState<any>(null);
  const [troubleForm, setTroubleForm] = useState({
    codeSnippet: 'const [count, setCount] = useState(0);\nuseEffect(() => {\n  setInterval(() => setCount(count + 1), 1000);\n}, []);',
    errorMessage: 'State value does not update correctly or causes stale closures.',
    description: 'Counter increments once and stops updating or behaves unexpectedly.',
  });

  const runReadiness = async (e: React.FormEvent) => {
    e.preventDefault();
    setReadinessLoading(true);
    setHubError(null);
    try {
      const res = await authFetch('/api/ai/readiness-score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(readinessForm),
      });
      const data = await res.json();
      if (res.ok) setReadinessResult(data);
      else setHubError(data.error || 'Failed to generate readiness score.');
    } catch {
      setHubError('Network error while connecting to AI service.');
    } finally {
      setReadinessLoading(false);
    }
  };

  const runGithub = async (e: React.FormEvent) => {
    e.preventDefault();
    setGithubLoading(true);
    setHubError(null);
    try {
      const res = await authFetch('/api/ai/github-analyser', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: githubUsername }),
      });
      const data = await res.json();
      if (res.ok) setGithubResult(data);
      else setHubError(data.error || 'Failed to analyze GitHub profile.');
    } catch {
      setHubError('Network error while connecting to AI service.');
    } finally {
      setGithubLoading(false);
    }
  };

  const runEvaluator = async (e: React.FormEvent) => {
    e.preventDefault();
    setEvalLoading(true);
    setHubError(null);
    try {
      const res = await authFetch('/api/ai/project-evaluator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(evalForm),
      });
      const data = await res.json();
      if (res.ok) setEvalResult(data);
      else setHubError(data.error || 'Failed to evaluate project.');
    } catch {
      setHubError('Network error while connecting to AI service.');
    } finally {
      setEvalLoading(false);
    }
  };

  const runDocGen = async (e: React.FormEvent) => {
    e.preventDefault();
    setDocLoading(true);
    setHubError(null);
    try {
      const res = await authFetch('/api/ai/doc-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(docForm),
      });
      const data = await res.json();
      if (res.ok) setDocResult(data.markdownContent);
      else setHubError(data.error || 'Failed to generate documentation.');
    } catch {
      setHubError('Network error while connecting to AI service.');
    } finally {
      setDocLoading(false);
    }
  };

  const runArena = async (e: React.FormEvent) => {
    e.preventDefault();
    setArenaLoading(true);
    setHubError(null);
    try {
      const res = await authFetch('/api/ai/mock-arena', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(arenaForm),
      });
      const data = await res.json();
      if (res.ok) setArenaResult(data);
      else setHubError(data.error || 'Failed to evaluate mock hackathon submission.');
    } catch {
      setHubError('Network error while connecting to AI service.');
    } finally {
      setArenaLoading(false);
    }
  };

  const runMatcher = async () => {
    setMatcherLoading(true);
    setHubError(null);
    try {
      const res = await authFetch('/api/ai/opportunity-matcher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skills: profile?.skills || ['React', 'JavaScript', 'Python'],
          interests: profile?.interests || ['AI', 'Web3'],
          experienceLevel: profile?.academicYear || '1st Year',
        }),
      });
      const data = await res.json();
      if (res.ok) setMatcherResult(data);
      else setHubError(data.error || 'Failed to fetch opportunity recommendations.');
    } catch {
      setHubError('Network error while connecting to AI service.');
    } finally {
      setMatcherLoading(false);
    }
  };

  const runTroubleshooter = async (e: React.FormEvent) => {
    e.preventDefault();
    setTroubleLoading(true);
    setHubError(null);
    try {
      const res = await authFetch('/api/ai/troubleshooter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(troubleForm),
      });
      const data = await res.json();
      if (res.ok) setTroubleResult(data);
      else setHubError(data.error || 'Failed to troubleshoot code.');
    } catch {
      setHubError('Network error while connecting to AI service.');
    } finally {
      setTroubleLoading(false);
    }
  };

  const tabs: Array<{ id: AIToolTab; label: string; icon: any }> = [
    { id: 'readiness', label: 'Hackathon Readiness', icon: Trophy },
    { id: 'github', label: 'GitHub Analyser', icon: Github },
    { id: 'evaluator', label: 'Project Evaluator', icon: Sparkles },
    { id: 'docs', label: 'Doc Generator', icon: FileText },
    { id: 'arena', label: 'Mock Arena', icon: PlayCircle },
    { id: 'matcher', label: 'Opportunity Matcher', icon: Briefcase },
    { id: 'troubleshooter', label: 'AI Troubleshooter', icon: Wrench },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-8">
      {/* Hero Banner */}
      <div className="glass-panel-elevated rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Advanced AI Developer Suite</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            AI-Powered Tools &amp; Accelerators
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Evaluate your hackathon readiness, analyze your GitHub portfolio, generate documentation, debug code, and match with ideal opportunities.
          </p>
        </div>
      </div>

      {hubError && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/35 text-xs text-rose-600 dark:text-rose-300 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{hubError}</span>
          </div>
          <button
            type="button"
            onClick={() => setHubError(null)}
            className="text-xs font-semibold hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Tool Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTool === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTool(tab.id)}
              className={`px-4 py-3 rounded-2xl text-xs font-bold transition-all flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 text-white shadow-lg shadow-purple-500/25'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-purple-500/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tool 1: Readiness Score */}
      {activeTool === 'readiness' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">AI Hackathon Readiness Assessment</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Evaluate your preparedness across programming, problem solving, teamwork, and pitching.
              </p>
            </div>
            <form onSubmit={runReadiness} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Your Key Skills</label>
                <input
                  type="text"
                  value={readinessForm.skills}
                  onChange={(e) => setReadinessForm({ ...readinessForm, skills: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Experience Level</label>
                  <select
                    value={readinessForm.experienceLevel}
                    onChange={(e) => setReadinessForm({ ...readinessForm, experienceLevel: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Hackathons Attended</label>
                  <input
                    type="number"
                    min="0"
                    value={readinessForm.hackathonCount}
                    onChange={(e) => setReadinessForm({ ...readinessForm, hackathonCount: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={readinessLoading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 text-white text-xs font-bold shadow-md hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
              >
                {readinessLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{readinessLoading ? 'Analyzing Readiness...' : 'Calculate AI Readiness Score'}</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Assessment Scorecard</h3>
            {readinessResult ? (
              <div className="space-y-6">
                <div className="flex items-center gap-5 p-6 rounded-2xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-lg">
                    {readinessResult.overallScore}%
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">Overall Hackathon Readiness</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Based on your skills, project experience, and hackathon history.</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">Preparation Recommendations</h5>
                  <div className="space-y-2">
                    {readinessResult.preparationPlan?.map((step: any, idx: number) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                        <div className="font-bold text-slate-900 dark:text-white">
                          Step {step.step}: {step.title}
                        </div>
                        <p className="text-slate-600 dark:text-slate-300">{step.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-20 text-center text-slate-400 text-xs">
                Fill out the assessment form on the left and click calculate to view your readiness scorecard.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tool 2: GitHub Analyser */}
      {activeTool === 'github' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">GitHub Portfolio Analyser</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Enter a public GitHub username or profile details to receive expert AI feedback on your repository quality, documentation, and presentation.
              </p>
            </div>
            <form onSubmit={runGithub} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">GitHub Username</label>
                <input
                  type="text"
                  required
                  value={githubUsername}
                  onChange={(e) => setGithubUsername(e.target.value)}
                  placeholder="e.g. torvalds"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={githubLoading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 text-white text-xs font-bold shadow-md hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
              >
                {githubLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Github className="w-4 h-4" />}
                <span>{githubLoading ? 'Analyzing GitHub Profile...' : 'Analyze GitHub Profile'}</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Portfolio Insights &amp; Recommendations</h3>
            {githubResult ? (
              <div className="space-y-6">
                <div className="flex items-center gap-5 p-6 rounded-2xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20">
                  <div className="w-16 h-16 rounded-2xl bg-cyan-500 text-white font-extrabold text-xl flex items-center justify-center">
                    {githubResult.portfolioScore}/100
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">GitHub Quality Score</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Evaluation for user @{githubUsername}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
                    <h5 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Strengths</span>
                    </h5>
                    <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc list-inside">
                      {githubResult.strengths?.map((s: string, i: number) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 space-y-2">
                    <h5 className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" />
                      <span>Suggested Improvements</span>
                    </h5>
                    <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 list-disc list-inside">
                      {githubResult.improvements?.map((imp: string, i: number) => (
                        <li key={i}>{imp}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-20 text-center text-slate-400 text-xs">
                Enter a GitHub username and click analyze to view professional portfolio feedback.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tool 3: Project Evaluator */}
      {activeTool === 'evaluator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">AI Project Evaluator</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Submit your project idea or MVP description to receive a comprehensive judge-style scorecard and anticipated questions.
              </p>
            </div>
            <form onSubmit={runEvaluator} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Project Title</label>
                <input
                  type="text"
                  required
                  value={evalForm.title}
                  onChange={(e) => setEvalForm({ ...evalForm, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Project Description &amp; Core Features</label>
                <textarea
                  required
                  rows={3}
                  value={evalForm.description}
                  onChange={(e) => setEvalForm({ ...evalForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Technology Stack</label>
                <input
                  type="text"
                  required
                  value={evalForm.techStack}
                  onChange={(e) => setEvalForm({ ...evalForm, techStack: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={evalLoading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 text-white text-xs font-bold shadow-md hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
              >
                {evalLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{evalLoading ? 'Evaluating Project...' : 'Evaluate Project with AI'}</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Judge Scorecard &amp; Feedback</h3>
            {evalResult ? (
              <div className="space-y-6">
                <div className="flex items-center gap-5 p-6 rounded-2xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 text-white font-extrabold text-xl flex items-center justify-center">
                    {evalResult.overallScore}/100
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">Hackathon Suitability Score</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Assessed for innovation, feasibility, and technical depth.</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">Anticipated Judge Questions</h5>
                  <div className="space-y-2">
                    {evalResult.judgeQuestions?.map((q: string, idx: number) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-300 font-medium">
                        ❓ {q}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-20 text-center text-slate-400 text-xs">
                Submit your project details on the left to generate a professional judge evaluation scorecard.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tool 4: Doc Generator */}
      {activeTool === 'docs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">AI Documentation Generator</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Instantly generate professional Markdown README and project documentation.
              </p>
            </div>
            <form onSubmit={runDocGen} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Project Name</label>
                <input
                  type="text"
                  required
                  value={docForm.projectName}
                  onChange={(e) => setDocForm({ ...docForm, projectName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Summary</label>
                <input
                  type="text"
                  required
                  value={docForm.summary}
                  onChange={(e) => setDocForm({ ...docForm, summary: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Tech Stack</label>
                <input
                  type="text"
                  required
                  value={docForm.techStack}
                  onChange={(e) => setDocForm({ ...docForm, techStack: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={docLoading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 text-white text-xs font-bold shadow-md hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
              >
                {docLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                <span>{docLoading ? 'Generating Documentation...' : 'Generate Project README'}</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Generated Documentation</h3>
              {docResult && (
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(docResult);
                    setDocCopied(true);
                    setTimeout(() => setDocCopied(false), 2000);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer"
                >
                  {docCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{docCopied ? 'Copied!' : 'Copy Markdown'}</span>
                </button>
              )}
            </div>
            {docResult ? (
              <pre className="p-4 rounded-2xl bg-slate-950 text-emerald-400 font-mono text-xs overflow-x-auto max-h-[420px] whitespace-pre-wrap">
                {docResult}
              </pre>
            ) : (
              <div className="py-20 text-center text-slate-400 text-xs">
                Configure your project details on the left and click generate to create comprehensive Markdown documentation.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tool 5: Mock Arena */}
      {activeTool === 'arena' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Mock Hackathon Arena</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Simulate a hackathon sprint. Choose a problem challenge and submit your MVP concept for AI evaluation.
              </p>
            </div>
            <form onSubmit={runArena} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Challenge Problem Statement</label>
                <textarea
                  required
                  rows={3}
                  value={arenaForm.problemStatement}
                  onChange={(e) => setArenaForm({ ...arenaForm, problemStatement: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Your Solution / Architecture Summary</label>
                <textarea
                  required
                  rows={3}
                  value={arenaForm.studentSolution}
                  onChange={(e) => setArenaForm({ ...arenaForm, studentSolution: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={arenaLoading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 text-white text-xs font-bold shadow-md hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
              >
                {arenaLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlayCircle className="w-4 h-4" />}
                <span>{arenaLoading ? 'Evaluating Submission...' : 'Submit to Mock Arena'}</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Arena Performance Report</h3>
            {arenaResult ? (
              <div className="space-y-6">
                <div className="flex items-center gap-5 p-6 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500 text-white font-extrabold text-xl flex items-center justify-center">
                    {arenaResult.score}%
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">Challenge Performance Score</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Evaluated for innovation, technical depth, and execution.</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400">Mentor Feedback</h5>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                    {arenaResult.feedback}
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-20 text-center text-slate-400 text-xs">
                Submit your mock hackathon solution on the left to receive AI mentorship feedback and performance scoring.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tool 6: Opportunity Matcher */}
      {activeTool === 'matcher' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">AI Opportunity Matcher</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Discover hackathons, internships, and workshops tailored precisely to your student profile and skills.
              </p>
            </div>
            <button
              onClick={runMatcher}
              disabled={matcherLoading}
              className="py-3 px-6 rounded-xl bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 text-white text-xs font-bold shadow-md hover:opacity-90 disabled:opacity-60 flex items-center gap-2 cursor-pointer shrink-0"
            >
              {matcherLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Briefcase className="w-4 h-4" />}
              <span>{matcherLoading ? 'Matching Opportunities...' : 'Find Matching Opportunities'}</span>
            </button>
          </div>

          {matcherResult ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {matcherResult.recommendations?.map((rec: any, idx: number) => (
                <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-base font-bold text-slate-900 dark:text-white">{rec.title}</h4>
                      <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-500 px-2.5 py-1 rounded-full font-bold">
                        {rec.matchScore}% Match
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-purple-600 dark:text-cyan-400 inline-block">{rec.type}</span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{rec.description}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">{rec.whyItMatches}</span>
                    <a
                      href={rec.link || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold hover:opacity-90"
                    >
                      Apply Now →
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-20 text-center text-slate-400 text-xs bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
              Click &quot;Find Matching Opportunities&quot; above to generate personalized recommendations based on your student profile.
            </div>
          )}
        </div>
      )}

      {/* Tool 7: Troubleshooter */}
      {activeTool === 'troubleshooter' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">AI Project Troubleshooter</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Paste your code and error message to receive instant debugging analysis and corrected code.
              </p>
            </div>
            <form onSubmit={runTroubleshooter} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Code Snippet</label>
                <textarea
                  required
                  rows={4}
                  value={troubleForm.codeSnippet}
                  onChange={(e) => setTroubleForm({ ...troubleForm, codeSnippet: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 text-emerald-400 font-mono text-xs border border-slate-800"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Error Message / Unexpected Behavior</label>
                <input
                  type="text"
                  required
                  value={troubleForm.errorMessage}
                  onChange={(e) => setTroubleForm({ ...troubleForm, errorMessage: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono text-rose-500"
                />
              </div>
              <button
                type="submit"
                disabled={troubleLoading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 text-white text-xs font-bold shadow-md hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
              >
                {troubleLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wrench className="w-4 h-4" />}
                <span>{troubleLoading ? 'Debugging Code...' : 'Diagnose &amp; Fix with AI'}</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Debugging Analysis &amp; Fixes</h3>
            {troubleResult ? (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-300 space-y-1">
                  <div className="font-bold">Root Cause Analysis</div>
                  <p>{troubleResult.errorCause}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="font-bold text-slate-900 dark:text-white">Simple Explanation</div>
                  <p className="text-slate-600 dark:text-slate-300">{troubleResult.explanation}</p>
                </div>
                {troubleResult.correctedCode && (
                  <div className="space-y-1">
                    <div className="font-bold text-slate-900 dark:text-white">Corrected Code</div>
                    <pre className="p-4 rounded-2xl bg-slate-950 text-emerald-400 font-mono text-xs overflow-x-auto whitespace-pre-wrap">
                      {troubleResult.correctedCode}
                    </pre>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-20 text-center text-slate-400 text-xs">
                Submit code and error details on the left for AI root-cause diagnosis and fixes.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
