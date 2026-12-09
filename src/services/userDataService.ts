import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { ACADEMIC_YEARS, AcademicYear, sanitizeText } from '../utils/validation';

export type UserRole = 'STUDENT' | 'ADMIN';

export interface StudentProfile {
  uid: string;
  fullName: string;
  college: string;
  course: string;
  academicYear: AcademicYear;
  avatarUrl: string;
  skills: string[];
  interests: string[];
  role: UserRole;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PrivateAccountSettings {
  uid: string;
  email: string;
  providerIds: string[];
  emailVerified: boolean;
  theme: 'dark' | 'light';
  rememberMe: boolean;
}

export interface WorkspaceState {
  ownerId: string;
  completedLessons: string[];
  watchedVideos: string[];
  bookmarkedTools: string[];
  savedEventIds: string[];
  customCalendarEvents: Record<string, unknown>[];
  followedInstitutionId: string;
  activeConversationId: string;
  activeSandboxProjectId: string;
}

export interface ProjectIdeaRecord {
  id: string;
  title: string;
  description: string;
  techStack: string;
  createdAtMs: number;
}

export interface BugHistoryRecord {
  id: string;
  language: string;
  summary: string;
  payload: Record<string, unknown>;
  createdAtMs: number;
}

export interface PlatformContentRecord {
  id: string;
  kind: 'announcement' | 'event' | 'resource';
  title: string;
  body: string;
  link?: string;
  createdBy: string;
}

export function toSafeFirestoreId(raw: string): string {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  return cleaned || `id-${Date.now()}`;
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  if (val === null || typeof val !== 'object') return false;
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
}

function stripUndefined<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj
      .filter((item) => item !== undefined)
      .map((item) => stripUndefined(item)) as unknown as T;
  }
  // Preserve Firestore FieldValue (e.g. serverTimestamp()), Timestamp, Date, and other class instances
  if (obj instanceof Timestamp || !isPlainObject(obj)) {
    return obj;
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      out[k] = stripUndefined(v);
    }
  }
  return out as T;
}

// --- Local Workspace Storage (used when operating without user authentication) ---
const LOCAL_STORE_PREFIX = 'hb_ws_v1_';
const memoryFallbackStore = new Map<string, string>();

function shouldUseLocalStore(): boolean {
  return !auth.currentUser || !auth.currentUser.emailVerified;
}

function readLocalJson<T>(key: string, fallback: T): T {
  const fullKey = `${LOCAL_STORE_PREFIX}${key}`;
  try {
    const raw =
      typeof window !== 'undefined' && window.localStorage
        ? window.localStorage.getItem(fullKey)
        : memoryFallbackStore.get(fullKey) ?? null;
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    const mem = memoryFallbackStore.get(fullKey);
    if (!mem) return fallback;
    try {
      return JSON.parse(mem) as T;
    } catch {
      return fallback;
    }
  }
}

function writeLocalJson<T>(key: string, value: T): void {
  const fullKey = `${LOCAL_STORE_PREFIX}${key}`;
  const serialized = JSON.stringify(stripUndefined(value));
  memoryFallbackStore.set(fullKey, serialized);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(fullKey, serialized);
    }
  } catch {
    // Keep memory fallback if localStorage quota is exceeded
  }
}

