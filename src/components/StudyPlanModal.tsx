import { useState } from 'react';
import { Sparkles, X, Calendar, Rocket } from 'lucide-react';

interface StudyPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function StudyPlanModal({ isOpen, onClose }: StudyPlanModalProps) {
  const [goal, setGoal] = useState('Full-Stack Web Development & Hackathon Readiness');
  const [level, setLevel] = useState('Beginner');
  const [days, setDays] = useState(7);

  const [loading, setLoading] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGeneratePlan = async () => {
    setLoading(true);
    setGeneratedPlan(null);
    try {
      const res = await fetch('/api/gemini/study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal, level, days })
      });
      const data = await res.json();
      if (data.plan) {
        setGeneratedPlan(data.plan);
      } else {
        setGeneratedPlan('Could not generate study plan.');
      }
    } catch (err: any) {
      setGeneratedPlan('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-5 relative max-h-[90vh] flex flex-col justify-between shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs text-purple-600 dark:text-purple-400 font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Customized Learning Roadmap</span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Generate Your Personal Study Plan</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tell AI Buddy your goals and time commitment to get a day-by-day project-based learning schedule.
          </p>
        </div>

        {!generatedPlan ? (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Target Skill Goal / Technology</label>
              <input
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Experience Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs text-slate-900 dark:text-slate-200 focus:outline-none"
                >
                  <option value="Beginner">Absolute Beginner</option>
                  <option value="Intermediate">Intermediate Developer</option>
                  <option value="Advanced">Advanced Engineer</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Timeframe</label>
                <select
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="w-full mt-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs text-slate-900 dark:text-slate-200 focus:outline-none"
                >
                  <option value={3}>3 Days (Express Crash Course)</option>
                  <option value={7}>7 Days (Recommended standard)</option>
                  <option value={14}>14 Days (Comprehensive Mastery)</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGeneratePlan}
              disabled={loading}
              className="w-full py-3 text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'AI Creating Roadmap...' : 'Generate Roadmap'}</span>
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-4">
            <div className="prose prose-xs max-w-none text-slate-800 dark:text-slate-300 whitespace-pre-line leading-relaxed font-sans bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              {generatedPlan}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setGeneratedPlan(null)}
                className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                ← Edit Parameters
              </button>

              <button
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 rounded-lg"
              >
                Start Learning Now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
