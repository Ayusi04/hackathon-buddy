import express from 'express';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { Type } from '@google/genai';
import {
  GEMINI_PRIMARY_MODEL,
  getGenAIClient,
  parseGeminiError,
  runWithTimeoutAndRetry,
} from './server/geminiHelpers.ts';
import { executeInSandbox, SandboxLanguage } from './server/sandboxRunner.ts';
import { buildAiBuddySystemInstruction, MentorMode } from './server/verifiedEventsContext.ts';
import {
  customizeStructuredRoadmap,
  generateStructuredRoadmap,
  StructuredRoadmap,
} from './server/studyRoadmapService.ts';
import {
  AuthenticatedRequest,
  checkLoginRateLimit,
  checkResetRateLimit,
  deletePendingProfile,
  getFirebaseProviderStatus,
  getPendingProfile,
  recordLoginAttemptResult,
  requireAdmin,
  requireAuth,
  requireVerifiedAuth,
  savePendingProfile,
} from './server/firebaseAuth.ts';

dotenv.config();

export const app = express();
const PORT = process.env.PORT || 3000;

// Security headers across all responses, including malformed request bodies.
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=63072000');
  }
  next();
});

app.use(express.json({ limit: '512kb' }));

const SUPPORTED_SANDBOX_LANGS = new Set<SandboxLanguage>([
  'python',
  'javascript',
  'typescript',
  'c',
  'cpp',
]);

function parseModelJson(text: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(text);
    return value !== null && typeof value === 'object' && !Array.isArray(value)
      ? value as Record<string, unknown>
      : null;
  } catch {
    return null;
  }
}

function invalidAiResponse(res: express.Response) {
  return res.status(502).json({
    error: 'AI returned an incomplete or invalid response. Please retry.',
    code: 'AI_INVALID_RESPONSE',
  });
}

function parseAiScore(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;
}

function prepareChatPayload(body: any) {
  const {
    message,
    history = [],
    context = '',
    mode = 'mentor',
    conversationId = '',
    attachment = null,
  } = body || {};

  if (!message || typeof message !== 'string' || !message.trim()) {
    return { error: 'Message is required and must be non-empty.' };
  }
  if (message.length > 30_000) {
    return { error: 'Message exceeds 30,000 character limit.' };
  }

  let userText = message.trim();
  if (attachment && typeof attachment === 'object' && typeof attachment.content === 'string') {
    const safeName = String(attachment.name || 'uploaded-file.txt').replace(/[^\w.\- ]+/g, '').slice(0, 80);
    const safeContent = attachment.content.slice(0, 40_000);
    userText += `\n\n[Attached File: ${safeName}]\n\`\`\`\n${safeContent}\n\`\`\``;
  }

  const sanitizedHistory = Array.isArray(history)
    ? history
        .slice(-20)
        .filter((h: any) => h && (typeof h.text === 'string' || typeof h.parts?.[0]?.text === 'string'))
        .map((h: any) => ({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: String(h.text || h.parts?.[0]?.text || '').slice(0, 20_000) }],
        }))
    : [];

  const validModes = new Set<MentorMode>(['mentor', 'code', 'project', 'learn']);
  const safeMode: MentorMode = validModes.has(mode) ? mode : 'mentor';

  const systemInstruction = buildAiBuddySystemInstruction({
    mode: safeMode,
    context: typeof context === 'string' ? context.slice(0, 6000) : '',
  });

  return {
    conversationId: typeof conversationId === 'string' ? conversationId.slice(0, 64) : '',
    systemInstruction,
    contents: [...sanitizedHistory, { role: 'user', parts: [{ text: userText }] }],
  };
}

// 0. Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, geminiConfigured: Boolean(getGenAIClient()) });
});

// 0b. Authentication Provider Readiness & Session / Rate Limit Endpoints
app.get('/api/auth/provider-status', async (_req, res) => {
  const status = await getFirebaseProviderStatus(false);
  return res.json(status);
});

app.get('/api/auth/session', requireAuth, (req: AuthenticatedRequest, res) => {
  return res.json({
    authenticated: true,
    user: req.authUser,
  });
});

app.post('/api/auth/login-rate-limit', (req, res) => {
  const { email = '', action = 'check', success = false } = req.body || {};
  if (typeof email !== 'string' || email.length > 254) {
    return res.status(400).json({ error: 'Valid email string is required.' });
  }
  if (action === 'record') {
    const result = recordLoginAttemptResult(req, email, Boolean(success));
    if (!result.allowed) {
      res.setHeader('Retry-After', String(result.retryAfterSeconds));
      return res.status(429).json({
        allowed: false,
        retryAfterSeconds: result.retryAfterSeconds,
        error: `Too many failed login attempts. Try again in ${Math.ceil(result.retryAfterSeconds / 60)} minute(s).`,
      });
    }
    return res.json(result);
  }
  const check = checkLoginRateLimit(req, email);
  if (!check.allowed) {
    res.setHeader('Retry-After', String(check.retryAfterSeconds));
    return res.status(429).json({
      allowed: false,
      retryAfterSeconds: check.retryAfterSeconds,
      error: `Too many failed login attempts. Try again in ${Math.ceil(check.retryAfterSeconds / 60)} minute(s).`,
    });
  }
  return res.json(check);
});

