export type ProjectType = 'web' | 'javascript' | 'typescript' | 'python' | 'c' | 'cpp';
export type FileLanguage = 'html' | 'css' | 'javascript' | 'typescript' | 'python' | 'c' | 'cpp';

export interface SandboxFile {
  id: string;
  name: string;
  language: FileLanguage;
  content: string;
}

export interface SandboxProject {
  id: string;
  name: string;
  projectType: ProjectType;
  activeFileId: string;
  files: SandboxFile[];
  stdin: string;
  updatedAt: number;
}

export interface ExecutionOutput {
  ok: boolean;
  status: 'success' | 'compile_error' | 'runtime_error' | 'timeout' | 'output_limit' | 'aborted';
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
  executionTimeMs: number;
  engine: string;
  errorLine: number | null;
}

export interface ConsoleLogEntry {
  id: string;
  level: 'log' | 'info' | 'warn' | 'error';
  message: string;
  timestamp: string;
  lineNumber?: number;
}

export type BugSeverity = 'Critical' | 'High' | 'Medium' | 'Low';
export type BugErrorType =
  | 'Syntax Error'
  | 'Runtime Error'
  | 'Logic Error'
  | 'Security Vulnerability'
  | 'Performance Issue'
  | 'Best Practice';

export interface BugItem {
  id: string;
  title: string;
  errorType: BugErrorType;
  severity: BugSeverity;
  lineNumber: number;
  explanation: string;
  rootCause: string;
  suggestedSolution: string;
  correctedSnippet: string;
}

export interface BugReport {
  summary: string;
  overallHealth: 'critical' | 'warnings' | 'clean';
  securityNotes: string;
  bugs: BugItem[];
}

export interface AutoFixResponse {
  fixedCode: string;
  changeSummary: string;
  changes: Array<{ lineHint: string; description: string }>;
}

export interface StarterTemplate {
  id: string;
  name: string;
  description: string;
  projectType: ProjectType;
  stdin: string;
  files: Array<Omit<SandboxFile, 'id'>>;
}

export const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: 'tpl-web-demo',
    name: 'Hackathon Pitch Card (HTML/CSS/JS)',
    description: 'Multi-file HTML, CSS & interactive JavaScript project',
    projectType: 'web',
    stdin: '',
    files: [
      {
        name: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hackathon Demo</title>
</head>
<body>
  <main class="card">
    <span class="badge">LIVE SANDBOX</span>
    <h1>Hackathon Buddy Project</h1>
    <p class="subtitle">Edit HTML, CSS, and JS files together with instant preview.</p>
    <div class="counter-box">
      <span id="count-label">Pitch Votes: 0</span>
      <button id="vote-btn" class="btn">Upvote Idea</button>
    </div>
  </main>
</body>
</html>`,
      },
      {
        name: 'styles.css',
        language: 'css',
        content: `* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: radial-gradient(circle at top, #44315F, #291B3E);
  color: #FCFAFF;
  font-family: system-ui, -apple-system, sans-serif;
  padding: 1rem;
}

.card {
  width: 100%;
  max-width: 380px;
  background: rgba(68, 49, 95, 0.9);
  border: 1px solid rgba(220, 210, 255, 0.35);
  border-radius: 16px;
  padding: 1.75rem;
  text-align: center;
  box-shadow: 0 20px 35px -10px rgba(18, 10, 32, 0.65);
}

.badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #FFF0A8;
  background: rgba(255, 240, 168, 0.14);
  border: 1px solid rgba(255, 240, 168, 0.4);
  padding: 4px 10px;
  border-radius: 999px;
}

h1 {
  font-size: 1.35rem;
  margin: 0.9rem 0 0.4rem;
  color: #DCD2FF;
}

.subtitle {
  font-size: 0.9rem;
  color: #B8DFFF;
  margin-bottom: 1.25rem;
}

.counter-box {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  align-items: center;
}

#count-label {
  font-weight: 600;
  color: #FCFAFF;
}

