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
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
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

export async function loadUserProfile(uid: string): Promise<StudentProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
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
  const path = `users/${uid}/private/account`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'account'));
    return snap.exists() ? (snap.data() as PrivateAccountSettings) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function checkIsFirestoreAdmin(uid: string): Promise<boolean> {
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
  const existingProfile = await loadUserProfile(safeUid);
  const existingPrivate = await loadPrivateAccount(safeUid);

  const safeYear = ACADEMIC_YEARS.includes(params.academicYear) ? params.academicYear : '1st Year';
  const safeName = sanitizeText(params.fullName || 'Student Developer', 100);
  const safeCollege = sanitizeText(params.college || 'University / Engineering Institute', 160);
  const safeCourse = sanitizeText(params.course || 'Computer Science & Engineering', 120);
  const safeSkills = (params.skills || []).map((s) => sanitizeText(s, 80)).filter(Boolean).slice(0, 25);
  const safeInterests = (params.interests || []).map((s) => sanitizeText(s, 80)).filter(Boolean).slice(0, 25);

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
  const path = `users/${uid}`;
  const payload = stripUndefined({
    fullName: sanitizeText(updates.fullName, 100),
    college: sanitizeText(updates.college, 160),
    course: sanitizeText(updates.course, 120),
    academicYear: ACADEMIC_YEARS.includes(updates.academicYear) ? updates.academicYear : '1st Year',
    avatarUrl: (updates.avatarUrl || '').slice(0, 200000),
    skills: updates.skills.map((s) => sanitizeText(s, 80)).filter(Boolean).slice(0, 25),
    interests: updates.interests.map((s) => sanitizeText(s, 80)).filter(Boolean).slice(0, 25),
    updatedAt: serverTimestamp(),
  });
  try {
    await updateDoc(doc(db, 'users', uid), payload);
    const updated = await loadUserProfile(uid);
    if (!updated) throw new Error('Profile could not be reloaded.');
    return updated;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updatePrivateThemePreference(uid: string, theme: 'dark' | 'light'): Promise<void> {
  const path = `users/${uid}/private/account`;
  try {
    await updateDoc(doc(db, 'users', uid, 'private', 'account'), {
      theme,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Workspace State (Learning Progress, Bookmarks, Saved Events, Followed College) ---
export async function loadWorkspaceState(uid: string): Promise<WorkspaceState> {
  const path = `users/${uid}/workspace/state`;
  const defaults: WorkspaceState = {
    ownerId: uid,
    completedLessons: [],
    watchedVideos: [],
    bookmarkedTools: [],
    savedEventIds: [],
    customCalendarEvents: [],
    followedInstitutionId: 'inst-ju',
    activeConversationId: '',
    activeSandboxProjectId: '',
  };
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'workspace', 'state'));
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
  const path = `users/${uid}/workspace/state`;
  try {
    const ref = doc(db, 'users', uid, 'workspace', 'state');
    const existing = await getDoc(ref);
    const cleaned = stripUndefined({
      ...patch,
      updatedAt: serverTimestamp(),
    });
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: uid,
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
  const path = `users/${uid}/conversations`;
  try {
    const q = query(collection(db, 'users', uid, 'conversations'), where('ownerId', '==', uid));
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
  const safeId = toSafeFirestoreId(conv.id);
  const path = `users/${uid}/conversations/${safeId}`;
  try {
    const ref = doc(db, 'users', uid, 'conversations', safeId);
    const existing = await getDoc(ref);
    const rawUpdatedAt = conv.updatedAt as { toMillis?: () => number } | number | null | undefined;
    const numericUpdatedAt =
      typeof rawUpdatedAt === 'number' && Number.isFinite(rawUpdatedAt)
        ? rawUpdatedAt
        : typeof rawUpdatedAt === 'object' &&
            rawUpdatedAt !== null &&
            typeof rawUpdatedAt.toMillis === 'function'
          ? rawUpdatedAt.toMillis()
          : Date.now();
    const base = stripUndefined({
      id: safeId,
      ownerId: uid,
      title: sanitizeText(conv.title || 'New Chat', 200) || 'New Chat',
      mode: ['mentor', 'code', 'project', 'learn'].includes(conv.mode) ? conv.mode : 'mentor',
      messages: Array.isArray(conv.messages) ? conv.messages.slice(-200) : [],
      clientUpdatedAt: numericUpdatedAt,
      updatedAt: serverTimestamp(),
    });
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
  const safeId = toSafeFirestoreId(convId);
  const path = `users/${uid}/conversations/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'conversations', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Study Roadmaps ---
export async function loadUserRoadmaps<T>(uid: string): Promise<T[]> {
  const path = `users/${uid}/roadmaps`;
  try {
    const q = query(collection(db, 'users', uid, 'roadmaps'), where('ownerId', '==', uid));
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
  const safeId = toSafeFirestoreId(roadmap.id);
  const path = `users/${uid}/roadmaps/${safeId}`;
  try {
    const ref = doc(db, 'users', uid, 'roadmaps', safeId);
    const existing = await getDoc(ref);
    const safeLevel = ['Beginner', 'Intermediate', 'Advanced'].includes(roadmap.level)
      ? roadmap.level
      : 'Beginner';
    const safeStatus = ['active', 'paused', 'completed'].includes(roadmap.status)
      ? roadmap.status
      : 'active';
    const cleanPayload = stripUndefined({ ...roadmap, id: safeId });
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: uid,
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
  const safeId = toSafeFirestoreId(roadmapId);
  const path = `users/${uid}/roadmaps/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'roadmaps', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Code Sandbox Saved Projects ---
export async function loadUserSandboxProjects<T>(uid: string): Promise<T[]> {
  const path = `users/${uid}/sandboxProjects`;
  try {
    const q = query(collection(db, 'users', uid, 'sandboxProjects'), where('ownerId', '==', uid));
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
  const safeId = toSafeFirestoreId(project.id);
  const path = `users/${uid}/sandboxProjects/${safeId}`;
  try {
    const ref = doc(db, 'users', uid, 'sandboxProjects', safeId);
    const existing = await getDoc(ref);
    const cleanPayload = stripUndefined({ ...project, id: safeId });
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: uid,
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
  const safeId = toSafeFirestoreId(projectId);
  const path = `users/${uid}/sandboxProjects/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'sandboxProjects', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- AI Bug Troubleshooter History ---
export async function loadUserBugHistory(uid: string): Promise<BugHistoryRecord[]> {
  const path = `users/${uid}/bugHistory`;
  try {
    const q = query(collection(db, 'users', uid, 'bugHistory'), where('ownerId', '==', uid));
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
  const safeId = toSafeFirestoreId(entry.id);
  const path = `users/${uid}/bugHistory/${safeId}`;
  try {
    const ref = doc(db, 'users', uid, 'bugHistory', safeId);
    await setDoc(ref, {
      ownerId: uid,
      id: safeId,
      language: sanitizeText(entry.language, 32) || 'javascript',
      summary: sanitizeText(entry.summary, 500) || 'Code diagnostic check',
      payload: stripUndefined({ ...entry, id: safeId }),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Hackathon & Event Reminders ---
export async function loadUserReminders<T>(uid: string): Promise<T[]> {
  const path = `users/${uid}/reminders`;
  try {
    const q = query(collection(db, 'users', uid, 'reminders'), where('ownerId', '==', uid));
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
  const safeId = toSafeFirestoreId(reminder.id);
  const path = `users/${uid}/reminders/${safeId}`;
  try {
    const ref = doc(db, 'users', uid, 'reminders', safeId);
    const existing = await getDoc(ref);
    const cleanPayload = stripUndefined({ ...reminder, id: safeId });
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: uid,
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
  const safeId = toSafeFirestoreId(reminderId);
  const path = `users/${uid}/reminders/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'reminders', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Student Project Ideas ---
export async function loadUserProjectIdeas(uid: string): Promise<ProjectIdeaRecord[]> {
  const path = `users/${uid}/projectIdeas`;
  try {
    const q = query(collection(db, 'users', uid, 'projectIdeas'), where('ownerId', '==', uid));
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
  const safeId = toSafeFirestoreId(idea.id);
  const path = `users/${uid}/projectIdeas/${safeId}`;
  try {
    const ref = doc(db, 'users', uid, 'projectIdeas', safeId);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        id: safeId,
        title: sanitizeText(idea.title, 200) || 'Hackathon Idea',
        description: sanitizeText(idea.description, 8000) || 'Idea notes',
        techStack: sanitizeText(idea.techStack || '', 300),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        title: sanitizeText(idea.title, 200) || 'Hackathon Idea',
        description: sanitizeText(idea.description, 8000) || 'Idea notes',
        techStack: sanitizeText(idea.techStack || '', 300),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserProjectIdeaDoc(uid: string, ideaId: string): Promise<void> {
  const safeId = toSafeFirestoreId(ideaId);
  const path = `users/${uid}/projectIdeas/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'projectIdeas', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Showcase Projects ---
export async function loadShowcaseProjectsDocs<T>(): Promise<T[]> {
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
  const safeId = toSafeFirestoreId(project.id);
  const path = `showcaseProjects/${safeId}`;
  try {
    await setDoc(
      doc(db, 'showcaseProjects', safeId),
      stripUndefined({
        ownerId: uid,
        id: safeId,
        title: sanitizeText(project.title, 180),
        author: sanitizeText(project.author, 120),
        tagline: sanitizeText(project.tagline, 240),
        description: sanitizeText(project.description, 4000),
        techStack: project.techStack.map((s) => sanitizeText(s, 80)).filter(Boolean).slice(0, 15),
        githubUrl: sanitizeText(project.githubUrl, 400),
        demoUrl: project.demoUrl ? sanitizeText(project.demoUrl, 400) : '',
        likes: Math.max(0, Number(project.likes) || 1),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateShowcaseLikesDoc(projectId: string, nextLikes: number): Promise<void> {
  const safeId = toSafeFirestoreId(projectId);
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

// --- Admin Platform Content ---
export async function loadPlatformContentDocs(): Promise<PlatformContentRecord[]> {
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
  const safeId = toSafeFirestoreId(item.id);
  const path = `platformContent/${safeId}`;
  try {
    const ref = doc(db, 'platformContent', safeId);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(
        ref,
        stripUndefined({
          id: safeId,
          kind: item.kind,
          title: sanitizeText(item.title, 220),
          body: sanitizeText(item.body, 3000),
          link: sanitizeText(item.link || '', 400),
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      await updateDoc(ref, {
        kind: item.kind,
        title: sanitizeText(item.title, 220),
        body: sanitizeText(item.body, 3000),
        link: sanitizeText(item.link || '', 400),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePlatformContentDoc(itemId: string): Promise<void> {
  const safeId = toSafeFirestoreId(itemId);
  const path = `platformContent/${safeId}`;
  try {
    await deleteDoc(doc(db, 'platformContent', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