app.post('/api/auth/reset-rate-limit', (req, res) => {
  const { email = '' } = req.body || {};
  if (typeof email !== 'string' || email.length > 254) {
    return res.status(400).json({ error: 'Valid email string is required.' });
  }
  const check = checkResetRateLimit(req, email);
  if (!check.allowed) {
    res.setHeader('Retry-After', String(check.retryAfterSeconds));
    return res.status(429).json({
      allowed: false,
      retryAfterSeconds: check.retryAfterSeconds,
      error: `Too many password reset requests. Please wait ${check.retryAfterSeconds} seconds.`,
    });
  }
  return res.json(check);
});

app.get('/api/auth/pending-profile', requireAuth, (req: AuthenticatedRequest, res) => {
  const uid = req.authUser!.uid;
  return res.json({ profile: getPendingProfile(uid) });
});

app.post('/api/auth/pending-profile', requireAuth, (req: AuthenticatedRequest, res) => {
  const uid = req.authUser!.uid;
  const { fullName, college, course, academicYear, skills, interests, avatarUrl } = req.body || {};
  const cleanName = String(fullName || '').trim().slice(0, 100);
  const cleanCollege = String(college || '').trim().slice(0, 160);
  const cleanCourse = String(course || '').trim().slice(0, 120);
  const cleanYear = String(academicYear || '1st Year').trim().slice(0, 40);

  if (cleanName.length < 2 || cleanCollege.length < 2 || cleanCourse.length < 2) {
    return res.status(400).json({ error: 'Full name, college, and course are required.' });
  }

  savePendingProfile({
    uid,
    fullName: cleanName,
    college: cleanCollege,
    course: cleanCourse,
    academicYear: cleanYear,
    skills: Array.isArray(skills) ? skills.map((s: unknown) => String(s).slice(0, 80)).slice(0, 25) : [],
    interests: Array.isArray(interests) ? interests.map((s: unknown) => String(s).slice(0, 80)).slice(0, 25) : [],
    avatarUrl: typeof avatarUrl === 'string' ? avatarUrl.slice(0, 200000) : '',
    updatedAt: Date.now(),
  });
  return res.json({ ok: true });
});

app.delete('/api/auth/pending-profile', requireAuth, (req: AuthenticatedRequest, res) => {
  deletePendingProfile(req.authUser!.uid);
  return res.json({ ok: true });
});

app.get('/api/admin/overview', requireAdmin, (req: AuthenticatedRequest, res) => {
  return res.json({
    ok: true,
    adminUid: req.authUser!.uid,
    adminEmail: req.authUser!.email,
    capabilities: ['Manage Announcements', 'Manage Curated Hackathons', 'Manage Approved Resources'],
  });
});

// 1a. Standard JSON Chat with AI Buddy / Mentor
app.post('/api/gemini/chat', requireVerifiedAuth, async (req, res) => {
  try {
    const prepared = prepareChatPayload(req.body);
    if ('error' in prepared) {
      return res.status(400).json({ error: prepared.error });
    }

    const ai = getGenAIClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
    }

    const response = await runWithTimeoutAndRetry((model) =>
      ai.models.generateContent({
        model,
        contents: prepared.contents,
        config: { systemInstruction: prepared.systemInstruction },
      })
    );

    const reply = (response.text || '').trim();
    if (!reply) {
      return res.status(502).json({
        error: 'AI Buddy received an empty response from Gemini. Please retry.',
        code: 'EMPTY_RESPONSE',
      });
    }

    return res.json({ reply, conversationId: prepared.conversationId });
  } catch (error) {
    const parsed = parseGeminiError(error);
    console.error('Gemini Chat Error:', parsed.code, parsed.message);
    return res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
});

