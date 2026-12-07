import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Globe,
  Play,
  ArrowRight,
  KeyRound,
  Braces,
  Server,
  Monitor,
  Copy,
  Check,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { authFetch } from '../../utils/authFetch';

interface ApiPlaygroundViewProps {
  onOpenAiBuddyWithContext: (context: string) => void;
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

const CONCEPT_GUIDES = [
  {
    id: 'what',
    title: 'What APIs Are',
    body: 'An API (Application Programming Interface) is a structured menu of URLs your frontend calls to ask a backend or external service for data or actions.',
  },
  {
    id: 'lifecycle',
    title: 'Request-Response Cycle',
    body: 'Your browser sends an HTTP Request (Method + URL + optional JSON body). The server validates it, talks to a database or AI, and returns a Status Code (like 200 OK) + JSON.',
  },
  {
    id: 'methods',
    title: 'GET / POST / PUT / DELETE',
    body: 'GET reads data, POST creates new items, PUT updates an existing item by ID, and DELETE removes an item.',
  },
  {
    id: 'keys',
    title: 'API Keys Safety',
    body: 'Never paste secret API keys (like GEMINI_API_KEY) into React frontend files. Always call your own /api/* backend route where keys stay hidden on the server.',
  },
  {
    id: 'json',
    title: 'JSON Responses',
    body: 'JSON looks just like JavaScript objects ({ "title": "EcoScan", "status": "ready" }) and is the universal language APIs use to pass structured data.',
  },
  {
    id: 'integrate',
    title: 'Integrating in React',
    body: 'Wrap fetch() inside try/catch, show a loading spinner while awaiting res.json(), and render clear error messages if !res.ok.',
  },
];

export function ApiPlaygroundView({ onOpenAiBuddyWithContext }: ApiPlaygroundViewProps) {
  const [selectedGuide, setSelectedGuide] = useState(CONCEPT_GUIDES[0]);
  const [method, setMethod] = useState<HttpMethod>('GET');
  const [endpoint, setEndpoint] = useState('/api/sandbox/api-demo');
  const [bodyText, setBodyText] = useState(
    JSON.stringify(
      {
        title: 'AI Hostel Study Buddy',
        stack: 'React + Express + Gemini',
        status: 'building',
      },
      null,
      2
    )
  );
  const [loading, setLoading] = useState(false);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [responseJson, setResponseJson] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState(false);

  const sendLiveRequest = async () => {
    setLoading(true);
    const started = performance.now();
    try {
      const options: RequestInit = { method };
      if (method === 'POST' || method === 'PUT') {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = bodyText;
      }
      const res = await authFetch(endpoint, options);
      const elapsed = Math.round(performance.now() - started);
      setStatusCode(res.status);
      setLatencyMs(elapsed);
      const parsed = await res.json().catch(() => ({ raw: 'Non-JSON response' }));
      setResponseJson(JSON.stringify(parsed, null, 2));
    } catch (err: unknown) {
      setStatusCode(0);
      setLatencyMs(Math.round(performance.now() - started));
      setResponseJson(
        JSON.stringify(
          { error: err instanceof Error ? err.message : 'Network error' },
          null,
          2
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchSnippet =
    method === 'GET' || method === 'DELETE'
      ? `const res = await fetch('${endpoint}', {\n  method: '${method}'\n});\nconst json = await res.json();\nconsole.log(json);`
      : `const res = await fetch('${endpoint}', {\n  method: '${method}',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify(${bodyText.replace(/\n/g, ' ')})\n});\nconst json = await res.json();`;

  const handleCopySnippet = () => {
    navigator.clipboard.writeText(fetchSnippet);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* Header */}
      <div className="border-b border-[#B9A1E8]/25 dark:border-[#B9A1E8]/15 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#6D4DA8] dark:text-[#D5FF72]">
            <Globe className="w-3.5 h-3.5" />
            <span>Mission 07 · Interactive API Playground</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#211A29] dark:text-[#F8F5F0] tracking-tight">
            Learn &amp; Test Live REST APIs Safely
          </h1>
          <p className="text-sm text-[#6E5C8A] dark:text-[#B9A1E8]/85 max-w-2xl">
            Send real GET, POST, PUT, and DELETE requests to your personal practice server endpoint, inspect status codes and JSON payloads, and understand how APIs connect everything.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onOpenAiBuddyWithContext(
              'Explain REST APIs, GET vs POST, JSON payloads, and status codes 200, 201, 400, 404 for a hackathon beginner.'
            )
          }
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D5FF72] to-[#B9A1E8] text-[#211A29] text-xs font-extrabold flex items-center gap-2 cursor-pointer shrink-0 shadow-md"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Ask Buddy About APIs</span>
        </button>
      </div>

      {/* Visual Request-Response Flow Diagram */}
      <section className="glass-panel-elevated rounded-3xl p-6 space-y-4">
        <div className="text-xs font-mono uppercase tracking-wider text-[#6D4DA8] dark:text-[#D5FF72] font-bold">
          Visual Request-Response Lifecycle
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="p-4 rounded-2xl bg-[#F8F5F0] dark:bg-[#211A29]/75 border border-[#D5FF72]/40 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#211A29] dark:text-[#F8F5F0]">
              <Monitor className="w-4 h-4 text-[#6D4DA8] dark:text-[#D5FF72]" />
              <span>1. Browser Client Sends Request</span>
            </div>
            <div className="font-mono text-[11px] text-[#6D4DA8] dark:text-[#D5FF72]">
              {method} {endpoint}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-1 py-2">
            <div className="flex items-center gap-2 text-xs font-mono text-[#6E5C8A] dark:text-[#B9A1E8]">
              <span>HTTP Request</span>
              <ArrowRight className="w-4 h-4 text-[#6D4DA8] dark:text-[#B9A1E8]" />
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#4A6B11] dark:text-[#D5FF72]">
              <ArrowRight className="w-4 h-4 rotate-180" />
              <span>{statusCode !== null ? `Status ${statusCode} JSON` : 'JSON Response'}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8F5F0] dark:bg-[#211A29]/75 border border-[#B9A1E8]/35 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#211A29] dark:text-[#F8F5F0]">
              <Server className="w-4 h-4 text-[#6D4DA8] dark:text-[#B9A1E8]" />
              <span>2. Express Server Processes</span>
            </div>
            <div className="text-[11px] text-[#6E5C8A] dark:text-[#8E7AAE]">
              Verifies auth, updates practice store, returns clean JSON
            </div>
          </div>
        </div>
      </section>

      {/* Beginner Concept Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {CONCEPT_GUIDES.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setSelectedGuide(g)}
            className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
              selectedGuide.id === g.id
                ? 'bg-[#D5FF72]/20 border-[#D5FF72] text-[#211A29] dark:text-[#F8F5F0]'
                : 'glass-panel text-[#30253A] dark:text-[#B9A1E8] hover:border-[#D5FF72]/45'
            }`}
          >
            <div className="text-xs font-bold leading-snug">{g.title}</div>
          </button>
        ))}
      </div>

      <motion.div
        key={selectedGuide.id}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-2xl glass-panel text-xs sm:text-sm text-[#30253A] dark:text-[#F8F5F0]/90 flex items-start gap-3"
      >
        <KeyRound className="w-4 h-4 text-[#6D4DA8] dark:text-[#D5FF72] shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-[#211A29] dark:text-[#F8F5F0]">{selectedGuide.title}: </span>
          {selectedGuide.body}
        </div>
      </motion.div>

      {/* Live API Tester */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 glass-panel-elevated rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#211A29] dark:text-[#F8F5F0]">
              Live Request Builder
            </h2>
            <span className="text-[11px] font-mono text-[#4A6B11] dark:text-[#D5FF72]">Real Server Endpoint</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {(['GET', 'POST', 'PUT', 'DELETE'] as HttpMethod[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMethod(m);
                  if ((m === 'PUT' || m === 'DELETE') && endpoint === '/api/sandbox/api-demo') {
                    setEndpoint('/api/sandbox/api-demo/1');
                  } else if ((m === 'GET' || m === 'POST') && endpoint.includes('/api-demo/')) {
                    setEndpoint('/api/sandbox/api-demo');
                  }
                }}
                className={`px-3.5 py-2 rounded-xl font-mono text-xs font-extrabold cursor-pointer ${
                  method === m
                    ? 'bg-[#D5FF72] text-[#211A29]'
                    : 'bg-[#F8F5F0] dark:bg-[#211A29] text-[#30253A] dark:text-[#B9A1E8]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-mono uppercase tracking-wider text-[#6E5C8A] dark:text-[#8E7AAE]">
              Endpoint URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F8F5F0] dark:bg-[#211A29] border border-[#B9A1E8]/35 dark:border-[#B9A1E8]/20 font-mono text-xs text-[#211A29] dark:text-[#D5FF72] focus:outline-none focus:border-[#D5FF72]"
              />
              <button
                type="button"
                onClick={() => void sendLiveRequest()}
                disabled={loading}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D5FF72] to-[#B9A1E8] text-[#211A29] font-extrabold text-xs cursor-pointer flex items-center gap-1.5 shrink-0 disabled:opacity-60"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>Send</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => {
                  setMethod('GET');
                  setEndpoint('/api/sandbox/api-demo');
                }}
                className="text-[#6D4DA8] dark:text-[#D5FF72] hover:underline cursor-pointer"
              >
                GET /api/sandbox/api-demo
              </button>
              <button
                type="button"
                onClick={() => {
                  setMethod('GET');
                  setEndpoint('/api/health');
                }}
                className="text-[#6D4DA8] dark:text-[#B9A1E8] hover:underline cursor-pointer"
              >
                GET /api/health
              </button>
            </div>
          </div>

          {(method === 'POST' || method === 'PUT') && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono uppercase tracking-wider text-[#6E5C8A] dark:text-[#8E7AAE]">
                JSON Request Body
              </label>
              <textarea
                rows={6}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-[#F8F5F0] dark:bg-[#211A29] border border-[#B9A1E8]/35 dark:border-[#B9A1E8]/20 font-mono text-xs text-[#211A29] dark:text-[#D5FF72] focus:outline-none focus:border-[#D5FF72]"
              />
            </div>
          )}

          <div className="space-y-1.5 pt-2 border-t border-[#B9A1E8]/20 dark:border-[#B9A1E8]/15">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#6E5C8A] dark:text-[#8E7AAE]">
              <span>Equivalent JavaScript fetch() Code</span>
              <button
                type="button"
                onClick={handleCopySnippet}
                className="text-[#6D4DA8] dark:text-[#D5FF72] flex items-center gap-1 cursor-pointer"
              >
                {copiedCode ? <Check className="w-3 h-3 text-[#6D4DA8] dark:text-[#D5FF72]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="p-3 rounded-xl bg-[#211A29] border border-[#B9A1E8]/20 text-[11px] font-mono text-[#F8F5F0] overflow-x-auto">
              <code>{fetchSnippet}</code>
            </pre>
          </div>
        </div>

        <div className="lg:col-span-6 glass-panel rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between border-b border-[#B9A1E8]/20 dark:border-[#B9A1E8]/15 pb-3">
            <div className="flex items-center gap-2 font-bold text-xs text-[#211A29] dark:text-[#F8F5F0]">
              <Braces className="w-4 h-4 text-[#6D4DA8] dark:text-[#D5FF72]" />
              <span>Live JSON Response</span>
            </div>
            {statusCode !== null && (
              <div className="flex items-center gap-3 font-mono text-xs">
                <span
                  className={`font-bold ${
                    statusCode >= 200 && statusCode < 300 ? 'text-[#D5FF72]' : 'text-rose-400'
                  }`}
                >
                  HTTP {statusCode}
                </span>
                {latencyMs !== null && <span className="text-[#8E7AAE]">{latencyMs} ms</span>}
              </div>
            )}
          </div>

          <pre className="flex-1 min-h-[280px] p-4 rounded-2xl bg-[#211A29] border border-[#B9A1E8]/20 font-mono text-xs text-[#D5FF72] overflow-auto leading-relaxed">
            <code>
              {responseJson ||
                '// Click "Send" on the left to execute a real HTTP request and inspect the live JSON response here.'}
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
}
