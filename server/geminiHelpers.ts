import { GoogleGenAI } from '@google/genai';

export const GEMINI_PRIMARY_MODEL = 'gemini-4-hydrogen';
export const GEMINI_FALLBACK_MODEL = 'gemini-3.1-flash-lite';

export interface GeminiErrorInfo {
  status: number;
  code: string;
  message: string;
}

export function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function parseGeminiError(error: unknown): GeminiErrorInfo {
  const rawMessage = error instanceof Error ? error.message : String(error ?? 'Unknown error');

  // Extract nested Google API JSON error payload if present
  let parsedCode: number | undefined;
  let parsedStatus = '';
  let parsedMsg = rawMessage;

  const jsonMatch = rawMessage.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const obj = JSON.parse(jsonMatch[0]);
      const inner = obj?.error || obj;
      if (typeof inner?.code === 'number') parsedCode = inner.code;
      if (typeof inner?.status === 'string') parsedStatus = inner.status;
      if (typeof inner?.message === 'string') parsedMsg = inner.message;
    } catch {
      // Fallback to raw message matching
    }
  }

  const upper = `${rawMessage} ${parsedStatus}`.toUpperCase();

  if (parsedCode === 400 || upper.includes('API_KEY_INVALID') || upper.includes('INVALID_ARGUMENT')) {
    return {
      status: 400,
      code: 'API_KEY_INVALID',
      message: parsedMsg.includes('API key')
        ? 'Gemini API key appears invalid. Please verify it in Settings > Secrets.'
        : `Invalid request to Gemini API: ${parsedMsg}`,
    };
  }

  if (parsedCode === 403 || upper.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      code: 'PERMISSION_DENIED',
      message: 'Permission denied by Gemini API. Please check your API key permissions in Settings > Secrets.',
    };
  }

  if (parsedCode === 404 || upper.includes('NOT_FOUND')) {
    return {
      status: 404,
      code: 'NOT_FOUND',
      message: 'Requested Gemini model is currently unsupported or not found.',
    };
  }

  if (parsedCode === 429 || upper.includes('RESOURCE_EXHAUSTED') || upper.includes('QUOTA')) {
    return {
      status: 429,
      code: 'RESOURCE_EXHAUSTED',
      message: 'Gemini API rate limit reached. Please wait a few seconds and try again.',
    };
  }

  if (upper.includes('TIMEOUT') || upper.includes('ABORT')) {
    return {
      status: 504,
      code: 'TIMEOUT',
      message: 'AI analysis timed out. Try shortening the code snippet or retrying.',
    };
  }

  if (parsedCode === 503 || upper.includes('UNAVAILABLE') || upper.includes('HIGH DEMAND')) {
    return {
      status: 503,
      code: 'UNAVAILABLE',
      message: 'Gemini service is temporarily busy. Please retry in a moment.',
    };
  }

  return {
    status: 500,
    code: 'INTERNAL_ERROR',
    message: parsedMsg || 'Failed to communicate with Gemini API.',
  };
}

function isRetryable(info: GeminiErrorInfo): boolean {
  return info.status === 429 || info.status === 503 || info.status === 500;
}

export async function runWithTimeoutAndRetry<T>(
  task: (model: string) => Promise<T>,
  options: { timeoutMs?: number; maxRetries?: number; allowFallbackModel?: boolean } = {}
): Promise<T> {
  const timeoutMs = options.timeoutMs ?? 35000;
  const maxRetries = options.maxRetries ?? 2;
  const allowFallbackModel = options.allowFallbackModel ?? true;

  const modelsToTry = allowFallbackModel
    ? [GEMINI_PRIMARY_MODEL, GEMINI_PRIMARY_MODEL, GEMINI_FALLBACK_MODEL]
    : Array.from({ length: maxRetries + 1 }, () => GEMINI_PRIMARY_MODEL);

  let lastError: unknown;

  for (let attempt = 0; attempt < modelsToTry.length; attempt++) {
    const model = modelsToTry[attempt];
    try {
      const result = await Promise.race<T>([
        task(model),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('TIMEOUT: Request exceeded time limit.')), timeoutMs)
        ),
      ]);
      return result;
    } catch (err) {
      lastError = err;
      const parsed = parseGeminiError(err);
      if (!isRetryable(parsed) || attempt === modelsToTry.length - 1) {
        throw err;
      }
      const backoffMs = 500 * Math.pow(2, attempt);
      await new Promise((r) => setTimeout(r, backoffMs));
    }
  }

  throw lastError;
}

export function extractLineNumber(stderr: string): number | null {
  if (!stderr) return null;
  const patterns = [
    /line\s+(\d+)/i,
    /:(\d+):(\d+)/,
    /\.py",\s*line\s*(\d+)/i,
    /at\s+.*?:(\d+):\d+/,
  ];
  for (const re of patterns) {
    const m = stderr.match(re);
    if (m && m[1]) {
      const n = Number(m[1]);
      if (Number.isFinite(n) && n > 0) return n;
    }
  }
  return null;
}