// 1b. Streaming SSE Chat with AI Buddy (supports Stop Generation, fallback model, and full-loop timeout)
app.post('/api/gemini/chat/stream', requireVerifiedAuth, async (req, res) => {
  const prepared = prepareChatPayload(req.body);
  if ('error' in prepared) {
    return res.status(400).json({ error: prepared.error });
  }

  const ai = getGenAIClient();
  if (!ai) {
    return res.status(503).json({
      error: 'AI connection failed. Please check the API configuration.',
      code: 'API_KEY_MISSING',
    });
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  let clientClosed = false;
  res.on('close', () => {
    if (!res.writableFinished) {
      clientClosed = true;
    }
  });

  const sendEvent = (payload: Record<string, unknown>) => {
    if (clientClosed || res.writableEnded) return;
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  const modelsToTry = [GEMINI_PRIMARY_MODEL, 'gemini-3.1-flash-lite'];
  let fullText = '';
  let lastError: unknown = null;

  for (let idx = 0; idx < modelsToTry.length; idx++) {
    const model = modelsToTry[idx];
    let timedOut = false;
    const deadlineTimer = setTimeout(() => {
      timedOut = true;
    }, 30000);

    try {
      const stream = await Promise.race([
        ai.models.generateContentStream({
          model,
          contents: prepared.contents,
          config: { systemInstruction: prepared.systemInstruction },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('TIMEOUT: Stream connection exceeded 25s limit.')), 25000)
        ),
      ]);

      const deadlineAt = Date.now() + 30000;
      const iterator = stream[Symbol.asyncIterator]();

      while (!clientClosed && !timedOut) {
        const remainingMs = deadlineAt - Date.now();
        if (remainingMs <= 0) {
          timedOut = true;
          break;
        }
        const nextResult = await Promise.race([
          iterator.next(),
          new Promise<{ done: true; value: undefined }>((resolve) =>
            setTimeout(() => {
              timedOut = true;
              resolve({ done: true, value: undefined });
            }, remainingMs)
          ),
        ]);
        if (nextResult.done) break;
        const delta = nextResult.value?.text || '';
        if (delta) {
          fullText += delta;
          sendEvent({ type: 'delta', text: delta });
        }
      }

      clearTimeout(deadlineTimer);

      if (timedOut && !fullText.trim()) {
        throw new Error('TIMEOUT: The AI response took too long.');
      }

      // Stream succeeded or produced partial content before timeout/abort
      lastError = null;
      break;
    } catch (error) {
      clearTimeout(deadlineTimer);
      lastError = error;
      const parsed = parseGeminiError(error);
      const canFallback =
        !clientClosed &&
        !fullText.trim() &&
        idx < modelsToTry.length - 1 &&
        (parsed.status === 429 || parsed.status === 503 || parsed.status === 500);

      if (canFallback) {
        console.warn(`Stream model ${model} hit ${parsed.code}; retrying with fallback model.`);
        await new Promise((r) => setTimeout(r, 450));
        continue;
      }
      break;
    }
  }

  if (!clientClosed) {
    if (lastError) {
      const parsed = parseGeminiError(lastError);
      console.error('Gemini Chat Stream Error:', parsed.code, parsed.message);
      sendEvent({ type: 'error', error: parsed.message, code: parsed.code });
    } else if (!fullText.trim()) {
      sendEvent({
        type: 'error',
        code: 'EMPTY_RESPONSE',
        error: 'Unable to process the AI response. Please try again.',
      });
    } else {
      sendEvent({
        type: 'done',
        fullText,
        conversationId: prepared.conversationId,
      });
    }
    if (!res.writableEnded) res.end();
  }
});

// 2. Generate Hackathon Pitch & Ideas
app.post('/api/gemini/generate-pitch', requireVerifiedAuth, async (req, res) => {
  try {
    const { topic, targetAudience, techStack } = req.body || {};
    const ai = getGenAIClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
    }

    const prompt = `Generate an impressive, structured Hackathon Pitch Outline & Project Concept based on:
- Theme/Topic: ${topic || 'AI for Social Good & Student Productivity'}
- Target Audience: ${targetAudience || 'College Students & Hackathon Judges'}
- Tech Stack: ${Array.isArray(techStack) ? techStack.join(', ') : 'React, Tailwind, Node.js, Gemini API'}

Return a structured response with:
1. Catchy Project Name & 1-Line Elevator Tagline
2. Problem Statement (The Pain Point)
3. Proposed Solution (Why it stands out)
4. Key Unique Features (3-4 bullet points)
5. 60-Second Demo Pitch Script (Word for word script for presenting to judges)
6. Hackathon Winning Tip (What will impress judges most)`;

    const response = await runWithTimeoutAndRetry((model) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction:
            'You are an elite Hackathon Judge & Accelerator Mentor specializing in high-impact student project pitches.',
        },
      })
    );

    return res.json({ pitch: response.text || '' });
  } catch (error) {
    const parsed = parseGeminiError(error);
    console.error('Pitch Generator Error:', parsed.code, parsed.message);
    return res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
});