.btn {
  background: linear-gradient(135deg, #DCD2FF, #B8DFFF, #F6C5E8);
  color: #44315F;
  border: none;
  padding: 10px 20px;
  border-radius: 10px;
  font-weight: 700;
  cursor: pointer;
}`,
      },
      {
        name: 'app.js',
        language: 'javascript',
        content: `let votes = 0;
const label = document.getElementById('count-label');
const button = document.getElementById('vote-btn');

console.log('Sandbox web app initialized');

button.addEventListener('click', () => {
  votes += 1;
  label.textContent = \`Pitch Votes: \${votes}\`;
  console.log(\`Vote recorded! Total: \${votes}\`);
});`,
      },
    ],
  },
  {
    id: 'tpl-python-stdin',
    name: 'Python Hackathon Scorer (Python)',
    description: 'Real Python 3 execution with stdin support',
    projectType: 'python',
    stdin: 'AI Health Copilot\n92\n88\n95',
    files: [
      {
        name: 'main.py',
        language: 'python',
        content: `import sys

lines = [line.strip() for line in sys.stdin.read().splitlines() if line.strip()]
project_name = lines[0] if lines else "EcoTrack"
scores = [int(x) for x in lines[1:]] if len(lines) > 1 else [85, 90, 91]

avg_score = sum(scores) / len(scores)
print(f"Project: {project_name}")
print(f"Judge Scores: {scores}")
print(f"Average Score: {avg_score:.2f}/100")

if avg_score >= 90:
    print("Verdict: Finalist Tier!")
else:
    print("Verdict: Strong Contender")`,
      },
    ],
  },
  {
    id: 'tpl-ts-algo',
    name: 'TypeScript Team Matcher (TypeScript)',
    description: 'Compiled with esbuild & executed in isolated Node.js',
    projectType: 'typescript',
    stdin: '',
    files: [
      {
        name: 'main.ts',
        language: 'typescript',
        content: `interface Developer {
  name: string;
  role: 'Frontend' | 'Backend' | 'AI/ML';
  skills: string[];
}

const team: Developer[] = [
  { name: 'Aarav', role: 'Frontend', skills: ['React', 'TypeScript', 'Tailwind'] },
  { name: 'Diya', role: 'Backend', skills: ['Node.js', 'Express', 'PostgreSQL'] },
  { name: 'Rohan', role: 'AI/ML', skills: ['Python', 'Gemini API'] },
];

function formatRoster(members: Developer[]): string {
  return members
    .map((m, idx) => \`\${idx + 1}. \${m.name} [\${m.role}] -> \${m.skills.join(', ')}\`)
    .join('\\n');
}

console.log('=== Hackathon Squad Roster ===');
console.log(formatRoster(team));`,
      },
    ],
  },
  {
    id: 'tpl-js-node',
    name: 'JavaScript Quick Runner (JS)',
    description: 'Standalone Node.js isolated script with stdin',
    projectType: 'javascript',
    stdin: 'Kolkata\nHackathon Buddy',
    files: [
      {
        name: 'main.js',
        language: 'javascript',
        content: `const fs = require('fs');
const input = fs.readFileSync(0, 'utf8').trim().split(/\\r?\\n/);

const city = input[0] || 'Kolkata';
const team = input[1] || 'Team Alpha';

const events = [
  { name: 'Jadavpur HackFest', city: 'Kolkata', prize: 50000 },
  { name: 'KGP AI Sprint', city: 'Kharagpur', prize: 75000 },
  { name: 'Salt Lake Web3 Build', city: 'Kolkata', prize: 40000 },
];

const local = events.filter((e) => e.city.toLowerCase() === city.toLowerCase());
console.log(\`Greeting \${team} from \${city}!\`);
console.log(\`Found \${local.length} nearby events:\`, local);`,
      },
    ],
  },
  {
    id: 'tpl-c-stdio',
    name: 'C Array & Stdin Demo (C)',
    description: 'C program with scanf/printf in isolated sandbox',
    projectType: 'c',
    stdin: '5\n10 25 18 42 7',
    files: [
      {
        name: 'main.c',
        language: 'c',
        content: `#include <stdio.h>

int main() {
  int n;
  if (scanf("%d", &n) != 1 || n <= 0) {
    printf("Provide count followed by integers in stdin.\\n");
    return 0;
  }

  int sum = 0, maxVal = -1000000;
  for (int i = 0; i < n; i++) {
    int val;
    scanf("%d", &val);
    sum += val;
    if (val > maxVal) maxVal = val;
  }

  printf("Count: %d\\nSum: %d\\nMax: %d\\n", n, sum, maxVal);
  return 0;
}`,
      },
    ],
  },
  {
    id: 'tpl-cpp-algo',
    name: 'C++ Prime Checker (C++)',
    description: 'C++ program with cin/cout in isolated sandbox',
    projectType: 'cpp',
    stdin: '29',
    files: [
      {
        name: 'main.cpp',
        language: 'cpp',
        content: `#include <iostream>
using namespace std;

bool isPrime(int n) {
  if (n <= 1) return false;
  for (int i = 2; i * i <= n; i++) {
    if (n % i == 0) return false;
  }
  return true;
}

int main() {
  int num = 29;
  cin >> num;
  cout << num << (isPrime(num) ? " is a prime number." : " is not prime.") << endl;
  return 0;
}`,
      },
    ],
  },
  {
    id: 'tpl-buggy-test',
    name: 'Buggy Python Practice (Debug Demo)',
    description: 'Intentional syntax + logic bugs to test AI Troubleshooter',
    projectType: 'python',
    stdin: '',
    files: [
      {
        name: 'buggy_app.py',
        language: 'python',
        content: `def calculate_average(numbers)
    total = 0
    for i in range(len(numbers) + 1):
        total += numbers[i]
    return total / len(number)

scores = [80, 90, 100]
print("Average:", calculate_average(scores))`,
      },
    ],
  },
];

export function detectLanguageFromFilename(filename: string): FileLanguage {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.html') || lower.endsWith('.htm')) return 'html';
  if (lower.endsWith('.css')) return 'css';
  if (lower.endsWith('.ts') || lower.endsWith('.tsx')) return 'typescript';
  if (lower.endsWith('.py')) return 'python';
  if (lower.endsWith('.cpp') || lower.endsWith('.cc') || lower.endsWith('.cxx')) return 'cpp';
  if (lower.endsWith('.c') || lower.endsWith('.h')) return 'c';
  return 'javascript';
}

export function createProjectFromTemplate(template: StarterTemplate): SandboxProject {
  const timestamp = Date.now();
  const files: SandboxFile[] = template.files.map((f, idx) => ({
    ...f,
    id: `file-${timestamp}-${idx}`,
  }));
  return {
    id: `proj-${timestamp}-${Math.random().toString(36).slice(2, 6)}`,
    name: template.name.replace(/\s*\(.*?\)\s*$/, ''),
    projectType: template.projectType,
    activeFileId: files[0].id,
    files,
    stdin: template.stdin,
    updatedAt: timestamp,
  };
}
