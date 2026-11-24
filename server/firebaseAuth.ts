import fs from 'node:fs';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import { decodeProtectedHeader, importX509, jwtVerify } from 'jose';

interface FirebaseAppletConfig {
  projectId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId: string;
}

const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
const firebaseConfig: FirebaseAppletConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
export const FIREBASE_API_KEY = firebaseConfig.apiKey;
export const FIREBASE_CONSOLE_AUTH_URL = `https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/providers`;

const BOOTSTRAPPED_ADMIN_EMAILS = new Set(['ayusisharma04092008@gmail.com']);

// Server-side admin registry & pending registration profiles (never client-editable roles)
const DATA_DIR = path.resolve(process.cwd(), 'data');
const ADMINS_FILE = path.join(DATA_DIR, 'admins.json');
const PENDING_PROFILES_FILE = path.join(DATA_DIR, 'pendingProfiles.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath: string, data: unknown) {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export function isServerAdmin(uid: string, email?: string, emailVerified?: boolean): boolean {
  if (!emailVerified) return false;
  if (email && BOOTSTRAPPED_ADMIN_EMAILS.has(email.toLowerCase())) return true;
  const adminUids = readJsonFile<string[]>(ADMINS_FILE, []);
  return Array.isArray(adminUids) && adminUids.includes(uid);
}

export interface PendingStudentProfile {
  uid: string;
  fullName: string;
  college: string;
  course: string;
  academicYear: string;
  skills: string[];
  interests: string[];
  avatarUrl?: string;
  updatedAt: number;
}

export function savePendingProfile(profile: PendingStudentProfile) {
  const store = readJsonFile<Record<string, PendingStudentProfile>>(PENDING_PROFILES_FILE, {});
  store[profile.uid] = profile;
  writeJsonFile(PENDING_PROFILES_FILE, store);
}

export function getPendingProfile(uid: string): PendingStudentProfile | null {
  const store = readJsonFile<Record<string, PendingStudentProfile>>(PENDING_PROFILES_FILE, {});
  return store[uid] || null;
}

export function deletePendingProfile(uid: string) {
  const store = readJsonFile<Record<string, PendingStudentProfile>>(PENDING_PROFILES_FILE, {});
  if (store[uid]) {
    delete store[uid];
    writeJsonFile(PENDING_PROFILES_FILE, store);
  }
}

// Google x509 certificate cache for Firebase ID token verification
let certCache: { certs: Record<string, string>; expiresAt: number } | null = null;

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  if (certCache && Date.now() < certCache.expiresAt) {
    return certCache.certs;
  }

  const resp = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!resp.ok) {
    throw new Error(`Failed to fetch Firebase public certificates (${resp.status}).`);
  }

  const certs = (await resp.json()) as Record<string, string>;
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const ttlMs = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) * 1000 : 3600_000;

  certCache = {
    certs,
    expiresAt: Date.now() + ttlMs,
  };
  return certs;
}

export interface VerifiedAuthUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  role: 'STUDENT' | 'ADMIN';
  signInProvider: string;
  name?: string;
}

export async function verifyFirebaseIdToken(token: string): Promise<VerifiedAuthUser> {
  if (!token || typeof token !== 'string' || token.split('.').length !== 3) {
    throw new Error('INVALID_TOKEN');
  }

  const header = decodeProtectedHeader(token);
  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('INVALID_TOKEN_HEADER');
  }

  const certs = await getFirebasePublicCerts();
  let pem = certs[header.kid];
  if (!pem) {
    // Force refresh once in case keys rotated
    certCache = null;
    const freshCerts = await getFirebasePublicCerts();
    pem = freshCerts[header.kid];
  }
  if (!pem) {
    throw new Error('UNKNOWN_KEY_ID');
  }

  const publicKey = await importX509(pem, 'RS256');
  const expectedIssuer = `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`;
  const { payload } = await jwtVerify(token, publicKey, {
    issuer: expectedIssuer,
    audience: FIREBASE_PROJECT_ID,
  });

  const uid = typeof payload.sub === 'string' && payload.sub.length > 0 && payload.sub.length <= 128
    ? payload.sub
    : '';
  if (!uid) {
    throw new Error('MISSING_SUBJECT');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.auth_time === 'number' && payload.auth_time > nowSec + 300) {
    throw new Error('INVALID_AUTH_TIME');
  }

  const email = typeof payload.email === 'string' ? payload.email : '';
  const emailVerified = Boolean(payload.email_verified);
  const firebaseClaim = (payload.firebase as Record<string, unknown> | undefined) || {};
  const signInProvider =
    typeof firebaseClaim.sign_in_provider === 'string' ? firebaseClaim.sign_in_provider : 'unknown';

  const role: 'STUDENT' | 'ADMIN' = isServerAdmin(uid, email, emailVerified) ? 'ADMIN' : 'STUDENT';

  return {
    uid,
    email,
    emailVerified,
    role,
    signInProvider,
    name: typeof payload.name === 'string' ? payload.name : undefined,
  };
}

export interface AuthenticatedRequest extends Request {
  authUser?: VerifiedAuthUser;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({
        error: 'Authentication required. Please log in to continue.',
        code: 'UNAUTHENTICATED',
      });
    }
    const authUser = await verifyFirebaseIdToken(token);
    req.authUser = authUser;
    return next();
  } catch (err: any) {
    const isExpired = String(err?.code || err?.message || '').includes('JWTExpired');
    return res.status(401).json({
      error: isExpired
        ? 'Your session has expired. Please log in again.'
        : 'Invalid or expired authentication session. Please log in again.',
      code: isExpired ? 'SESSION_EXPIRED' : 'INVALID_SESSION',
    });
  }
}