// 3. Structured AI Code Analysis & Bug Troubleshooter
app.post('/api/gemini/debug-code', requireVerifiedAuth, async (req, res) => {
  try {
    const { code, language = 'javascript', runtimeError = '', errorDescription = '', stdin = '', files = [] } = req.body || {};
    const combinedError = String(runtimeError || errorDescription || '').trim();

    if (!code || typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ error: 'Source code is required for analysis.' });
    }
    if (code.length > 100_000) {
      return res.status(400).json({ error: 'Code exceeds 100,000 character analysis limit.' });
    }

    const ai = getGenAIClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
    }

    const lines = code.split('\n');
    const numberedCode = lines
      .map((line, idx) => `${idx + 1}: ${line}`)
      .join('\n');

    const extraFilesContext = Array.isArray(files) && files.length > 0
      ? files
          .slice(0, 6)
          .map((f: any) => `--- File: ${String(f.name || 'file')} ---\n${String(f.content || '').slice(0, 12000)}`)
          .join('\n\n')
      : '';

    const prompt = `Analyze the following ${language} code for bugs, runtime issues, logic flaws, security vulnerabilities, performance bottlenecks, and best-practice improvements.

${combinedError ? `Observed Compiler/Runtime Error Output:\n${combinedError}\n` : ''}
${stdin ? `Provided Standard Input (stdin):\n${stdin}\n` : ''}
Primary Source Code (with 1-indexed line numbers):
\`\`\`${language}
${numberedCode}
\`\`\`
${extraFilesContext ? `\nAdditional Project Files:\n${extraFilesContext}\n` : ''}

Instructions:
- Inspect line-by-line carefully against exact 1-indexed line numbers shown above.
- Check all 6 categories: Syntax Error, Runtime Error, Logic Error, Security Vulnerability, Performance Issue, Best Practice.
- Be honest and conservative: never claim code is guaranteed 100% bug-free or completely secure.
- Keep explanations beginner-friendly yet technically accurate.
- For each finding, provide exact lineNumber (integer >= 1 and <= ${lines.length}), severity (Critical | High | Medium | Low), clear root cause, suggested solution, and a concise correctedSnippet.`;

    const response = await runWithTimeoutAndRetry((model) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction:
            'You are a senior software engineer and patient code debugger. Return strictly valid JSON matching the requested schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: 'High-level 2-3 sentence assessment of what the code does and main problems found.',
              },
              overallHealth: {
                type: Type.STRING,
                description: 'One of: critical, warnings, clean',
              },
              securityNotes: {
                type: Type.STRING,
                description: 'Brief note on security posture or edge-case caveats without overclaiming.',
              },
              bugs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    errorType: {
                      type: Type.STRING,
                      description:
                        'One of: Syntax Error, Runtime Error, Logic Error, Security Vulnerability, Performance Issue, Best Practice',
                    },
                    severity: {
                      type: Type.STRING,
                      description: 'One of: Critical, High, Medium, Low',
                    },
                    lineNumber: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                    rootCause: { type: Type.STRING },
                    suggestedSolution: { type: Type.STRING },
                    correctedSnippet: { type: Type.STRING },
                  },
                  required: [
                    'title',
                    'errorType',
                    'severity',
                    'lineNumber',
                    'explanation',
                    'rootCause',
                    'suggestedSolution',
                    'correctedSnippet',
                  ],
                },
              },
            },
            required: ['summary', 'overallHealth', 'securityNotes', 'bugs'],
          },
        },
      })
    );

    const rawText = (response.text || '{}').trim();
    let report: any;
    try {
      report = JSON.parse(rawText);
    } catch {
      return res.status(502).json({
        error: 'AI returned malformed JSON response. Please try analysing again.',
      });
    }

    const totalLines = lines.length;
    const validSeverities = new Set(['Critical', 'High', 'Medium', 'Low']);
    const validTypes = new Set([
      'Syntax Error',
      'Runtime Error',
      'Logic Error',
      'Security Vulnerability',
      'Performance Issue',
      'Best Practice',
    ]);

    const normalizedBugs = Array.isArray(report?.bugs)
      ? report.bugs.map((b: any, idx: number) => {
          const rawLine = Number(b?.lineNumber);
          const clampedLine =
            Number.isFinite(rawLine) && rawLine >= 1
              ? Math.min(Math.round(rawLine), totalLines)
              : 1;
          return {
            id: `bug-${idx + 1}`,
            title: String(b?.title || `Issue #${idx + 1}`),
            errorType: validTypes.has(b?.errorType) ? b.errorType : 'Logic Error',
            severity: validSeverities.has(b?.severity) ? b.severity : 'Medium',
            lineNumber: clampedLine,
            explanation: String(b?.explanation || ''),
            rootCause: String(b?.rootCause || ''),
            suggestedSolution: String(b?.suggestedSolution || ''),
            correctedSnippet: String(b?.correctedSnippet || ''),
          };
        })
      : [];

    const health = ['critical', 'warnings', 'clean'].includes(report?.overallHealth)
      ? report.overallHealth
      : normalizedBugs.some((b: any) => b.severity === 'Critical' || b.severity === 'High')
        ? 'critical'
        : normalizedBugs.length > 0
          ? 'warnings'
          : 'clean';

    const structuredReport = {
      summary: String(report?.summary || 'Analysis completed.'),
      overallHealth: health,
      securityNotes: String(
        report?.securityNotes ||
          'Automated static review may not detect every runtime or environment-specific edge case.'
      ),
      bugs: normalizedBugs,
    };

    return res.json({
      report: structuredReport,
      analysis: structuredReport.summary,
    });
  } catch (error) {
    const parsed = parseGeminiError(error);
    console.error('Debug Code Error:', parsed.code, parsed.message);
    return res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
});

// 3b. AI Auto Fix Generator (returns diffable fixed code — never mutates client without confirmation)
app.post('/api/gemini/autofix-code', requireVerifiedAuth, async (req, res) => {
  try {
    const { code, language = 'javascript', runtimeError = '', bugSummary = '' } = req.body || {};
    if (!code || typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ error: 'Source code is required to generate a fix.' });
    }
    if (code.length > 100_000) {
      return res.status(400).json({ error: 'Code exceeds 100,000 character limit.' });
    }

    const ai = getGenAIClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
    }

    const prompt = `Fix the bugs and issues in the following ${language} code while strictly preserving the original program structure, variable names where valid, and intended behavior.

${runtimeError ? `Runtime/Compiler Error:\n${runtimeError}\n` : ''}
${bugSummary ? `Identified Issues Context:\n${bugSummary}\n` : ''}

Original Code:
\`\`\`${language}
${code}
\`\`\`

Return JSON containing:
- fixedCode: the complete, runnable, corrected ${language} file (not a partial diff, no markdown fences inside the string).
- changeSummary: concise summary of what was fixed.
- changes: list of specific line-level fixes made.`;

    const response = await runWithTimeoutAndRetry((model) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction:
            'You are a careful code repair assistant. Return complete, valid, clean source code in fixedCode that runs directly without placeholders or markdown backticks.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              fixedCode: { type: Type.STRING },
              changeSummary: { type: Type.STRING },
              changes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    lineHint: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                  required: ['lineHint', 'description'],
                },
              },
            },
            required: ['fixedCode', 'changeSummary', 'changes'],
          },
        },
      })
    );

    const parsedJson = JSON.parse((response.text || '{}').trim());
    if (!parsedJson.fixedCode || typeof parsedJson.fixedCode !== 'string') {
      return res.status(502).json({ error: 'AI failed to generate a valid fixed code output.' });
    }

    return res.json({
      fixedCode: parsedJson.fixedCode,
      changeSummary: String(parsedJson.changeSummary || 'Applied fixes to resolve detected issues.'),
      changes: Array.isArray(parsedJson.changes) ? parsedJson.changes : [],
    });
  } catch (error) {
    const parsed = parseGeminiError(error);
    console.error('Autofix Error:', parsed.code, parsed.message);
    return res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
});

