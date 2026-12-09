import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  loadOrInitLocalProfileSync,
  loadUserProfile,
  StudentProfile,
  updatePrivateThemePreference,
  updateStudentProfileDoc,
  UserRole,
} from '../services/userDataService';
import { AcademicYear } from '../utils/validation';

export interface LocalBuilderUser {
  uid: string;
  displayName: string;
  email: string;
  emailVerified: boolean;
  providerData: { providerId: string }[];
}

interface AuthContextValue {
  firebaseUser: LocalBuilderUser;
  profile: StudentProfile;
  role: UserRole;
  authReady: boolean;
  isAuthenticated: boolean;
  isVerified: boolean;
  updateStudentProfile: (updates: {
    fullName: string;
    college: string;
    course: string;
    academicYear: AcademicYear;
    avatarUrl: string;
    skills: string[];
    interests: string[];
  }) => Promise<void>;
  syncThemePreference: (theme: 'dark' | 'light') => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const PROFILE_SYNC_CHANNEL = 'hb_auth_sync_v1';
const LOCAL_WORKSPACE_UID = 'builder-workspace';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<StudentProfile>(() =>
    loadOrInitLocalProfileSync(LOCAL_WORKSPACE_UID)
  );

  // Sync profile edits across browser tabs
  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel(PROFILE_SYNC_CHANNEL);
      channel.onmessage = (event) => {
        if (event.data?.type === 'PROFILE_UPDATED') {
          void loadUserProfile(LOCAL_WORKSPACE_UID).then((loaded) => {
            if (loaded) setProfile(loaded);
          });
        }
      };
    } catch {
      // Ignore if BroadcastChannel is unavailable
    }
    return () => {
      channel?.close();
    };
  }, []);

  const firebaseUser = useMemo<LocalBuilderUser>(
    () => ({
      uid: LOCAL_WORKSPACE_UID,
      displayName: profile.fullName || 'Student Developer',
      email: '',
      emailVerified: true,
      providerData: [],
    }),
    [profile.fullName]
  );

  const updateStudentProfile = useCallback(
    async (updates: {
      fullName: string;
      college: string;
      course: string;
      academicYear: AcademicYear;
      avatarUrl: string;
      skills: string[];
      interests: string[];
    }) => {
      const updated = await updateStudentProfileDoc(LOCAL_WORKSPACE_UID, updates);
      setProfile(updated);
      try {
        const ch = new BroadcastChannel(PROFILE_SYNC_CHANNEL);
        ch.postMessage({ type: 'PROFILE_UPDATED' });
        ch.close();
      } catch {
        // Ignore if BroadcastChannel is unavailable
      }
    },
    []
  );

  const syncThemePreference = useCallback(async (theme: 'dark' | 'light') => {
    await updatePrivateThemePreference(LOCAL_WORKSPACE_UID, theme).catch(() => {});
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      firebaseUser,
      profile,
      role: 'STUDENT',
      authReady: true,
      isAuthenticated: true,
      isVerified: true,
      updateStudentProfile,
      syncThemePreference,
    }),
    [firebaseUser, profile, updateStudentProfile, syncThemePreference]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
