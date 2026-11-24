import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  applyActionCode,
  browserLocalPersistence,
  browserSessionPersistence,
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  GoogleAuthProvider,
  onIdTokenChanged,
  reauthenticateWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  User,
  verifyPasswordResetCode,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import {
  checkIsFirestoreAdmin,
  createOrSyncVerifiedUserProfile,
  loadPrivateAccount,
  loadUserProfile,
  StudentProfile,
  updatePrivateThemePreference,
  updateStudentProfileDoc,
  UserRole,
} from '../services/userDataService';
import { authFetch, registerSessionExpiredHandler } from '../utils/authFetch';
import { AcademicYear, mapFirebaseAuthError, sanitizeText } from '../utils/validation';

export interface ProviderStatus {
  googleEnabled: boolean;
  emailPasswordEnabled: boolean;
  projectId: string;
  consoleUrl: string;
  reason?: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  college: string;
  course: string;
  academicYear: AcademicYear;
  avatarUrl?: string;
  skills: string[];
  interests: string[];
}

interface AuthContextValue {
  firebaseUser: User | null;
  profile: StudentProfile | null;
  role: UserRole;
  authReady: boolean;
  isAuthenticated: boolean;
  isVerified: boolean;
  providerStatus: ProviderStatus | null;
  sessionNotice: string | null;
  clearSessionNotice: () => void;
  loginWithEmail: (email: string, password: string, rememberMe: boolean) => Promise<{ needsVerification?: boolean }>;
  registerWithEmail: (payload: RegisterPayload) => Promise<{ verificationSent: boolean }>;
  loginWithGoogle: (rememberMe: boolean) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  verifyResetOobCode: (oobCode: string) => Promise<string>;
  completePasswordReset: (oobCode: string, newPassword: string) => Promise<void>;
  applyEmailVerificationCode: (oobCode: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  updateStudentProfile: (updates: {
    fullName: string;
    college: string;
    course: string;
    academicYear: AcademicYear;
    avatarUrl: string;
    skills: string[];
    interests: string[];
  }) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  syncThemePreference: (theme: 'dark' | 'light') => Promise<void>;
  logout: (reason?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_CHANNEL_NAME = 'hb_auth_sync_v1';
const BOOTSTRAPPED_ADMIN_EMAIL = 'ayusisharma04092008@gmail.com';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [role, setRole] = useState<UserRole>('STUDENT');
  const [authReady, setAuthReady] = useState(false);
  const [providerStatus, setProviderStatus] = useState<ProviderStatus | null>(null);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const syncInFlightRef = useRef<{ uid: string; promise: Promise<void> } | null>(null);

  const clearSessionNotice = useCallback(() => setSessionNotice(null), []);

  // Load Firebase provider readiness (never fabricates providers)
  useEffect(() => {
    fetch('/api/auth/provider-status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setProviderStatus(data);
      })
      .catch(() => {
        // Ignore network errors while offline
      });
  }, []);

  const syncVerifiedUser = useCallback(async (user: User, rememberMe = true) => {
    if (syncInFlightRef.current && syncInFlightRef.current.uid === user.uid) {
      return syncInFlightRef.current.promise;
    }
    const promise = (async () => {
      const token = await user.getIdToken();
    const sessionResp = await fetch('/api/auth/session', {
      headers: { Authorization: `Bearer ${token}` },
    }).then((r) => (r.ok ? r.json() : null)).catch(() => null);

    let pendingDraft: {
      fullName?: string;
      college?: string;
      course?: string;
      academicYear?: AcademicYear;
      skills?: string[];
      interests?: string[];
      avatarUrl?: string;
    } | null = null;

    try {
      const pendingResp = await fetch('/api/auth/pending-profile', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (pendingResp.ok) {
        const pendingData = await pendingResp.json();
        pendingDraft = pendingData?.profile || null;
      }
    } catch {
      // ignore pending profile fetch failure
    }

    const email = user.email || '';
    const isAdminFlag =
      sessionResp?.user?.role === 'ADMIN' ||
      (user.emailVerified && email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) ||
      (await checkIsFirestoreAdmin(user.uid));

    const currentTheme: 'dark' | 'light' = document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light';

    const loadedProfile = await createOrSyncVerifiedUserProfile({
      uid: user.uid,
      email,
      emailVerified: user.emailVerified,
      providerIds: user.providerData.map((p) => p.providerId),
      fullName: pendingDraft?.fullName || user.displayName || email.split('@')[0] || 'Student Developer',
      college: pendingDraft?.college || 'Engineering College / University',
      course: pendingDraft?.course || 'Computer Science & Engineering',
      academicYear: (pendingDraft?.academicYear as AcademicYear) || '1st Year',
      avatarUrl: pendingDraft?.avatarUrl || user.photoURL || '',
      skills: pendingDraft?.skills || [],
      interests: pendingDraft?.interests || [],
      theme: currentTheme,
      rememberMe,
      isBootstrappedAdmin: isAdminFlag,
    });

    if (pendingDraft) {
      fetch('/api/auth/pending-profile', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }

    // Apply saved theme preference on login
    const priv = await loadPrivateAccount(user.uid).catch(() => null);
    if (priv?.theme === 'light') {
      document.documentElement.classList.remove('dark');
      try {
        localStorage.setItem('hb_theme', 'light');
      } catch {
        // ignore
      }
    } else if (priv?.theme === 'dark') {
      document.documentElement.classList.add('dark');
      try {
        localStorage.setItem('hb_theme', 'dark');
      } catch {
        // ignore
      }
    }

      setProfile(loadedProfile);
      setRole(isAdminFlag ? 'ADMIN' : loadedProfile.role || 'STUDENT');
    })();
    syncInFlightRef.current = { uid: user.uid, promise };
    try {
      await promise;
    } finally {
      if (syncInFlightRef.current?.promise === promise) {
        syncInFlightRef.current = null;
      }
    }
  }, []);

  const logout = useCallback(async (reason?: string) => {
    try {
      await signOut(auth);
    } finally {
      setFirebaseUser(null);
      setProfile(null);
      setRole('STUDENT');
      if (reason) {
        setSessionNotice(reason);
      }
      try {
        const ch = new BroadcastChannel(AUTH_CHANNEL_NAME);
        ch.postMessage({ type: 'LOGOUT', reason: reason || null });
        ch.close();
      } catch {
        // fallback if BroadcastChannel unsupported
      }
    }
  }, []);

  useEffect(() => {
    registerSessionExpiredHandler(() => {
      void logout('Your authentication session has expired. Please log in again.');
    });
  }, [logout]);

  // Multi-tab session synchronization
  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
      channel.onmessage = (event) => {
        if (event.data?.type === 'LOGOUT') {
          void signOut(auth).then(() => {
            setFirebaseUser(null);
            setProfile(null);
            setRole('STUDENT');
            setSessionNotice(event.data?.reason || 'You were signed out in another browser tab.');
          });
        } else if (event.data?.type === 'PROFILE_UPDATED' && auth.currentUser?.uid) {
          void loadUserProfile(auth.currentUser.uid).then((p) => {
            if (p) setProfile(p);
          });
        }
      };
    } catch {
      // ignore if unsupported
    }
    return () => {
      channel?.close();
    };
  }, []);