// 3c. Interactive AI Debug Chat (context-aware around active code + error + analysis)
app.post('/api/gemini/debug-chat', requireVerifiedAuth, async (req, res) => {
  try {
    const {
      message,
      code = '',
      language = 'javascript',
      runtimeError = '',
      analysisSummary = '',
      history = [],
    } = req.body || {};

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Question message is required.' });
    }

    const ai = getGenAIClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
    }

    const systemInstruction = `You are an interactive AI Debugging Mentor embedded inside a student's Code Sandbox.
Active Language: ${language}
${runtimeError ? `Latest Runtime/Compiler Error:\n${runtimeError.slice(0, 2000)}` : 'No runtime error reported yet.'}
${analysisSummary ? `Previous Audit Summary:\n${analysisSummary.slice(0, 1500)}` : ''}

Current Code in Editor:
\`\`\`${language}
${String(code).slice(0, 25000)}
\`\`\`

Answer the developer's question clearly, reference exact lines or symbols from their code, explain why something breaks or behaves a certain way, and provide concrete minimal improvements.`;

    const sanitizedHistory = Array.isArray(history)
      ? history.slice(-14).map((h: any) => ({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: String(h.text || h.parts?.[0]?.text || '') }],
        }))
      : [];

    const response = await runWithTimeoutAndRetry((model) =>
      ai.models.generateContent({
        model,
        contents: [
          ...sanitizedHistory,
          { role: 'user', parts: [{ text: message }] },
        ],
        config: { systemInstruction },
      })
    );

    return res.json({ reply: response.text || 'No response generated.' });
  } catch (error) {
    const parsed = parseGeminiError(error);
    console.error('Debug Chat Error:', parsed.code, parsed.message);
    return res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
});

// 4. Isolated Backend Code Execution Sandbox (Python, JS, TS, C, C++)
app.post('/api/sandbox/execute', requireVerifiedAuth, async (req, res) => {
  if (process.env.VERCEL) {
    return res.status(503).json({
      ok: false,
      status: 'unavailable',
      error: 'Code execution requires an isolated sandbox service and is unavailable in this deployment.',
      code: 'SANDBOX_UNAVAILABLE',
    });
  }

  try {
    const { language, code, stdin = '' } = req.body || {};

    if (!language || !SUPPORTED_SANDBOX_LANGS.has(language)) {
      return res.status(400).json({
        error: `Unsupported language "${String(language)}". Supported backend languages: python, javascript, typescript, c, cpp.`,
      });
    }
    if (typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ error: 'Cannot execute empty source code.' });
    }

    const result = await executeInSandbox({
      language,
      code,
      stdin: typeof stdin === 'string' ? stdin : '',
    });

    return res.json(result);
  } catch (error: any) {
    console.error('Sandbox Execution Error:', error);
    return res.status(500).json({
      ok: false,
      status: 'runtime_error',
      stdout: '',
      stderr: error?.message || 'Sandbox execution failed unexpectedly.',
      exitCode: 1,
      timedOut: false,
      executionTimeMs: 0,
      engine: 'Sandbox Manager',
      errorLine: null,
    });
  }
});

// In-flight / short-TTL idempotency store to prevent duplicate roadmap creation on retries
const roadmapRequestCache = new Map<string, { createdAt: number; roadmap: StructuredRoadmap }>();

// 5a. Personalized Structured Study Roadmap Generator
app.post('/api/gemini/study-plan', requireVerifiedAuth, async (req, res) => {
  try {
    const {
      subject = '',
      category = 'Programming',
      level = 'Beginner',
      goal = '',
      dailyHours = 2,
      durationDays,
      days,
      learningStyle = 'Balanced',
      targetCompletionDate = '',
      requestId = '',
    } = req.body || {};

    const cleanSubject = String(subject || goal || '').trim();
    const cleanGoal = String(goal || `Master ${cleanSubject}`).trim();
    const numericDays = Number(durationDays ?? days ?? 14);
    const numericHours = Number(dailyHours ?? 2);

    if (!cleanSubject || cleanSubject.length < 2) {
      return res.status(400).json({ error: 'Please specify a valid subject or technology to learn.' });
    }
    if (!Number.isFinite(numericDays) || numericDays < 3 || numericDays > 90) {
      return res.status(400).json({ error: 'Learning duration must be between 3 and 90 days.' });
    }
    if (!Number.isFinite(numericHours) || numericHours < 0.5 || numericHours > 12) {
      return res.status(400).json({ error: 'Daily study time must be between 0.5 and 12 hours.' });
    }
    const validLevels = new Set(['Beginner', 'Intermediate', 'Advanced']);
    const safeLevel = validLevels.has(level) ? (level as 'Beginner' | 'Intermediate' | 'Advanced') : 'Beginner';

    // Check idempotency cache for retried identical requests
    const cleanReqId = typeof requestId === 'string' ? requestId.trim() : '';
    if (cleanReqId) {
      const cached = roadmapRequestCache.get(cleanReqId);
      if (cached && Date.now() - cached.createdAt < 120_000) {
        return res.json({ roadmap: cached.roadmap, deduplicated: true });
      }
    }

    const ai = getGenAIClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
    }

    const roadmap = await generateStructuredRoadmap({
      subject: cleanSubject.slice(0, 120),
      category: String(category || 'Custom').slice(0, 60),
      level: safeLevel,
      goal: cleanGoal.slice(0, 240),
      dailyHours: numericHours,
      durationDays: Math.round(numericDays),
      learningStyle: String(learningStyle || 'Balanced').slice(0, 60),
      targetCompletionDate: String(targetCompletionDate || '').trim(),
    });

    if (cleanReqId) {
      roadmapRequestCache.set(cleanReqId, { createdAt: Date.now(), roadmap });
      if (roadmapRequestCache.size > 40) {
        const oldestKey = roadmapRequestCache.keys().next().value;
        if (oldestKey) roadmapRequestCache.delete(oldestKey);
      }
    }

    return res.json({ roadmap });
  } catch (error) {
    const parsed = parseGeminiError(error);
    console.error('Study Plan Error:', parsed.code, parsed.message);
    return res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
});