export function buildDefaultStudentProfile(uid: string): StudentProfile {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  return {
    uid: safeUid,
    fullName: 'Student Developer',
    college: 'Engineering College / University',
    course: 'Computer Science & Engineering',
    academicYear: '1st Year',
    avatarUrl: '',
    skills: ['React', 'Python', 'JavaScript'],
    interests: ['AI Agents', 'Web Development'],
    role: 'STUDENT',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export function loadOrInitLocalProfileSync(uid = 'builder-workspace'): StudentProfile {
  const safeUid = toSafeFirestoreId(uid);
  const existing = readLocalJson<StudentProfile | null>(`u_${safeUid}_profile`, null);
  if (existing && typeof existing === 'object') {
    return {
      ...buildDefaultStudentProfile(safeUid),
      ...existing,
      uid: safeUid,
      avatarUrl: existing.avatarUrl || '',
      skills: Array.isArray(existing.skills) ? existing.skills : [],
      interests: Array.isArray(existing.interests) ? existing.interests : [],
      role: 'STUDENT',
    };
  }
  const initial = buildDefaultStudentProfile(safeUid);
  writeLocalJson(`u_${safeUid}_profile`, initial);
  return initial;
}

export async function loadUserProfile(uid: string): Promise<StudentProfile | null> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  if (shouldUseLocalStore()) {
    return loadOrInitLocalProfileSync(safeUid);
  }
  const path = `users/${safeUid}`;
  try {
    const snap = await getDoc(doc(db, 'users', safeUid));
    if (!snap.exists()) return null;
    const data = snap.data() as StudentProfile;
    return {
      ...data,
      avatarUrl: data.avatarUrl || '',
      skills: Array.isArray(data.skills) ? data.skills : [],
      interests: Array.isArray(data.interests) ? data.interests : [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function loadPrivateAccount(uid: string): Promise<PrivateAccountSettings | null> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  if (shouldUseLocalStore()) {
    const savedTheme =
      typeof window !== 'undefined' && window.localStorage?.getItem('hb_theme') === 'light'
        ? 'light'
        : 'dark';
    return readLocalJson<PrivateAccountSettings>(`u_${safeUid}_private`, {
      uid: safeUid,
      email: '',
      providerIds: [],
      emailVerified: true,
      theme: savedTheme,
      rememberMe: true,
    });
  }
  const path = `users/${safeUid}/private/account`;
  try {
    const snap = await getDoc(doc(db, 'users', safeUid, 'private', 'account'));
    return snap.exists() ? (snap.data() as PrivateAccountSettings) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function checkIsFirestoreAdmin(uid: string): Promise<boolean> {
  if (shouldUseLocalStore()) return false;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function createOrSyncVerifiedUserProfile(params: {
  uid: string;
  email: string;
  emailVerified: boolean;
  providerIds: string[];
  fullName: string;
  college: string;
  course: string;
  academicYear: AcademicYear;
  avatarUrl?: string;
  skills?: string[];
  interests?: string[];
  theme: 'dark' | 'light';
  rememberMe: boolean;
  isBootstrappedAdmin: boolean;
}): Promise<StudentProfile> {
  const safeUid = toSafeFirestoreId(params.uid);
  const safeYear = ACADEMIC_YEARS.includes(params.academicYear) ? params.academicYear : '1st Year';
  const safeName = sanitizeText(params.fullName || 'Student Developer', 100);
  const safeCollege = sanitizeText(params.college || 'University / Engineering Institute', 160);
  const safeCourse = sanitizeText(params.course || 'Computer Science & Engineering', 120);
  const safeSkills = (params.skills || []).map((s) => sanitizeText(s, 80)).filter(Boolean).slice(0, 25);
  const safeInterests = (params.interests || []).map((s) => sanitizeText(s, 80)).filter(Boolean).slice(0, 25);

  if (shouldUseLocalStore()) {
    const existing = readLocalJson<StudentProfile | null>(`u_${safeUid}_profile`, null);
    if (!existing) {
      const created: StudentProfile = {
        uid: safeUid,
        fullName: safeName.length >= 2 ? safeName : 'Student Developer',
        college: safeCollege.length >= 2 ? safeCollege : 'Engineering Institute',
        course: safeCourse.length >= 2 ? safeCourse : 'Computer Science',
        academicYear: safeYear,
        avatarUrl: (params.avatarUrl || '').slice(0, 200000),
        skills: safeSkills,
        interests: safeInterests,
        role: 'STUDENT',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      writeLocalJson(`u_${safeUid}_profile`, created);
      writeLocalJson(`u_${safeUid}_private`, {
        uid: safeUid,
        email: '',
        providerIds: [],
        emailVerified: true,
        theme: params.theme,
        rememberMe: true,
      });
      return created;
    }
    return existing;
  }

  const existingProfile = await loadUserProfile(safeUid);
  const existingPrivate = await loadPrivateAccount(safeUid);

  if (!existingProfile) {
    const profilePayload = stripUndefined({
      uid: safeUid,
      fullName: safeName.length >= 2 ? safeName : 'Student Developer',
      college: safeCollege.length >= 2 ? safeCollege : 'Engineering Institute',
      course: safeCourse.length >= 2 ? safeCourse : 'Computer Science',
      academicYear: safeYear,
      avatarUrl: (params.avatarUrl || '').slice(0, 200000),
      skills: safeSkills,
      interests: safeInterests,
      role: (params.isBootstrappedAdmin ? 'ADMIN' : 'STUDENT') as UserRole,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const userPath = `users/${safeUid}`;
    try {
      await setDoc(doc(db, 'users', safeUid), profilePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }
  }

  const privatePath = `users/${safeUid}/private/account`;
  if (!existingPrivate) {
    try {
      await setDoc(doc(db, 'users', safeUid, 'private', 'account'), {
        uid: safeUid,
        email: params.email.slice(0, 254),
        providerIds: params.providerIds.slice(0, 10),
        emailVerified: params.emailVerified,
        theme: params.theme,
        rememberMe: params.rememberMe,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, privatePath);
    }
  } else {
    try {
      await updateDoc(doc(db, 'users', safeUid, 'private', 'account'), {
        providerIds: params.providerIds.slice(0, 10),
        emailVerified: params.emailVerified,
        rememberMe: params.rememberMe,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, privatePath);
    }
  }

  return (await loadUserProfile(safeUid)) as StudentProfile;
}

export async function updateStudentProfileDoc(
  uid: string,
  updates: {
    fullName: string;
    college: string;
    course: string;
    academicYear: AcademicYear;
    avatarUrl: string;
    skills: string[];
    interests: string[];
  }
): Promise<StudentProfile> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  const cleaned = {
    fullName: sanitizeText(updates.fullName, 100) || 'Student Developer',
    college: sanitizeText(updates.college, 160) || 'Engineering Institute',
    course: sanitizeText(updates.course, 120) || 'Computer Science & Engineering',
    academicYear: ACADEMIC_YEARS.includes(updates.academicYear) ? updates.academicYear : '1st Year',
    avatarUrl: (updates.avatarUrl || '').slice(0, 200000),
    skills: updates.skills.map((s) => sanitizeText(s, 80)).filter(Boolean).slice(0, 25),
    interests: updates.interests.map((s) => sanitizeText(s, 80)).filter(Boolean).slice(0, 25),
  };

  if (shouldUseLocalStore()) {
    const current = loadOrInitLocalProfileSync(safeUid);
    const next: StudentProfile = {
      ...current,
      ...cleaned,
      uid: safeUid,
      role: 'STUDENT',
      updatedAt: Date.now(),
    };
    writeLocalJson(`u_${safeUid}_profile`, next);
    return next;
  }

  const path = `users/${safeUid}`;
  const payload = stripUndefined({
    ...cleaned,
    updatedAt: serverTimestamp(),
  });
  try {
    await updateDoc(doc(db, 'users', safeUid), payload);
    const updated = await loadUserProfile(safeUid);
    if (!updated) throw new Error('Profile could not be reloaded.');
    return updated;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updatePrivateThemePreference(uid: string, theme: 'dark' | 'light'): Promise<void> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  if (shouldUseLocalStore()) {
    const current = await loadPrivateAccount(safeUid);
    writeLocalJson(`u_${safeUid}_private`, {
      ...(current || {
        uid: safeUid,
        email: '',
        providerIds: [],
        emailVerified: true,
        rememberMe: true,
      }),
      theme,
    });
    return;
  }

  const path = `users/${safeUid}/private/account`;
  try {
    await updateDoc(doc(db, 'users', safeUid, 'private', 'account'), {
      theme,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Workspace State (Learning Progress, Bookmarks, Saved Events, Followed College) ---
export async function loadWorkspaceState(uid: string): Promise<WorkspaceState> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  const defaults: WorkspaceState = {
    ownerId: safeUid,
    completedLessons: [],
    watchedVideos: [],
    bookmarkedTools: [],
    savedEventIds: [],
    customCalendarEvents: [],
    followedInstitutionId: 'inst-ju',
    activeConversationId: '',
    activeSandboxProjectId: '',
  };

  if (shouldUseLocalStore()) {
    const data = readLocalJson<Partial<WorkspaceState>>(`u_${safeUid}_workspace`, {});
    return {
      ...defaults,
      ...data,
      ownerId: safeUid,
      completedLessons: Array.isArray(data.completedLessons) ? data.completedLessons : [],
      watchedVideos: Array.isArray(data.watchedVideos) ? data.watchedVideos : [],
      bookmarkedTools: Array.isArray(data.bookmarkedTools) ? data.bookmarkedTools : [],
      savedEventIds: Array.isArray(data.savedEventIds) ? data.savedEventIds : [],
      customCalendarEvents: Array.isArray(data.customCalendarEvents) ? data.customCalendarEvents : [],
    };
  }

  const path = `users/${safeUid}/workspace/state`;
  try {
    const snap = await getDoc(doc(db, 'users', safeUid, 'workspace', 'state'));
    if (!snap.exists()) return defaults;
    const data = snap.data() as Partial<WorkspaceState>;
    return {
      ...defaults,
      ...data,
      completedLessons: Array.isArray(data.completedLessons) ? data.completedLessons : [],
      watchedVideos: Array.isArray(data.watchedVideos) ? data.watchedVideos : [],
      bookmarkedTools: Array.isArray(data.bookmarkedTools) ? data.bookmarkedTools : [],
      savedEventIds: Array.isArray(data.savedEventIds) ? data.savedEventIds : [],
      customCalendarEvents: Array.isArray(data.customCalendarEvents) ? data.customCalendarEvents : [],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveWorkspaceStatePatch(
  uid: string,
  patch: Partial<Omit<WorkspaceState, 'ownerId'>>
): Promise<void> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  if (shouldUseLocalStore()) {
    const current = await loadWorkspaceState(safeUid);
    const next: WorkspaceState = {
      ...current,
      ...stripUndefined(patch),
      ownerId: safeUid,
    };
    writeLocalJson(`u_${safeUid}_workspace`, next);
    return;
  }

  const path = `users/${safeUid}/workspace/state`;
  try {
    const ref = doc(db, 'users', safeUid, 'workspace', 'state');
    const existing = await getDoc(ref);
    const cleaned = stripUndefined({
      ...patch,
      updatedAt: serverTimestamp(),
    });
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: safeUid,
        completedLessons: [],
        watchedVideos: [],
        bookmarkedTools: [],
        savedEventIds: [],
        customCalendarEvents: [],
        followedInstitutionId: 'inst-ju',
        activeConversationId: '',
        activeSandboxProjectId: '',
        ...cleaned,
      });
    } else {
      await updateDoc(ref, cleaned);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- AI Buddy Conversations ---
export async function loadUserConversations<T extends { id: string }>(uid: string): Promise<T[]> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  if (shouldUseLocalStore()) {
    const list = readLocalJson<Array<T & { clientUpdatedAt?: number }>>(
      `u_${safeUid}_conversations`,
      []
    );
    const sorted = [...list].sort((a, b) => (b.clientUpdatedAt || 0) - (a.clientUpdatedAt || 0));
    return sorted as T[];
  }

  const path = `users/${safeUid}/conversations`;
  try {
    const q = query(collection(db, 'users', safeUid, 'conversations'), where('ownerId', '==', safeUid));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown> & {
        clientUpdatedAt?: unknown;
        updatedAt?: { toMillis?: () => number } | number;
      };
      const updatedAtMs =
        typeof data.clientUpdatedAt === 'number' && Number.isFinite(data.clientUpdatedAt)
          ? data.clientUpdatedAt
          : typeof data.updatedAt === 'object' &&
              data.updatedAt !== null &&
              typeof data.updatedAt.toMillis === 'function'
            ? data.updatedAt.toMillis()
            : typeof data.updatedAt === 'number' && Number.isFinite(data.updatedAt)
              ? data.updatedAt
              : Date.now();
      return {
        ...data,
        updatedAt: updatedAtMs,
        clientUpdatedAt: updatedAtMs,
      } as unknown as T & { clientUpdatedAt?: number };
    });
    list.sort((a, b) => (b.clientUpdatedAt || 0) - (a.clientUpdatedAt || 0));
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserConversation(
  uid: string,
  conv: { id: string; title: string; mode: string; messages: unknown[]; updatedAt: unknown }
): Promise<void> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  const safeId = toSafeFirestoreId(conv.id);
  const rawUpdatedAt = conv.updatedAt as { toMillis?: () => number } | number | null | undefined;
  const numericUpdatedAt =
    typeof rawUpdatedAt === 'number' && Number.isFinite(rawUpdatedAt)
      ? rawUpdatedAt
      : typeof rawUpdatedAt === 'object' &&
          rawUpdatedAt !== null &&
          typeof rawUpdatedAt.toMillis === 'function'
        ? rawUpdatedAt.toMillis()
        : Date.now();

  const normalized = stripUndefined({
    id: safeId,
    ownerId: safeUid,
    title: sanitizeText(conv.title || 'New Chat', 200) || 'New Chat',
    mode: ['mentor', 'code', 'project', 'learn'].includes(conv.mode) ? conv.mode : 'mentor',
    messages: Array.isArray(conv.messages) ? conv.messages.slice(-200) : [],
    clientUpdatedAt: numericUpdatedAt,
    updatedAt: numericUpdatedAt,
  });

  if (shouldUseLocalStore()) {
    const existingList = readLocalJson<Array<Record<string, unknown>>>(`u_${safeUid}_conversations`, []);
    const idx = existingList.findIndex((c) => c.id === safeId);
    const updatedList =
      idx >= 0
        ? existingList.map((c, i) => (i === idx ? { ...c, ...normalized } : c))
        : [normalized, ...existingList];
    writeLocalJson(`u_${safeUid}_conversations`, updatedList);
    return;
  }

  const path = `users/${safeUid}/conversations/${safeId}`;
  try {
    const ref = doc(db, 'users', safeUid, 'conversations', safeId);
    const existing = await getDoc(ref);
    const base = {
      ...normalized,
      updatedAt: serverTimestamp(),
    };
    if (!existing.exists()) {
      await setDoc(ref, { ...base, createdAt: serverTimestamp() });
    } else {
      await updateDoc(ref, {
        title: base.title,
        mode: base.mode,
        messages: base.messages,
        clientUpdatedAt: base.clientUpdatedAt,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserConversationDoc(uid: string, convId: string): Promise<void> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  const safeId = toSafeFirestoreId(convId);
  if (shouldUseLocalStore()) {
    const existingList = readLocalJson<Array<{ id: string }>>(`u_${safeUid}_conversations`, []);
    writeLocalJson(
      `u_${safeUid}_conversations`,
      existingList.filter((c) => c.id !== safeId)
    );
    return;
  }

  const path = `users/${safeUid}/conversations/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'conversations', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Study Roadmaps ---
export async function loadUserRoadmaps<T>(uid: string): Promise<T[]> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  if (shouldUseLocalStore()) {
    return readLocalJson<T[]>(`u_${safeUid}_roadmaps`, []);
  }

  const path = `users/${safeUid}/roadmaps`;
  try {
    const q = query(collection(db, 'users', safeUid, 'roadmaps'), where('ownerId', '==', safeUid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data().payload as T).filter(Boolean);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserRoadmap(
  uid: string,
  roadmap: { id: string; subject: string; level: string; status: string } & Record<string, unknown>
): Promise<void> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  const safeId = toSafeFirestoreId(roadmap.id);
  const safeLevel = ['Beginner', 'Intermediate', 'Advanced'].includes(roadmap.level)
    ? roadmap.level
    : 'Beginner';
  const safeStatus = ['active', 'paused', 'completed'].includes(roadmap.status)
    ? roadmap.status
    : 'active';
  const cleanPayload = stripUndefined({
    ...roadmap,
    id: safeId,
    subject: sanitizeText(roadmap.subject, 160) || 'Study Plan',
    level: safeLevel,
    status: safeStatus,
  });

  if (shouldUseLocalStore()) {
    const list = readLocalJson<Array<{ id: string }>>(`u_${safeUid}_roadmaps`, []);
    const exists = list.some((r) => r.id === safeId);
    const next = exists
      ? list.map((r) => (r.id === safeId ? cleanPayload : r))
      : [cleanPayload, ...list];
    writeLocalJson(`u_${safeUid}_roadmaps`, next);
    return;
  }

  const path = `users/${safeUid}/roadmaps/${safeId}`;
  try {
    const ref = doc(db, 'users', safeUid, 'roadmaps', safeId);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: safeUid,
        id: safeId,
        subject: sanitizeText(roadmap.subject, 160) || 'Study Plan',
        level: safeLevel,
        status: safeStatus,
        payload: cleanPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        subject: sanitizeText(roadmap.subject, 160) || 'Study Plan',
        level: safeLevel,
        status: safeStatus,
        payload: cleanPayload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserRoadmapDoc(uid: string, roadmapId: string): Promise<void> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  const safeId = toSafeFirestoreId(roadmapId);
  if (shouldUseLocalStore()) {
    const list = readLocalJson<Array<{ id: string }>>(`u_${safeUid}_roadmaps`, []);
    writeLocalJson(
      `u_${safeUid}_roadmaps`,
      list.filter((r) => r.id !== safeId)
    );
    return;
  }

  const path = `users/${safeUid}/roadmaps/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'roadmaps', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Code Sandbox Saved Projects ---
export async function loadUserSandboxProjects<T>(uid: string): Promise<T[]> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  if (shouldUseLocalStore()) {
    return readLocalJson<T[]>(`u_${safeUid}_sandboxProjects`, []);
  }

  const path = `users/${safeUid}/sandboxProjects`;
  try {
    const q = query(collection(db, 'users', safeUid, 'sandboxProjects'), where('ownerId', '==', safeUid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data().payload as T).filter(Boolean);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserSandboxProject(
  uid: string,
  project: { id: string; name: string; projectType: string } & Record<string, unknown>
): Promise<void> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  const safeId = toSafeFirestoreId(project.id);
  const cleanPayload = stripUndefined({
    ...project,
    id: safeId,
    name: sanitizeText(project.name, 160) || 'Sandbox Project',
    projectType: sanitizeText(project.projectType, 40) || 'web',
  });

  if (shouldUseLocalStore()) {
    const list = readLocalJson<Array<{ id: string }>>(`u_${safeUid}_sandboxProjects`, []);
    const exists = list.some((p) => p.id === safeId);
    const next = exists
      ? list.map((p) => (p.id === safeId ? cleanPayload : p))
      : [cleanPayload, ...list];
    writeLocalJson(`u_${safeUid}_sandboxProjects`, next);
    return;
  }

  const path = `users/${safeUid}/sandboxProjects/${safeId}`;
  try {
    const ref = doc(db, 'users', safeUid, 'sandboxProjects', safeId);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: safeUid,
        id: safeId,
        name: sanitizeText(project.name, 160) || 'Sandbox Project',
        projectType: sanitizeText(project.projectType, 40) || 'web',
        payload: cleanPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        name: sanitizeText(project.name, 160) || 'Sandbox Project',
        projectType: sanitizeText(project.projectType, 40) || 'web',
        payload: cleanPayload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserSandboxProjectDoc(uid: string, projectId: string): Promise<void> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  const safeId = toSafeFirestoreId(projectId);
  if (shouldUseLocalStore()) {
    const list = readLocalJson<Array<{ id: string }>>(`u_${safeUid}_sandboxProjects`, []);
    writeLocalJson(
      `u_${safeUid}_sandboxProjects`,
      list.filter((p) => p.id !== safeId)
    );
    return;
  }

  const path = `users/${safeUid}/sandboxProjects/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'sandboxProjects', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- AI Bug Troubleshooter History ---
export async function loadUserBugHistory(uid: string): Promise<BugHistoryRecord[]> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  if (shouldUseLocalStore()) {
    const list = readLocalJson<BugHistoryRecord[]>(`u_${safeUid}_bugHistory`, []);
    return [...list].sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
  }

  const path = `users/${safeUid}/bugHistory`;
  try {
    const q = query(collection(db, 'users', safeUid, 'bugHistory'), where('ownerId', '==', safeUid));
    const snap = await getDocs(q);
    const list = snap.docs
      .map((d) => d.data().payload as BugHistoryRecord)
      .filter(Boolean);
    list.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserBugHistoryEntry(
  uid: string,
  entry: BugHistoryRecord
): Promise<void> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  const safeId = toSafeFirestoreId(entry.id);
  const cleanEntry: BugHistoryRecord = stripUndefined({
    ...entry,
    id: safeId,
    language: sanitizeText(entry.language, 32) || 'javascript',
    summary: sanitizeText(entry.summary, 500) || 'Code diagnostic check',
  });

  if (shouldUseLocalStore()) {
    const list = readLocalJson<BugHistoryRecord[]>(`u_${safeUid}_bugHistory`, []);
    const next = [cleanEntry, ...list.filter((item) => item.id !== safeId)].slice(0, 100);
    writeLocalJson(`u_${safeUid}_bugHistory`, next);
    return;
  }

  const path = `users/${safeUid}/bugHistory/${safeId}`;
  try {
    const ref = doc(db, 'users', safeUid, 'bugHistory', safeId);
    await setDoc(ref, {
      ownerId: safeUid,
      id: safeId,
      language: cleanEntry.language,
      summary: cleanEntry.summary,
      payload: cleanEntry,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Hackathon & Event Reminders ---
export async function loadUserReminders<T>(uid: string): Promise<T[]> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  if (shouldUseLocalStore()) {
    return readLocalJson<T[]>(`u_${safeUid}_reminders`, []);
  }

  const path = `users/${safeUid}/reminders`;
  try {
    const q = query(collection(db, 'users', safeUid, 'reminders'), where('ownerId', '==', safeUid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data().payload as T).filter(Boolean);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserReminder(
  uid: string,
  reminder: { id: string; hackathonId: string; hackathonTitle: string } & Record<string, unknown>
): Promise<void> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  const safeId = toSafeFirestoreId(reminder.id);
  const cleanPayload = stripUndefined({ ...reminder, id: safeId });

  if (shouldUseLocalStore()) {
    const list = readLocalJson<Array<{ id: string }>>(`u_${safeUid}_reminders`, []);
    const exists = list.some((r) => r.id === safeId);
    const next = exists
      ? list.map((r) => (r.id === safeId ? cleanPayload : r))
      : [cleanPayload, ...list];
    writeLocalJson(`u_${safeUid}_reminders`, next);
    return;
  }

  const path = `users/${safeUid}/reminders/${safeId}`;
  try {
    const ref = doc(db, 'users', safeUid, 'reminders', safeId);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: safeUid,
        id: safeId,
        hackathonId: sanitizeText(reminder.hackathonId, 128) || 'event',
        hackathonTitle: sanitizeText(reminder.hackathonTitle, 240) || 'Event Reminder',
        payload: cleanPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        hackathonId: sanitizeText(reminder.hackathonId, 128) || 'event',
        hackathonTitle: sanitizeText(reminder.hackathonTitle, 240) || 'Event Reminder',
        payload: cleanPayload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserReminderDoc(uid: string, reminderId: string): Promise<void> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  const safeId = toSafeFirestoreId(reminderId);
  if (shouldUseLocalStore()) {
    const list = readLocalJson<Array<{ id: string }>>(`u_${safeUid}_reminders`, []);
    writeLocalJson(
      `u_${safeUid}_reminders`,
      list.filter((r) => r.id !== safeId)
    );
    return;
  }

  const path = `users/${safeUid}/reminders/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'reminders', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Student Project Ideas ---
export async function loadUserProjectIdeas(uid: string): Promise<ProjectIdeaRecord[]> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  if (shouldUseLocalStore()) {
    const items = readLocalJson<ProjectIdeaRecord[]>(`u_${safeUid}_projectIdeas`, []);
    return [...items].sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
  }

  const path = `users/${safeUid}/projectIdeas`;
  try {
    const q = query(collection(db, 'users', safeUid, 'projectIdeas'), where('ownerId', '==', safeUid));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        title: data.title,
        description: data.description,
        techStack: data.techStack || '',
        createdAtMs: data.createdAt?.toMillis?.() || Date.now(),
      } as ProjectIdeaRecord;
    });
    items.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserProjectIdea(
  uid: string,
  idea: { id: string; title: string; description: string; techStack?: string }
): Promise<void> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  const safeId = toSafeFirestoreId(idea.id);
  const cleanRecord: ProjectIdeaRecord = {
    id: safeId,
    title: sanitizeText(idea.title, 200) || 'Hackathon Idea',
    description: sanitizeText(idea.description, 8000) || 'Idea notes',
    techStack: sanitizeText(idea.techStack || '', 300),
    createdAtMs: Date.now(),
  };

  if (shouldUseLocalStore()) {
    const list = readLocalJson<ProjectIdeaRecord[]>(`u_${safeUid}_projectIdeas`, []);
    const exists = list.some((item) => item.id === safeId);
    const next = exists
      ? list.map((item) =>
          item.id === safeId ? { ...cleanRecord, createdAtMs: item.createdAtMs } : item
        )
      : [cleanRecord, ...list];
    writeLocalJson(`u_${safeUid}_projectIdeas`, next);
    return;
  }

  const path = `users/${safeUid}/projectIdeas/${safeId}`;
  try {
    const ref = doc(db, 'users', safeUid, 'projectIdeas', safeId);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: safeUid,
        id: safeId,
        title: cleanRecord.title,
        description: cleanRecord.description,
        techStack: cleanRecord.techStack,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        title: cleanRecord.title,
        description: cleanRecord.description,
        techStack: cleanRecord.techStack,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserProjectIdeaDoc(uid: string, ideaId: string): Promise<void> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  const safeId = toSafeFirestoreId(ideaId);
  if (shouldUseLocalStore()) {
    const list = readLocalJson<ProjectIdeaRecord[]>(`u_${safeUid}_projectIdeas`, []);
    writeLocalJson(
      `u_${safeUid}_projectIdeas`,
      list.filter((item) => item.id !== safeId)
    );
    return;
  }

  const path = `users/${safeUid}/projectIdeas/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'projectIdeas', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Showcase Projects ---
export async function loadShowcaseProjectsDocs<T>(): Promise<T[]> {
  if (shouldUseLocalStore()) {
    return readLocalJson<T[]>('shared_showcaseProjects', []);
  }

  const path = 'showcaseProjects';
  try {
    const q = query(collection(db, 'showcaseProjects'), where('likes', '>=', 0));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as T);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createShowcaseProjectDoc(
  uid: string,
  project: {
    id: string;
    title: string;
    author: string;
    tagline: string;
    description: string;
    techStack: string[];
    githubUrl: string;
    demoUrl?: string;
    likes: number;
  }
): Promise<void> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  const safeId = toSafeFirestoreId(project.id);
  const cleanDoc = stripUndefined({
    ownerId: safeUid,
    id: safeId,
    title: sanitizeText(project.title, 180),
    author: sanitizeText(project.author, 120),
    tagline: sanitizeText(project.tagline, 240),
    description: sanitizeText(project.description, 4000),
    techStack: project.techStack.map((s) => sanitizeText(s, 80)).filter(Boolean).slice(0, 15),
    githubUrl: sanitizeText(project.githubUrl, 400),
    demoUrl: project.demoUrl ? sanitizeText(project.demoUrl, 400) : '',
    likes: Math.max(0, Number(project.likes) || 1),
  });

  if (shouldUseLocalStore()) {
    const list = readLocalJson<Array<Record<string, unknown>>>('shared_showcaseProjects', []);
    writeLocalJson('shared_showcaseProjects', [cleanDoc, ...list.filter((p) => p.id !== safeId)]);
    return;
  }

  const path = `showcaseProjects/${safeId}`;
  try {
    await setDoc(doc(db, 'showcaseProjects', safeId), {
      ...cleanDoc,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateShowcaseLikesDoc(projectId: string, nextLikes: number): Promise<void> {
  const safeId = toSafeFirestoreId(projectId);
  if (shouldUseLocalStore()) {
    const list = readLocalJson<Array<{ id: string; likes: number }>>('shared_showcaseProjects', []);
    writeLocalJson(
      'shared_showcaseProjects',
      list.map((p) => (p.id === safeId ? { ...p, likes: Math.max(0, nextLikes) } : p))
    );
    return;
  }

  const path = `showcaseProjects/${safeId}`;
  try {
    await updateDoc(doc(db, 'showcaseProjects', safeId), {
      likes: Math.max(0, nextLikes),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Platform Content ---
export async function loadPlatformContentDocs(): Promise<PlatformContentRecord[]> {
  if (shouldUseLocalStore()) {
    return readLocalJson<PlatformContentRecord[]>('shared_platformContent', []);
  }

  const path = 'platformContent';
  try {
    const q = query(collection(db, 'platformContent'), where('kind', 'in', ['announcement', 'event', 'resource']));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as PlatformContentRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function savePlatformContentDoc(
  uid: string,
  item: { id: string; kind: 'announcement' | 'event' | 'resource'; title: string; body: string; link?: string }
): Promise<void> {
  const safeUid = toSafeFirestoreId(uid || 'builder-workspace');
  const safeId = toSafeFirestoreId(item.id);
  const cleanRecord: PlatformContentRecord = {
    id: safeId,
    kind: item.kind,
    title: sanitizeText(item.title, 220),
    body: sanitizeText(item.body, 3000),
    link: sanitizeText(item.link || '', 400),
    createdBy: safeUid,
  };

  if (shouldUseLocalStore()) {
    const list = readLocalJson<PlatformContentRecord[]>('shared_platformContent', []);
    const exists = list.some((entry) => entry.id === safeId);
    const next = exists
      ? list.map((entry) => (entry.id === safeId ? cleanRecord : entry))
      : [cleanRecord, ...list];
    writeLocalJson('shared_platformContent', next);
    return;
  }

  const path = `platformContent/${safeId}`;
  try {
    const ref = doc(db, 'platformContent', safeId);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(
        ref,
        stripUndefined({
          ...cleanRecord,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      await updateDoc(ref, {
        kind: cleanRecord.kind,
        title: cleanRecord.title,
        body: cleanRecord.body,
        link: cleanRecord.link,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePlatformContentDoc(itemId: string): Promise<void> {
  const safeId = toSafeFirestoreId(itemId);
  if (shouldUseLocalStore()) {
    const list = readLocalJson<PlatformContentRecord[]>('shared_platformContent', []);
    writeLocalJson(
      'shared_platformContent',
      list.filter((entry) => entry.id !== safeId)
    );
    return;
  }

  const path = `platformContent/${safeId}`;
  try {
    await deleteDoc(doc(db, 'platformContent', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
