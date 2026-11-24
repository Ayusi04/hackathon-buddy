export interface VerifiedResource {
  title: string;
  type: 'Official Docs' | 'Free Tutorial' | 'Video Lecture' | 'Practice Site' | 'GitHub Repo' | 'Project Idea';
  url: string;
  verified: boolean;
}

const TRUSTED_DOMAINS = [
  'docs.python.org',
  'developer.mozilla.org',
  'react.dev',
  'typescriptlang.org',
  'nodejs.org',
  'en.cppreference.com',
  'dev.java',
  'scikit-learn.org',
  'pytorch.org',
  'tensorflow.org',
  'huggingface.co',
  'freecodecamp.org',
  'leetcode.com',
  'geeksforgeeks.org',
  'roadmap.sh',
  'github.com',
  'owasp.org',
  'kaggle.com',
  'w3schools.com',
  'youtube.com',
  'web.dev',
  'expressjs.com',
  'postgresql.org',
  'mongodb.com',
  'docker.com',
  'kubernetes.io',
];

export const VERIFIED_RESOURCE_LIBRARY: Record<string, VerifiedResource[]> = {
  python: [
    { title: 'Official Python 3 Documentation', type: 'Official Docs', url: 'https://docs.python.org/3/', verified: true },
    { title: 'freeCodeCamp Python Curriculum', type: 'Free Tutorial', url: 'https://www.freecodecamp.org/learn/scientific-computing-with-python/', verified: true },
    { title: 'CS50 Python Lectures (YouTube)', type: 'Video Lecture', url: 'https://www.youtube.com/@cs50', verified: true },
    { title: 'LeetCode Python Practice', type: 'Practice Site', url: 'https://leetcode.com/problemset/', verified: true },
    { title: 'The Algorithms — Python (GitHub)', type: 'GitHub Repo', url: 'https://github.com/TheAlgorithms/Python', verified: true },
  ],
  web: [
    { title: 'MDN Web Docs (HTML, CSS, JS)', type: 'Official Docs', url: 'https://developer.mozilla.org/en-US/docs/Learn', verified: true },
    { title: 'React Official Documentation', type: 'Official Docs', url: 'https://react.dev/learn', verified: true },
    { title: 'web.dev Learn Responsive Design', type: 'Free Tutorial', url: 'https://web.dev/learn/', verified: true },
    { title: 'freeCodeCamp Responsive & Full-Stack', type: 'Practice Site', url: 'https://www.freecodecamp.org/learn/', verified: true },
    { title: 'Full Stack Open (GitHub / Course)', type: 'GitHub Repo', url: 'https://github.com/fullstack-hy2020/fullstack-hy2020.github.io', verified: true },
  ],
  javascript: [
    { title: 'MDN JavaScript Guide', type: 'Official Docs', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', verified: true },
    { title: 'TypeScript Handbook', type: 'Official Docs', url: 'https://www.typescriptlang.org/docs/handbook/', verified: true },
    { title: 'Node.js Learn Guides', type: 'Official Docs', url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs', verified: true },
    { title: '30 Seconds of Code (GitHub)', type: 'GitHub Repo', url: 'https://github.com/Chalarangelo/30-seconds-of-code', verified: true },
  ],
  cpp: [
    { title: 'cppreference C/C++ Standard Docs', type: 'Official Docs', url: 'https://en.cppreference.com/w/', verified: true },
    { title: 'GeeksforGeeks C/C++ Tutorials', type: 'Free Tutorial', url: 'https://www.geeksforgeeks.org/c-plus-plus/', verified: true },
    { title: 'LeetCode DSA Problemset', type: 'Practice Site', url: 'https://leetcode.com/problemset/', verified: true },
    { title: 'The Algorithms — C++ (GitHub)', type: 'GitHub Repo', url: 'https://github.com/TheAlgorithms/C-Plus-Plus', verified: true },
  ],
  ai: [
    { title: 'Hugging Face Learn Courses', type: 'Free Tutorial', url: 'https://huggingface.co/learn', verified: true },
    { title: 'PyTorch Official Tutorials', type: 'Official Docs', url: 'https://pytorch.org/tutorials/', verified: true },
    { title: 'Scikit-learn User Guide', type: 'Official Docs', url: 'https://scikit-learn.org/stable/user_guide.html', verified: true },
    { title: 'Kaggle Learn Free Micro-Courses', type: 'Practice Site', url: 'https://www.kaggle.com/learn', verified: true },
    { title: 'Hands-On ML Notebooks (GitHub)', type: 'GitHub Repo', url: 'https://github.com/ageron/handson-ml3', verified: true },
  ],
  hackathon: [
    { title: 'Developer Roadmaps (roadmap.sh)', type: 'Free Tutorial', url: 'https://roadmap.sh/', verified: true },
    { title: 'MDN Web APIs & Fetch Guide', type: 'Official Docs', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API', verified: true },
    { title: 'Awesome Hackathon Projects (GitHub)', type: 'GitHub Repo', url: 'https://github.com/topics/hackathon-project', verified: true },
  ],
};

export function pickVerifiedResourcesForTopic(subject: string): VerifiedResource[] {
  const s = subject.toLowerCase();
  const matched: VerifiedResource[] = [];
  if (/python|django|flask|fastapi/.test(s)) matched.push(...VERIFIED_RESOURCE_LIBRARY.python);
  if (/web|html|css|react|full.?stack|frontend|next/.test(s)) matched.push(...VERIFIED_RESOURCE_LIBRARY.web);
  if (/javascript|typescript|node|express/.test(s)) matched.push(...VERIFIED_RESOURCE_LIBRARY.javascript);
  if (/c\+\+|cpp|\bc\b|dsa|algorithm|competitive|interview|java/.test(s)) matched.push(...VERIFIED_RESOURCE_LIBRARY.cpp);
  if (/ai|machine learning|ml|deep learning|data science|gen.?ai|llm/.test(s)) matched.push(...VERIFIED_RESOURCE_LIBRARY.ai);
  if (matched.length === 0) matched.push(...VERIFIED_RESOURCE_LIBRARY.hackathon);
  return matched.slice(0, 6);
}

export function sanitizeResourceUrl(rawUrl: string): { url: string; verified: boolean } {
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') {
      return { url: '', verified: false };
    }
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    const isTrusted = TRUSTED_DOMAINS.some((d) => host === d || host.endsWith('.' + d));
    return { url: u.toString(), verified: isTrusted };
  } catch {
    return { url: '', verified: false };
  }
}