// 5b. AI Study Roadmap Customisation (preserves completed tasks)
app.post('/api/gemini/study-plan/customize', requireVerifiedAuth, async (req, res) => {
  try {
    const { roadmap, instruction } = req.body || {};
    if (!roadmap || !Array.isArray(roadmap.dailyTasks) || !Array.isArray(roadmap.weeks)) {
      return res.status(400).json({ error: 'Valid existing roadmap payload is required.' });
    }
    if (!instruction || typeof instruction !== 'string' || !instruction.trim()) {
      return res.status(400).json({ error: 'Please enter a customization instruction.' });
    }

    const ai = getGenAIClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
    }

    const updatedRoadmap = await customizeStructuredRoadmap({
      roadmap,
      instruction: instruction.trim().slice(0, 600),
    });

    return res.json({ roadmap: updatedRoadmap });
  } catch (error) {
    const parsed = parseGeminiError(error);
    console.error('Study Plan Customize Error:', parsed.code, parsed.message);
    return res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
});

// 6. West Bengal Institution Event Discovery API
app.post('/api/wb-institutions/discover', requireVerifiedAuth, async (req, res) => {
  try {
    const {
      institutionName = 'Jadavpur University',
      district = 'Kolkata',
      category = 'All',
    } = req.body || {};
    const ai = getGenAIClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured on the server.',
      });
    }

    const prompt = `Search and discover newly announced or upcoming technology events, hackathons, robotics competitions, workshops, and college techfests for West Bengal colleges and universities.
Filter constraints:
- Institution Name / Query: ${institutionName}
- District: ${district}
- Category: ${category}

Return a valid JSON array of 3 discovered events matching this exact TypeScript structure:
[
  {
    "id": "discovered-1",
    "title": "Event Name",
    "institutionName": "Full College or University Name",
    "institutionCategory": "Government Engineering Colleges | Private Engineering Colleges | State Universities | Private Universities | Central & National Institutions",
    "city": "City Name",
    "district": "District Name",
    "eventType": "Hackathon | Technology Workshop | Technical Event | College Fest",
    "subCategory": "AI/ML | Cloud | Robotics | Web Dev",
    "startDate": "YYYY-MM-DD",
    "registrationDeadline": "YYYY-MM-DD",
    "mode": "In-Person | Hybrid | Online",
    "fee": "Free Entry | ₹100",
    "eligibilityScope": "Open to All Colleges | Open to All Universities | Restricted to Home Campus",
    "eligibilityText": "Clear eligibility statement for West Bengal students",
    "officialRegLink": "https://official-college-portal.edu.in",
    "officialAnnouncementUrl": "https://official-college-portal.edu.in/notice",
    "sourceVerification": {
      "isVerified": true,
      "lastVerifiedDate": "2026-11-09",
      "sourceName": "Official College Portal"
    },
    "description": "2 sentence description of what students will build/learn.",
    "checklist": ["Requirement 1", "Requirement 2"],
    "prizes": "Prize pool or certificate"
  }
]
Respond ONLY with raw JSON array.`;

    const response = await runWithTimeoutAndRetry((model) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      })
    );

    let data: unknown;
    try {
      data = JSON.parse(response.text || '');
    } catch {
      return invalidAiResponse(res);
    }
    if (!Array.isArray(data)) return invalidAiResponse(res);

    return res.json({ events: data });
  } catch (error) {
    const parsed = parseGeminiError(error);
    console.error('WB Event Discovery Error:', parsed.code, parsed.message);
    return res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
});

// 7. Advanced AI Developer Suite Endpoints

