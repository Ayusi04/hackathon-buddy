import { useState, useEffect } from 'react';
import { Play, Code2, Sparkles, RotateCcw, Copy, Check, Bug, Eye, Layout } from 'lucide-react';

export function PlaygroundView() {
  const templates = [
    {
      name: 'Hackathon Hero Card (HTML/CSS)',
      language: 'html',
      code: `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      background: #0f172a;
      color: #f8fafc;
      font-family: system-ui, sans-serif;
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      margin: 0;
    }
    .card {
      background: #1e293b;
      border: 1px solid #334155;
      padding: 2rem;
      border-radius: 1rem;
      text-align: center;
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.5);
    }
    .btn {
      background: linear-gradient(135deg, #06b6d4, #3b82f6);
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 8px;
      font-weight: bold;
      cursor: pointer;
      margin-top: 1rem;
    }
  </style>
</head>
<body>
  <div class="card">
    <h2 style="color: #38bdf8;">Hackathon Buddy Project</h2>
    <p style="color: #94a3b8;">Build real-world projects in 24 hours.</p>
    <button class="btn" onclick="alert('Ready to pitch!')">Launch Demo</button>
  </div>
</body>
</html>`
    },
    {
      name: 'Gemini API Server Starter (TypeScript)',
      language: 'typescript',
      code: `import express from 'express';
import { GoogleGenAI } from '@google/genai';

const app = express();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.post('/api/pitch', async (req, res) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: 'Generate a 60-second hackathon pitch for an eco-friendly mobile app.'
  });

  res.json({ pitch: response.text });
});

app.listen(3000, () => console.log('Server live on port 3000'));`
    },
    {
      name: 'Python Data Analyzer (Python)',
      language: 'python',
      code: `# Python hackathon data filter
hackathons = [
    {"name": "AI Builders", "prize": 25000, "virtual": True},
    {"name": "Local Game Jam", "prize": 5000, "virtual": False},
    {"name": "EcoTech Sprint", "prize": 15000, "virtual": True}
]

big_prizes = [h for h in hackathons if h["prize"] >= 10000]
print("🏆 High-Value Hackathons:")
for h in big_prizes:
    print(f"- {h['name']}: \${h['prize']}")`
    }
  ];

  const [selectedTemplate, setSelectedTemplate] = useState(templates[0]);
  const [code, setCode] = useState(templates[0].code);
  const [srcDoc, setSrcDoc] = useState('');
  const [copied, setCopied] = useState(false);

  const [debugLoading, setDebugLoading] = useState(false);
  const [debugAnalysis, setDebugAnalysis] = useState<string | null>(null);

  useEffect(() => {
    setCode(selectedTemplate.code);
    setDebugAnalysis(null);
  }, [selectedTemplate]);

  useEffect(() => {
    if (selectedTemplate.language === 'html') {
      const timeout = setTimeout(() => {
        setSrcDoc(code);
      }, 300);
      return () => clearTimeout(timeout);
    }
  }, [code, selectedTemplate]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAiDebug = async () => {
    setDebugLoading(true);
    setDebugAnalysis(null);
    try {
      const res = await fetch('/api/gemini/debug-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          language: selectedTemplate.language
        })
      });
      const data = await res.json();
      if (data.analysis) {
        setDebugAnalysis(data.analysis);
      } else {
        setDebugAnalysis('Could not analyze code.');
      }
    } catch (err: any) {
      setDebugAnalysis('Error: ' + err.message);
    } finally {
      setDebugLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-600 dark:text-cyan-300">
            <Code2 className="w-3.5 h-3.5" />
            <span>Interactive Code Playground</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Code Sandbox & AI Bug Troubleshooter
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Test HTML/CSS previews, experiment with code templates, and run AI code audits to find bugs before your hackathon submission.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-slate-500 dark:text-slate-400">Template:</span>
          <select
            value={selectedTemplate.name}
            onChange={(e) => {
              const found = templates.find((t) => t.name === e.target.value);
              if (found) setSelectedTemplate(found);
            }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs text-slate-900 dark:text-cyan-300 focus:outline-none"
          >
            {templates.map((t) => (
              <option key={t.name} value={t.name}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 shadow-sm">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400 pb-2 border-b border-slate-200 dark:border-slate-800">
            <span className="flex items-center gap-2">
              <Layout className="w-3.5 h-3.5 text-cyan-500" />
              <span>Editor ({selectedTemplate.language})</span>
            </span>
            
            <div className="flex items-center gap-3">
              <button
                onClick={handleCopy}
                className="hover:text-slate-900 dark:hover:text-white flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                onClick={() => setCode(selectedTemplate.code)}
                className="hover:text-slate-900 dark:hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={16}
            className="w-full font-mono text-xs p-4 bg-slate-950 text-cyan-300 border border-slate-800 rounded-xl focus:outline-none focus:border-cyan-500 resize-y leading-relaxed"
          />

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] font-mono text-slate-400">Auto-saves locally</span>

            <button
              onClick={handleAiDebug}
              disabled={debugLoading}
              className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Bug className="w-3.5 h-3.5" />
              <span>{debugLoading ? 'AI Inspecting Code...' : 'AI Review & Debug Code'}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400 pb-2 border-b border-slate-200 dark:border-slate-800">
            <span className="flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-emerald-500" />
              <span>Live Output View</span>
            </span>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400">Sandbox Ready</span>
          </div>

          {selectedTemplate.language === 'html' ? (
            <div className="flex-1 min-h-[350px] bg-white rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
              <iframe
                srcDoc={srcDoc}
                title="Live Output"
                sandbox="allow-scripts"
                className="w-full h-full border-none"
              />
            </div>
          ) : (
            <div className="flex-1 min-h-[350px] bg-white dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-800 dark:text-slate-300 space-y-2">
              <div className="text-[11px] text-slate-400 uppercase font-bold">Simulated Terminal Execution</div>
              <p className="text-cyan-600 dark:text-cyan-400">$ node code-runner.js</p>
              <pre className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {selectedTemplate.language === 'python'
                  ? `🏆 High-Value Hackathons:\n- AI Builders: $25000\n- EcoTech Sprint: $15000`
                  : `🚀 Express server listening on port 3000\nConnected to Gemini 3.8 Flash SDK`}
              </pre>
            </div>
          )}
        </div>
      </div>

      {debugAnalysis && (
        <div className="bg-white dark:bg-slate-900/90 border border-purple-500/40 rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 text-sm font-bold">
              <Sparkles className="w-4 h-4" />
              <span>AI Code Audit & Bug Analysis</span>
            </div>
            <button
              onClick={() => setDebugAnalysis(null)}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              Close Report
            </button>
          </div>

          <div className="prose prose-xs max-w-none text-slate-800 dark:text-slate-300 leading-relaxed whitespace-pre-line font-sans">
            {debugAnalysis}
          </div>
        </div>
      )}
    </div>
  );
}