  // Firebase session listener (restores across refresh, clears cleanly on sign-out)
  useEffect(() => {
    const unsubscribe = onIdTokenChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setRole('STUDENT');
        setAuthReady(true);
        return;
      }

      if (user.emailVerified) {
        try {
          await syncVerifiedUser(user);
        } catch (err) {
          console.error('Failed to sync verified profile:', err);
        }
      } else {
        setProfile(null);
        setRole('STUDENT');
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, [syncVerifiedUser]);

  const loginWithEmail = async (email: string, password: string, rememberMe: boolean) => {
    const cleanEmail = sanitizeText(email, 254).toLowerCase();

    const rateCheck = await fetch('/api/auth/login-rate-limit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, action: 'check' }),
    });
    if (rateCheck.status === 429) {
      const data = await rateCheck.json().catch(() => ({}));
      throw new Error(data.error || 'Too many failed login attempts. Please wait before retrying.');
    }

    try {
      await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);

      await fetch('/api/auth/login-rate-limit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, action: 'record', success: true }),
      }).catch(() => {});

      await cred.user.reload();
      if (!cred.user.emailVerified) {
        setFirebaseUser(cred.user);
        return { needsVerification: true };
      }

      await cred.user.getIdToken(true);
      await syncVerifiedUser(cred.user, rememberMe);
      return { needsVerification: false };
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      if (mapped.code !== 'auth/operation-not-allowed') {
        const failResp = await fetch('/api/auth/login-rate-limit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail, action: 'record', success: false }),
        }).catch(() => null);
        if (failResp && failResp.status === 429) {
          const d = await failResp.json().catch(() => ({}));
          throw new Error(d.error || mapped.message);
        }
      }
      throw new Error(mapped.message);
    }
  };

  const registerWithEmail = async (payload: RegisterPayload) => {
    const cleanEmail = sanitizeText(payload.email, 254).toLowerCase();
    try {
      await setPersistence(auth, browserSessionPersistence);
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, payload.password);
      await updateProfile(cred.user, {
        displayName: sanitizeText(payload.fullName, 100),
      });

      const idToken = await cred.user.getIdToken();
      await fetch('/api/auth/pending-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          fullName: payload.fullName,
          college: payload.college,
          course: payload.course,
          academicYear: payload.academicYear,
          skills: payload.skills,
          interests: payload.interests,
          avatarUrl: payload.avatarUrl || '',
        }),
      });

      await sendEmailVerification(cred.user, {
        url: `${window.location.origin}/`,
      });

      setFirebaseUser(cred.user);
      return { verificationSent: true };
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      throw new Error(mapped.message);
    }
  };

  const loginWithGoogle = async (rememberMe: boolean) => {
    try {
      await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      await cred.user.getIdToken(true);
      await syncVerifiedUser(cred.user, rememberMe);
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      throw new Error(mapped.message);
    }
  };

  const sendPasswordReset = async (email: string) => {
    const cleanEmail = sanitizeText(email, 254).toLowerCase();
    const rateResp = await fetch('/api/auth/reset-rate-limit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail }),
    });
    if (rateResp.status === 429) {
      const d = await rateResp.json().catch(() => ({}));
      throw new Error(d.error || 'Too many password reset requests. Please wait a moment.');
    }

    try {
      await sendPasswordResetEmail(auth, cleanEmail, {
        url: `${window.location.origin}/`,
      });
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      if (mapped.code === 'auth/user-not-found') {
        // Security: never reveal whether an email address is registered
        return;
      }
      throw new Error(mapped.message);
    }
  };

  const verifyResetOobCode = async (oobCode: string) => {
    try {
      return await verifyPasswordResetCode(auth, oobCode);
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err).message);
    }
  };

  const completePasswordReset = async (oobCode: string, newPassword: string) => {
    try {
      await confirmPasswordReset(auth, oobCode, newPassword);
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err).message);
    }
  };

  const applyEmailVerificationCode = async (oobCode: string) => {
    try {
      await applyActionCode(auth, oobCode);
      if (auth.currentUser) {
        await auth.currentUser.reload();
        await auth.currentUser.getIdToken(true);
        if (auth.currentUser.emailVerified) {
          await syncVerifiedUser(auth.currentUser);
        }
      }
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err).message);
    }
  };

  const resendVerificationEmail = async () => {
    if (!auth.currentUser) throw new Error('No active user session found.');
    try {
      await sendEmailVerification(auth.currentUser, {
        url: `${window.location.origin}/`,
      });
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err).message);
    }
  };

  const refreshVerificationStatus = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    if (auth.currentUser.emailVerified) {
      await auth.currentUser.getIdToken(true);
      await syncVerifiedUser(auth.currentUser);
      setFirebaseUser(auth.currentUser);
      return true;
    }
    return false;
  };

  const updateStudentProfile = async (updates: {
    fullName: string;
    college: string;
    course: string;
    academicYear: AcademicYear;
    avatarUrl: string;
    skills: string[];
    interests: string[];
  }) => {
    if (!auth.currentUser || !auth.currentUser.emailVerified) {
      throw new Error('Verified authentication is required to update your profile.');
    }
    await updateProfile(auth.currentUser, {
      displayName: sanitizeText(updates.fullName, 100),
    });
    const updated = await updateStudentProfileDoc(auth.currentUser.uid, updates);
    setProfile(updated);
    try {
      const ch = new BroadcastChannel(AUTH_CHANNEL_NAME);
      ch.postMessage({ type: 'PROFILE_UPDATED' });
      ch.close();
    } catch {
      // ignore
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    const user = auth.currentUser;
    if (!user || !user.email) {
      throw new Error('Password updates require an email/password account.');
    }
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
    } catch (err) {
      throw new Error(mapFirebaseAuthError(err).message);
    }
  };

  const syncThemePreference = async (theme: 'dark' | 'light') => {
    if (auth.currentUser && auth.currentUser.emailVerified) {
      await updatePrivateThemePreference(auth.currentUser.uid, theme).catch(() => {});
    }
  };

  // Silence unused import warning for authFetch if imported elsewhere cleanly
  void authFetch;

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        role,
        authReady,
        isAuthenticated: Boolean(firebaseUser),
        isVerified: Boolean(firebaseUser?.emailVerified),
        providerStatus,
        sessionNotice,
        clearSessionNotice,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        sendPasswordReset,
        verifyResetOobCode,
        completePasswordReset,
        applyEmailVerificationCode,
        resendVerificationEmail,
        refreshVerificationStatus,
        updateStudentProfile,
        changePassword,
        syncThemePreference,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