// 7a. Hackathon Readiness Score
app.post('/api/ai/readiness-score', requireVerifiedAuth, async (req, res) => {
  try {
    const { skills, experienceLevel, projectCount, hackathonCount, teamExperience, presentationExperience } = req.body || {};
    const ai = getGenAIClient();
    if (!ai) return res.status(503).json({ error: 'Gemini API key not configured.' });

    const prompt = `Evaluate student hackathon readiness based on:
- Skills: ${skills || 'General Programming'}
- Experience Level: ${experienceLevel || 'Beginner'}
- Projects Built: ${projectCount || '0'}
- Hackathons Attended: ${hackathonCount || '0'}
- Teamwork Experience: ${teamExperience || 'Moderate'}
- Pitching/Presentation: ${presentationExperience || 'Moderate'}

Return strict JSON:
{
  "overallScore": number (0 to 100),
  "preparationPlan": [
    { "step": 1, "title": "string", "description": "string" },
    { "step": 2, "title": "string", "description": "string" },
    { "step": 3, "title": "string", "description": "string" }
  ]
}`;

    const response = await runWithTimeoutAndRetry((model) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      })
    );
    const data = parseModelJson(response.text || '');
    if (!data || !parseAiScore(data.overallScore) || !Array.isArray(data.preparationPlan)) {
      return invalidAiResponse(res);
    }
    return res.json({
      overallScore: data.overallScore,
      preparationPlan: data.preparationPlan,
    });
  } catch (error) {
    const parsed = parseGeminiError(error);
    return res.status(parsed.status).json({ error: parsed.message });
  }
});