export async function requireVerifiedAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  await requireAuth(req, res, () => {
    if (!req.authUser?.emailVerified) {
      return res.status(403).json({
        error: 'Email verification is required before accessing this feature.',
        code: 'EMAIL_NOT_VERIFIED',
      });
    }
    return next();
  });
}

export async function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  await requireVerifiedAuth(req, res, () => {
    if (req.authUser?.role !== 'ADMIN') {
      return res.status(403).json({
        error: 'Administrator access is required for this operation.',
        code: 'FORBIDDEN_ADMIN_ONLY',
      });
    }
    return next();
  });
}

// Sliding-window rate limiter for login and password reset protection
interface AttemptBucket {
  timestamps: number[];
  blockedUntil?: number;
}

const loginBuckets = new Map<string, AttemptBucket>();
const resetBuckets = new Map<string, AttemptBucket>();

const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_MAX_FAILURES = 8;
const LOGIN_LOCKOUT_MS = 5 * 60 * 1000;

const RESET_WINDOW_MS = 15 * 60 * 1000;
const RESET_MAX_REQUESTS = 5;

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function normalizeEmailKey(email: string): string {
  return String(email || '').trim().toLowerCase().slice(0, 254);
}

export function checkLoginRateLimit(req: Request, email: string): { allowed: boolean; retryAfterSeconds: number; remaining: number } {
  const key = `${getClientIp(req)}::${normalizeEmailKey(email)}`;
  const now = Date.now();
  const bucket = loginBuckets.get(key) || { timestamps: [] };

  if (bucket.blockedUntil && bucket.blockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((bucket.blockedUntil - now) / 1000),
      remaining: 0,
    };
  }

  bucket.timestamps = bucket.timestamps.filter((t) => now - t < LOGIN_WINDOW_MS);
  bucket.blockedUntil = undefined;
  loginBuckets.set(key, bucket);

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: Math.max(0, LOGIN_MAX_FAILURES - bucket.timestamps.length),
  };
}

export function recordLoginAttemptResult(req: Request, email: string, success: boolean) {
  const key = `${getClientIp(req)}::${normalizeEmailKey(email)}`;
  if (success) {
    loginBuckets.delete(key);
    return { allowed: true, retryAfterSeconds: 0, remaining: LOGIN_MAX_FAILURES };
  }
  const now = Date.now();
  const bucket = loginBuckets.get(key) || { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < LOGIN_WINDOW_MS);
  bucket.timestamps.push(now);
  if (bucket.timestamps.length >= LOGIN_MAX_FAILURES) {
    bucket.blockedUntil = now + LOGIN_LOCKOUT_MS;
  }
  loginBuckets.set(key, bucket);
  return {
    allowed: !bucket.blockedUntil,
    retryAfterSeconds: bucket.blockedUntil ? Math.ceil((bucket.blockedUntil - now) / 1000) : 0,
    remaining: Math.max(0, LOGIN_MAX_FAILURES - bucket.timestamps.length),
  };
}

export function checkResetRateLimit(req: Request, email: string): { allowed: boolean; retryAfterSeconds: number } {
  const key = `${getClientIp(req)}::${normalizeEmailKey(email)}`;
  const now = Date.now();
  const bucket = resetBuckets.get(key) || { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < RESET_WINDOW_MS);
  if (bucket.timestamps.length >= RESET_MAX_REQUESTS) {
    const oldest = bucket.timestamps[0];
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((RESET_WINDOW_MS - (now - oldest)) / 1000)),
    };
  }
  bucket.timestamps.push(now);
  resetBuckets.set(key, bucket);
  return { allowed: true, retryAfterSeconds: 0 };
}

// Live Firebase Identity Toolkit provider readiness check (cached 45s)
let providerProbeCache: {
  checkedAt: number;
  googleEnabled: boolean;
  emailPasswordEnabled: boolean;
  reason?: string;
} | null = null;

export async function getFirebaseProviderStatus(force = false) {
  if (!force && providerProbeCache && Date.now() - providerProbeCache.checkedAt < 45_000) {
    return {
      ...providerProbeCache,
      projectId: FIREBASE_PROJECT_ID,
      consoleUrl: FIREBASE_CONSOLE_AUTH_URL,
    };
  }

  let emailPasswordEnabled = true;
  let reason: string | undefined;

  try {
    const probeResp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(FIREBASE_API_KEY)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'provider-check@invalid.local',
          password: 'ProbePassword123!',
          returnSecureToken: false,
        }),
      }
    );
    const probeJson = (await probeResp.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    const msg = probeJson?.error?.message || '';
    if (msg.includes('PASSWORD_LOGIN_DISABLED') || msg.includes('OPERATION_NOT_ALLOWED')) {
      emailPasswordEnabled = false;
      reason = 'Email/Password sign-in provider is currently disabled in Firebase Authentication Console.';
    }
  } catch {
    // Do not mark disabled on transient probe network failures
  }

  providerProbeCache = {
    checkedAt: Date.now(),
    googleEnabled: Boolean(firebaseConfig.apiKey && firebaseConfig.authDomain),
    emailPasswordEnabled,
    reason,
  };

  return {
    ...providerProbeCache,
    projectId: FIREBASE_PROJECT_ID,
    consoleUrl: FIREBASE_CONSOLE_AUTH_URL,
  };
}
