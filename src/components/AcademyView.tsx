import { useState, useEffect } from 'react';
import { 
  CheckCircle, Play, Code2, AlertTriangle, BookOpen, Download, 
  Terminal, ExternalLink, ChevronRight, CheckCircle2, RotateCcw, Sparkles
} from 'lucide-react';
import { LEARNING_PATHS } from '../data/learningPaths';
import { LearningPath, Lesson, Level } from '../types';

interface AcademyViewProps {
  initialPathId?: string;
  onOpenAiBuddyWithContext: (context: string) => void;
}

export function AcademyView({ initialPathId, onOpenAiBuddyWithContext }: AcademyViewProps) {
  const [selectedPath, setSelectedPath] = useState<LearningPath>(
    LEARNING_PATHS.find((p) => p.id === initialPathId) || LEARNING_PATHS[0]
  );
  const [selectedLesson, setSelectedLesson] = useState<Lesson>(selectedPath.lessons[0]);
  const [activeTab, setActiveTab] = useState<'lessons' | 'projects' | 'errors' | 'installation' | 'resources'>('lessons');
  const [levelFilter, setLevelFilter] = useState<Level | 'All'>('All');
  
  // Interactive Exercise State
  const [userCode, setUserCode] = useState('');
  const [exerciseOutput, setExerciseOutput] = useState<string | null>(null);
  const [exerciseError, setExerciseError] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  // Persistent user progress stored in localStorage
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('hb_completed_lessons');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (initialPathId) {
      const found = LEARNING_PATHS.find((p) => p.id === initialPathId);
      if (found) {
        setSelectedPath(found);
        setSelectedLesson(found.lessons[0]);
      }
    }
  }, [initialPathId]);

  useEffect(() => {
    if (selectedLesson.exercise) {
      setUserCode(selectedLesson.exercise.initialCode);
      setExerciseOutput(null);
      setExerciseError(null);
      setShowHint(false);
    }
  }, [selectedLesson]);

  const toggleLessonComplete = (lessonId: string) => {
    setCompletedLessons((prev) => {
      const next = prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId];
      try {
        localStorage.setItem('hb_completed_lessons', JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
  };

  const runCodeExercise = () => {
    setExerciseOutput(null);
    setExerciseError(null);
    try {
      let logs: string[] = [];
      const customConsole = {
        log: (...args: any[]) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
        error: (...args: any[]) => logs.push('ERROR: ' + args.join(' ')),
        warn: (...args: any[]) => logs.push('WARN: ' + args.join(' '))
      };

      const runFn = new Function('console', userCode);
      runFn(customConsole);

      if (logs.length > 0) {
        setExerciseOutput(logs.join('\n'));
      } else {
        setExerciseOutput('✓ Code executed successfully with zero errors!');
      }
    } catch (err: any) {
      setExerciseError(err.message || 'Execution error');
    }
  };

  const filteredLessons = selectedPath.lessons.filter((l) =>
    levelFilter === 'All' ? true : l.level === levelFilter
  );

  const pathProgressPercent = Math.round(
    (selectedPath.lessons.filter((l) => completedLessons.includes(l.id)).length /
      selectedPath.lessons.length) *
      100
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* Academy Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6 space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-600 dark:text-cyan-300">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Learn & Build Academy</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Project-Based Learning Paths
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          Zero fluff. Choose a technology path, follow step-by-step interactive lessons, solve practical coding challenges, and build real-world hackathon projects.
        </p>
      </div>

      {/* Path Selector Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2 pb-2 overflow-x-auto">
        {LEARNING_PATHS.map((path) => {
          const isSelected = path.id === selectedPath.id;
          return (
            <button
              key={path.id}
              onClick={() => {
                setSelectedPath(path);
                setSelectedLesson(path.lessons[0]);
              }}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-900 text-white dark:bg-slate-900 border-cyan-500 shadow-md shadow-cyan-500/10'
                  : 'bg-white dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <span className="text-xs font-bold line-clamp-1">{path.title}</span>
              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-1">
                {path.lessons.length} Lessons
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Path Header Card */}
      <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{selectedPath.title}</h2>
              <span className="text-xs font-mono text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-0.5 rounded">
                Path Track
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              {selectedPath.fullIntro}
            </p>
          </div>

          {/* Progress gauge */}
          <div className="bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-4 rounded-xl min-w-[200px] space-y-2 text-right">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">Path Progress</span>
              <span className="font-mono text-cyan-600 dark:text-cyan-400 font-bold">{pathProgressPercent}%</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-400 h-full transition-all duration-500 rounded-full"
                style={{ width: `${pathProgressPercent}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              {selectedPath.lessons.filter((l) => completedLessons.includes(l.id)).length} / {selectedPath.lessons.length} Lessons Finished
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
          {[
            { id: 'lessons', label: 'Lessons & Exercises' },
            { id: 'installation', label: 'Tools & Installation' },
            { id: 'projects', label: 'Mini & Capstone Projects' },
            { id: 'errors', label: 'Common Errors & Solutions' },
            { id: 'resources', label: 'Recommended Resources' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content 1: Lessons & Interactive Coding */}
        {activeTab === 'lessons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2">
            {/* Sidebar Lesson List */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Modules</span>
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-lg border border-slate-200 dark:border-slate-800">
                  {['All', 'Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setLevelFilter(lvl as any)}
                      className={`px-2 py-0.5 text-[10px] rounded transition-colors ${
                        levelFilter === lvl
                          ? 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                {filteredLessons.map((lesson) => {
                  const isSelected = selectedLesson.id === lesson.id;
                  const isDone = completedLessons.includes(lesson.id);

                  return (
                    <div
                      key={lesson.id}
                      onClick={() => setSelectedLesson(lesson)}
                      className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex items-start gap-3 ${
                        isSelected
                          ? 'bg-slate-100 dark:bg-slate-800/90 border-cyan-500 text-slate-900 dark:text-white shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLessonComplete(lesson.id);
                        }}
                        className={`mt-0.5 shrink-0 ${
                          isDone ? 'text-emerald-500' : 'text-slate-400 dark:text-slate-600 hover:text-slate-600'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>

                      <div className="space-y-1 flex-1">
                        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                          <span>{lesson.level}</span>
                          <span className="font-mono">{lesson.duration}</span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">{lesson.title}</h4>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Main Lesson Viewer */}
            <div className="lg:col-span-8 space-y-6 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <div className="text-xs text-cyan-600 dark:text-cyan-400 font-mono">
                    {selectedLesson.level} Level · {selectedLesson.duration}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">{selectedLesson.title}</h3>
                </div>

                <button
                  onClick={() => toggleLessonComplete(selectedLesson.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${
                    completedLessons.includes(selectedLesson.id)
                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {completedLessons.includes(selectedLesson.id) ? 'Completed' : 'Mark as Complete'}
                  </span>
                </button>
              </div>

              {/* Lesson markdown */}
              <div className="prose prose-xs sm:prose-sm max-w-none text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line font-sans">
                {selectedLesson.contentMarkdown}
              </div>

              {/* Prerequisites & Tools */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4 rounded-lg text-xs">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Prerequisites:</span>
                  <ul className="list-disc list-inside text-slate-700 dark:text-slate-300 mt-1 space-y-0.5">
                    {selectedLesson.prerequisites.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 font-semibold">Required Tools:</span>
                  <ul className="list-disc list-inside text-slate-700 dark:text-slate-300 mt-1 space-y-0.5">
                    {selectedLesson.requiredTools.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Practical Exercise */}
              {selectedLesson.exercise && (
                <div className="border border-cyan-500/30 rounded-xl p-5 bg-white dark:bg-slate-900/90 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Code2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        Practical Exercise: {selectedLesson.exercise.title}
                      </h4>
                    </div>
                    <button
                      onClick={() => onOpenAiBuddyWithContext(`Lesson: ${selectedLesson.title}, Exercise: ${selectedLesson.exercise?.title}`)}
                      className="text-xs text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ask AI for Help</span>
                    </button>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300">{selectedLesson.exercise.description}</p>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-950 px-3 py-1.5 rounded-t-lg border border-slate-200 dark:border-slate-800">
                      <span>Interactive Code Sandbox</span>
                      <button
                        onClick={() => setUserCode(selectedLesson.exercise?.initialCode || '')}
                        className="hover:text-slate-900 dark:hover:text-slate-200 flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    </div>
                    <textarea
                      value={userCode}
                      onChange={(e) => setUserCode(e.target.value)}
                      rows={6}
                      className="w-full font-mono text-xs p-3 bg-slate-950 text-cyan-300 border border-slate-800 rounded-b-lg focus:outline-none focus:border-cyan-500 resize-y"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => setShowHint(!showHint)}
                      className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                    >
                      {showHint ? 'Hide Hint' : '💡 Show Hint'}
                    </button>

                    <button
                      onClick={runCodeExercise}
                      className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Run & Test Code</span>
                    </button>
                  </div>

                  {showHint && (
                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200">
                      Hint: {selectedLesson.exercise.hint}
                    </div>
                  )}

                  {exerciseOutput && (
                    <div className="p-3 rounded-lg bg-slate-950 border border-emerald-500/40 text-xs font-mono text-emerald-400 space-y-1">
                      <div className="text-[10px] text-slate-500 uppercase">Console Output</div>
                      <pre className="whitespace-pre-wrap">{exerciseOutput}</pre>
                    </div>
                  )}

                  {exerciseError && (
                    <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/40 text-xs font-mono text-red-300 space-y-1">
                      <div className="text-[10px] text-red-400 uppercase">Error Output</div>
                      <pre className="whitespace-pre-wrap">{exerciseError}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab Content 2: Installation */}
        {activeTab === 'installation' && (
          <div className="space-y-6">
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6 rounded-xl space-y-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Required Software & Installation Guide</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-2">
                  <h4 className="font-semibold text-slate-500 dark:text-slate-400 uppercase">Prerequisites</h4>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300 list-disc list-inside">
                    {selectedPath.prerequisites.map((req, i) => (
                      <li key={i}>{req}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold text-slate-500 dark:text-slate-400 uppercase">Required Software</h4>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300 list-disc list-inside">
                    {selectedPath.requiredSoftware.map((sw, i) => (
                      <li key={i}>{sw}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 uppercase font-mono">Step-by-Step Installation Instructions</h4>
                <ol className="space-y-2 text-xs text-slate-800 dark:text-slate-300 list-decimal list-inside font-mono">
                  {selectedPath.installationSteps.map((step, i) => (
                    <li key={i} className="bg-white dark:bg-slate-900 p-2.5 rounded border border-slate-200 dark:border-slate-800">{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* Tab Content 3: Projects */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Mini & Real-World Capstone Projects</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {selectedPath.miniProjects.map((mp) => (
                <div key={mp.id} className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-cyan-600 dark:text-cyan-400">{mp.difficulty} Mini-Project</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">{mp.estimatedTime}</span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">{mp.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{mp.description}</p>
                  
                  <div className="space-y-2 pt-2">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase">Steps:</span>
                    <ol className="list-decimal list-inside text-xs text-slate-700 dark:text-slate-300 space-y-1">
                      {mp.steps.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              ))}

              {selectedPath.realWorldProjects.map((rp, idx) => (
                <div key={idx} className="bg-purple-50 dark:bg-slate-950 border border-purple-200 dark:border-purple-500/30 rounded-xl p-5 space-y-4">
                  <div className="text-xs font-semibold text-purple-600 dark:text-purple-400">Real-World Hackathon Project</div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">{rp.title}</h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300">{rp.description}</p>

                  <div className="p-3 bg-purple-100 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-500/20 rounded-lg text-xs text-purple-900 dark:text-purple-200 space-y-1">
                    <span className="font-bold">💡 Hackathon Pitch Concept:</span>
                    <p>{rp.hackathonIdea}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Content 4: Common Errors */}
        {activeTab === 'errors' && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Common Mistakes, Bugs & Fixes</h3>

            <div className="space-y-4">
              {selectedPath.commonErrors.map((err, i) => (
                <div key={i} className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-sm font-bold">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{err.errorTitle}</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-3 bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 space-y-1">
                      <span className="text-slate-500 dark:text-slate-400 font-semibold">Symptom:</span>
                      <p className="text-slate-700 dark:text-slate-300">{err.symptom}</p>
                    </div>
                    <div className="p-3 bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 space-y-1">
                      <span className="text-slate-500 dark:text-slate-400 font-semibold">Root Cause:</span>
                      <p className="text-slate-700 dark:text-slate-300">{err.cause}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] font-mono text-cyan-600 dark:text-cyan-400 uppercase">Corrected Solution Code</span>
                    <pre className="p-3 bg-slate-950 text-cyan-300 font-mono text-xs rounded border border-slate-800 overflow-x-auto">
                      {err.solutionCode}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab Content 5: Resources */}
        {activeTab === 'resources' && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recommended Resources</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {selectedPath.resources.map((res, idx) => (
                <a
                  key={idx}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-cyan-500/50 p-4 rounded-xl flex items-center justify-between text-xs text-slate-800 dark:text-slate-200 transition-colors group"
                >
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">{res.name}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">{res.type}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-cyan-500" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