// 7b. GitHub Portfolio Analyser
app.post('/api/ai/github-analyser', requireVerifiedAuth, async (req, res) => {
  try {
    const { username: rawUsername } = req.body || {};
    const username = typeof rawUsername === 'string' ? rawUsername.trim() : '';
    if (!/^[A-Za-z0-9-]{1,39}$/.test(username)) {
      return res.status(400).json({ error: 'Enter a valid public GitHub username.' });
    }
    const ai = getGenAIClient();
    if (!ai) return res.status(503).json({ error: 'Gemini API key not configured.' });

    const githubResponse = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=50&sort=updated`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'Hackathon-Buddy-Portfolio-Analyser',
        },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (githubResponse.status === 404) {
      return res.status(404).json({ error: 'That public GitHub username was not found.' });
    }
    if (githubResponse.status === 403 || githubResponse.status === 429) {
      return res.status(429).json({ error: 'GitHub is rate-limiting public profile requests. Please retry later.' });
    }
    if (!githubResponse.ok) {
      return res.status(502).json({ error: 'GitHub could not provide public repository data right now.' });
    }
    const repositories = await githubResponse.json() as Array<Record<string, unknown>>;
    if (!Array.isArray(repositories)) {
      return res.status(502).json({ error: 'GitHub returned an invalid repository response.' });
    }
    const portfolio = repositories.slice(0, 50).map((repo) => ({
      name: String(repo.name || '').slice(0, 100),
      description: typeof repo.description === 'string' ? repo.description.slice(0, 500) : '',
      language: typeof repo.language === 'string' ? repo.language.slice(0, 60) : '',
      stars: Number(repo.stargazers_count) || 0,
      forks: Number(repo.forks_count) || 0,
      updatedAt: typeof repo.updated_at === 'string' ? repo.updated_at : '',
      hasWiki: Boolean(repo.has_wiki),
      hasPages: Boolean(repo.has_pages),
      archived: Boolean(repo.archived),
    }));
    const prompt = `Assess this public GitHub portfolio for hackathon readiness using only the supplied repository data. Do not infer private activity, commit quality, README quality, or deployment status when it is not provided. Mention this limitation in your recommendations.\nUsername: ${username}\nPublic repository data: ${JSON.stringify(portfolio)}\nReturn strict JSON: {"portfolioScore": number from 0 to 100, "strengths": ["..."], "improvements": ["..."]}.`;

    const response = await runWithTimeoutAndRetry((model) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      })
    );
    const data = parseModelJson(response.text || '');
    if (
      !data || !parseAiScore(data.portfolioScore) ||
      !Array.isArray(data.strengths) || !data.strengths.every((item) => typeof item === 'string') ||
      !Array.isArray(data.improvements) || !data.improvements.every((item) => typeof item === 'string')
    ) {
      return invalidAiResponse(res);
    }
    return res.json({
      portfolioScore: data.portfolioScore,
      strengths: data.strengths,
      improvements: data.improvements,
    });
  } catch (error) {
    const parsed = parseGeminiError(error);
    return res.status(parsed.status).json({ error: parsed.message });
  }
});

// 7c. Project Evaluator
app.post('/api/ai/project-evaluator', requireVerifiedAuth, async (req, res) => {
  try {
    const { title, description, techStack } = req.body || {};
    const ai = getGenAIClient();
    if (!ai) return res.status(503).json({ error: 'Gemini API key not configured.' });

    const prompt = `Evaluate hackathon project "${title}" (${description}) built with ${techStack}.
Return strict JSON:
{
  "overallScore": number (0 to 100),
  "judgeQuestions": ["question 1", "question 2", "question 3"]
}`;

    const response = await runWithTimeoutAndRetry((model) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      })
    );
    const data = parseModelJson(response.text || '');
    if (!data || !parseAiScore(data.overallScore) || !Array.isArray(data.judgeQuestions)) {
      return invalidAiResponse(res);
    }
    return res.json({
      overallScore: data.overallScore,
      judgeQuestions: data.judgeQuestions,
    });
  } catch (error) {
    const parsed = parseGeminiError(error);
    return res.status(parsed.status).json({ error: parsed.message });
  }
});

// 7d. Doc Generator
app.post('/api/ai/doc-generator', requireVerifiedAuth, async (req, res) => {
  try {
    const { projectName, summary, techStack, features } = req.body || {};
    const ai = getGenAIClient();
    if (!ai) return res.status(503).json({ error: 'Gemini API key not configured.' });

    const prompt = `Generate a professional Markdown README for project "${projectName}".
Summary: ${summary}
Tech Stack: ${techStack}
Features: ${features}

Return strict JSON:
{
  "markdownContent": "# ${projectName}\\n..."
}`;

    const response = await runWithTimeoutAndRetry((model) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      })
    );
    const data = parseModelJson(response.text || '');
    if (!data || typeof data.markdownContent !== 'string' || !data.markdownContent.trim()) {
      return invalidAiResponse(res);
    }
    return res.json({ markdownContent: data.markdownContent });
  } catch (error) {
    const parsed = parseGeminiError(error);
    return res.status(parsed.status).json({ error: parsed.message });
  }
});

// 7e. Mock Hackathon Arena
app.post('/api/ai/mock-arena', requireVerifiedAuth, async (req, res) => {
  try {
    const { difficulty, problemStatement, studentSolution } = req.body || {};
    const ai = getGenAIClient();
    if (!ai) return res.status(503).json({ error: 'Gemini API key not configured.' });

    const prompt = `Evaluate mock hackathon submission for challenge: "${problemStatement}".
Solution: "${studentSolution}"
Difficulty: ${difficulty || 'Beginner'}

Return strict JSON:
{
  "score": number (0 to 100),
  "feedback": "Detailed mentor feedback string"
}`;

    const response = await runWithTimeoutAndRetry((model) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      })
    );
    const data = parseModelJson(response.text || '');
    if (!data || !parseAiScore(data.score) || typeof data.feedback !== 'string' || !data.feedback.trim()) {
      return invalidAiResponse(res);
    }
    return res.json({ score: data.score, feedback: data.feedback });
  } catch (error) {
    const parsed = parseGeminiError(error);
    return res.status(parsed.status).json({ error: parsed.message });
  }
});

// 7f. Opportunity Matcher
app.post('/api/ai/opportunity-matcher', requireVerifiedAuth, async (req, res) => {
  try {
    const { skills, interests } = req.body || {};
    const ai = getGenAIClient();
    if (!ai) return res.status(503).json({ error: 'Gemini API key not configured.' });

    const prompt = `Recommend 3 hackathons or tech opportunities for a student with skills: ${Array.isArray(skills) ? skills.join(', ') : skills} and interests: ${Array.isArray(interests) ? interests.join(', ') : interests}.
Return strict JSON array of objects:
[
  {
    "title": "string",
    "type": "Hackathon | Internship | Workshop",
    "matchScore": number,
    "description": "string",
    "whyItMatches": "string",
    "link": "https://example.com"
  }
]`;

    const response = await runWithTimeoutAndRetry((model) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      })
    );
    let data: unknown;
    try {
      data = JSON.parse(response.text || '');
    } catch {
      return invalidAiResponse(res);
    }
    if (!Array.isArray(data)) return invalidAiResponse(res);
    return res.json({ recommendations: data });
  } catch (error) {
    const parsed = parseGeminiError(error);
    return res.status(parsed.status).json({ error: parsed.message });
  }
});

// 7g. Project Troubleshooter
app.post('/api/ai/troubleshooter', requireVerifiedAuth, async (req, res) => {
  try {
    const { codeSnippet, errorMessage, description } = req.body || {};
    const ai = getGenAIClient();
    if (!ai) return res.status(503).json({ error: 'Gemini API key not configured.' });

    const prompt = `Troubleshoot code snippet:
\`\`\`
${codeSnippet}
\`\`\`
Error / Symptom: ${errorMessage}
Description: ${description}

Return strict JSON:
{
  "errorCause": "string",
  "explanation": "string",
  "correctedCode": "string"
}`;

    const response = await runWithTimeoutAndRetry((model) =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      })
    );
    const data = parseModelJson(response.text || '');
    if (
      !data || typeof data.errorCause !== 'string' || !data.errorCause.trim() ||
      typeof data.explanation !== 'string' || !data.explanation.trim() ||
      typeof data.correctedCode !== 'string' || !data.correctedCode.trim()
    ) {
      return invalidAiResponse(res);
    }
    return res.json({
      errorCause: data.errorCause,
      explanation: data.explanation,
      correctedCode: data.correctedCode,
    });
  } catch (error) {
    const parsed = parseGeminiError(error);
    return res.status(parsed.status).json({ error: parsed.message });
  }
});

// Return consistent JSON for unmatched API paths and malformed request bodies.
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.', code: 'NOT_FOUND' });
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = typeof error === 'object' && error !== null && 'status' in error
    ? Number((error as { status?: unknown }).status)
    : 500;
  const isClientError = status === 400 || status === 413;
  res.status(isClientError ? status : 500).json({
    error: isClientError ? 'Invalid or oversized request body.' : 'An unexpected server error occurred.',
    code: isClientError ? 'INVALID_REQUEST' : 'INTERNAL_ERROR',
  });
});

// Setup Vite middleware in dev mode
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        const template = await vite.transformIndexHtml(
          url,
          `<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Hackathon Buddy — Learn. Build. Compete. Grow.</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  </head>
  <body class="bg-slate-950 text-slate-100 font-sans antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`
        );
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    app.use(express.static('dist'));
  }

  if (!process.env.VERCEL) {
    app.listen(PORT, () => {
      console.log(`Hackathon Buddy Server running on port ${PORT}`);
    });
  }
}

if (!process.env.VERCEL) {
  void startServer().catch((error) => {
    console.error('Failed to start Hackathon Buddy server:', error);
    process.exitCode = 1;
  });
}

export default app;
