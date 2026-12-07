import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  CheckCircle2,
  Code2,
  GraduationCap,
  KeyRound,
  Lightbulb,
  LogOut,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  deleteUserProjectIdeaDoc,
  loadUserConversations,
  loadUserProjectIdeas,
  loadUserReminders,
  loadUserRoadmaps,
  loadUserSandboxProjects,
  loadWorkspaceState,
  ProjectIdeaRecord,
  saveUserProjectIdea,
} from '../../services/userDataService';
import {
  ACADEMIC_YEARS,
  AcademicYear,
  evaluatePasswordStrength,
  parseTagList,
  sanitizeText,
} from '../../utils/validation';

interface ProfileDashboardViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

function resizeAvatarToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxDim = 220;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable.'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export function ProfileDashboardView({ isDark, onToggleTheme }: ProfileDashboardViewProps) {
  const {
    firebaseUser,
    profile,
    role,
    updateStudentProfile,
    changePassword,
    logout,
  } = useAuth();

  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [college, setCollege] = useState(profile?.college || '');
  const [course, setCourse] = useState(profile?.course || '');
  const [academicYear, setAcademicYear] = useState<AcademicYear>(profile?.academicYear || '1st Year');
  const [skillsInput, setSkillsInput] = useState((profile?.skills || []).join(', '));
  const [interestsInput, setInterestsInput] = useState((profile?.interests || []).join(', '));
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatarUrl || '');

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingPw, setSavingPw] = useState(false);
  const [pwMessage, setPwMessage] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);

  // Personal Hackathon Ideas
  const [ideas, setIdeas] = useState<ProjectIdeaRecord[]>([]);
  const [ideaTitle, setIdeaTitle] = useState('');
  const [ideaDesc, setIdeaDesc] = useState('');
  const [ideaStack, setIdeaStack] = useState('');
  const [savingIdea, setSavingIdea] = useState(false);

  // Real personal workspace summary counters
  const [stats, setStats] = useState({
    conversations: 0,
    roadmaps: 0,
    sandboxProjects: 0,
    completedLessons: 0,
    reminders: 0,
    savedEvents: 0,
    bookmarkedTools: 0,
  });

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setCollege(profile.college);
      setCourse(profile.course);
      setAcademicYear(profile.academicYear);
      setSkillsInput((profile.skills || []).join(', '));
      setInterestsInput((profile.interests || []).join(', '));
      setAvatarUrl(profile.avatarUrl || '');
    }
  }, [profile]);

  useEffect(() => {
    const uid = firebaseUser?.uid;
    if (!uid) return;
    let cancelled = false;

    Promise.all([
      loadUserConversations(uid).catch(() => []),
      loadUserRoadmaps(uid).catch(() => []),
      loadUserSandboxProjects(uid).catch(() => []),
      loadUserReminders(uid).catch(() => []),
      loadWorkspaceState(uid).catch(() => null),
      loadUserProjectIdeas(uid).catch(() => []),
    ]).then(([convs, roads, sandboxes, rems, ws, loadedIdeas]) => {
      if (cancelled) return;
      setStats({
        conversations: convs.length,
        roadmaps: roads.length,
        sandboxProjects: sandboxes.length,
        reminders: rems.length,
        completedLessons: ws?.completedLessons.length || 0,
        savedEvents: ws?.savedEventIds.length || 0,
        bookmarkedTools: ws?.bookmarkedTools.length || 0,
      });
      setIdeas(loadedIdeas);
    });

    return () => {
      cancelled = true;
    };
  }, [firebaseUser?.uid]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileMessage(null);

    if (sanitizeText(fullName, 100).length < 2) {
      setProfileError('Full name must be at least 2 characters.');
      return;
    }
    if (sanitizeText(college, 160).length < 2 || sanitizeText(course, 120).length < 2) {
      setProfileError('Please provide your college name and course.');
      return;
    }

    setSavingProfile(true);
    try {
      await updateStudentProfile({
        fullName,
        college,
        course,
        academicYear,
        avatarUrl,
        skills: parseTagList(skillsInput),
        interests: parseTagList(interestsInput),
      });
      setProfileMessage('Student profile updated and synced to your account.');
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to save profile changes.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeAvatarToDataUrl(file);
      setAvatarUrl(dataUrl);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Failed to process image.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    setPwMessage(null);

    if (!currentPassword) {
      setPwError('Enter your current password to verify identity.');
      return;
    }
    const strength = evaluatePasswordStrength(newPassword);
    if (strength.error) {
      setPwError(strength.error);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwError('New passwords do not match.');
      return;
    }

    setSavingPw(true);
    try {
      await changePassword(currentPassword, newPassword);
      setPwMessage('Password updated securely.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setPwError(err instanceof Error ? err.message : 'Failed to update password.');
    } finally {
      setSavingPw(false);
    }
  };

  const handleAddIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser?.uid || !ideaTitle.trim() || !ideaDesc.trim()) return;
    setSavingIdea(true);
    try {
      const id = `idea-${Date.now()}`;
      await saveUserProjectIdea(firebaseUser.uid, {
        id,
        title: ideaTitle.trim(),
        description: ideaDesc.trim(),
        techStack: ideaStack.trim(),
      });
      setIdeas((prev) => [
        {
          id,
          title: ideaTitle.trim(),
          description: ideaDesc.trim(),
          techStack: ideaStack.trim(),
          createdAtMs: Date.now(),
        },
        ...prev,
      ]);
      setIdeaTitle('');
      setIdeaDesc('');
      setIdeaStack('');
    } finally {
      setSavingIdea(false);
    }
  };

  const handleDeleteIdea = async (id: string) => {
    if (!firebaseUser?.uid) return;
    await deleteUserProjectIdeaDoc(firebaseUser.uid, id);
    setIdeas((prev) => prev.filter((item) => item.id !== id));
  };

  const hasPasswordProvider = Boolean(
    firebaseUser?.providerData.some((p) => p.providerId === 'password')
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* Header Summary */}
      <div className="glass-panel-elevated rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={profile?.fullName || 'Student Avatar'}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-[#DDE0EB] shadow-md"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#DCD2FF] via-[#B8DFFF] to-[#F6C5E8] text-[#44315F] flex items-center justify-center text-xl font-extrabold shadow-lg border-2 border-[#FCFAFF]">
              {(profile?.fullName || 'HB').slice(0, 2).toUpperCase()}
            </div>
          )}

          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] font-display">
                {profile?.fullName || firebaseUser?.displayName || 'Student Developer'}
              </h1>
              <span className="text-xs font-bold text-[#44315F] dark:text-[#B8DFFF] bg-[#B8DFFF]/40 dark:bg-[#B8DFFF]/15 border border-[#B8DFFF] dark:border-[#B8DFFF]/35 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified {role === 'ADMIN' ? 'Administrator' : 'Student'}</span>
              </span>
            </div>
            <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]">
              {profile?.college} · {profile?.course} · {profile?.academicYear}
            </p>
            <p className="text-xs font-mono text-[#6A528C] dark:text-[#DCD2FF]/80">
              {firebaseUser?.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            className="px-3.5 py-2 rounded-xl y2k-chrome-surface text-[#44315F] text-xs font-bold cursor-pointer"
          >
            Theme: {isDark ? 'Dark' : 'Light'}
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-bold hover:bg-red-500/20 flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      {/* Personal Activity Counters (real Firestore counts) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          { label: 'AI Chats', val: stats.conversations, icon: User },
          { label: 'Roadmaps', val: stats.roadmaps, icon: BookOpen },
          { label: 'Sandboxes', val: stats.sandboxProjects, icon: Code2 },
          { label: 'Lessons Done', val: stats.completedLessons, icon: GraduationCap },
          { label: 'Saved Events', val: stats.savedEvents, icon: Calendar },
          { label: 'Reminders', val: stats.reminders, icon: ShieldCheck },
          { label: 'Ideas Saved', val: ideas.length, icon: Lightbulb },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="glass-panel rounded-2xl p-4 space-y-1"
            >
              <div className="flex items-center justify-between text-[#6A528C] dark:text-[#DCD2FF]">
                <span className="text-[11px] font-medium">{item.label}</span>
                <Icon className="w-3.5 h-3.5 text-[#44315F] dark:text-[#B8DFFF]" />
              </div>
              <div className="text-xl font-extrabold font-mono tabular-nums text-[#44315F] dark:text-[#FCFAFF]">
                {item.val}
              </div>
            </div>
          );
        })}
      </div>

      {/* Profile Editor & Security Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-5">
          <h2 className="text-lg font-bold text-[#44315F] dark:text-[#FCFAFF] font-display">Edit Academic Profile & Preferences</h2>

          {profileError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{profileError}</span>
            </div>
          )}
          {profileMessage && (
            <div className="p-3 rounded-xl bg-[#B8DFFF]/35 dark:bg-[#B8DFFF]/15 border border-[#B8DFFF] dark:border-[#B8DFFF]/35 text-xs text-[#44315F] dark:text-[#B8DFFF] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{profileMessage}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="flex items-center justify-between gap-4 p-3 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25">
              <span className="text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">Profile Picture</span>
              <label className="px-3 py-1.5 rounded-xl y2k-chrome-surface text-xs font-bold text-[#44315F] cursor-pointer flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <span>Change Picture</span>
                <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="prof-name" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="prof-year" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                  Academic Year
                </label>
                <select
                  id="prof-year"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value as AcademicYear)}
                  className="w-full px-3 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                >
                  {ACADEMIC_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="prof-college" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                College / University
              </label>
              <input
                id="prof-college"
                type="text"
                required
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="prof-course" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                Course & Department
              </label>
              <input
                id="prof-course"
                type="text"
                required
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="prof-skills" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                  Skills (comma-separated)
                </label>
                <input
                  id="prof-skills"
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="React, Python, C++"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="prof-interests" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                  Learning Interests (comma-separated)
                </label>
                <input
                  id="prof-interests"
                  type="text"
                  value={interestsInput}
                  onChange={(e) => setInterestsInput(e.target.value)}
                  placeholder="AI Agents, Cloud, SIH"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-extrabold disabled:opacity-60 flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{savingProfile ? 'Saving Profile...' : 'Save Profile Changes'}</span>
            </button>
          </form>
        </section>

        {/* Password & Security Panel */}
        <section className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF]" />
            <h2 className="text-lg font-bold text-[#44315F] dark:text-[#FCFAFF] font-display">Account Security & Password</h2>
          </div>

          {!hasPasswordProvider ? (
            <div className="p-4 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs text-[#6A528C] dark:text-[#DCD2FF] space-y-2">
              <p className="font-semibold text-[#44315F] dark:text-[#FCFAFF]">Signed in with Google Authentication</p>
              <p>
                Your account authentication is managed securely by Google OAuth. Your UID (<span className="font-mono">{firebaseUser?.uid.slice(0, 12)}...</span>) enforces strict server-side isolation across all saved projects and study plans.
              </p>
            </div>
          ) : (
            <form onSubmit={handleChangePassword} className="space-y-4">
              {pwError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-300">
                  {pwError}
                </div>
              )}
              {pwMessage && (
                <div className="p-3 rounded-xl bg-[#B8DFFF]/35 dark:bg-[#B8DFFF]/15 border border-[#B8DFFF] dark:border-[#B8DFFF]/35 text-xs text-[#44315F] dark:text-[#B8DFFF]">
                  {pwMessage}
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="sec-cur-pw" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                  Current Password
                </label>
                <input
                  id="sec-cur-pw"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="sec-new-pw" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                  New Password
                </label>
                <input
                  id="sec-new-pw"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="sec-conf-pw" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                  Confirm New Password
                </label>
                <input
                  id="sec-conf-pw"
                  type="password"
                  required
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
                />
              </div>

              <button
                type="submit"
                disabled={savingPw}
                className="w-full py-2.5 px-4 rounded-xl y2k-chrome-surface text-[#44315F] text-xs font-extrabold cursor-pointer disabled:opacity-60"
              >
                {savingPw ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          )}
        </section>
      </div>

      {/* Personal Hackathon Project Ideas Notebook */}
      <section className="glass-panel rounded-3xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#44315F] dark:text-[#FCFAFF] font-display">Personal Hackathon Project Ideas</h2>
            <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85">
              Private brainstorm notes synced strictly to your verified student account.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddIdea} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            value={ideaTitle}
            onChange={(e) => setIdeaTitle(e.target.value)}
            placeholder="Project idea title"
            required
            className="md:col-span-3 px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
          />
          <input
            type="text"
            value={ideaStack}
            onChange={(e) => setIdeaStack(e.target.value)}
            placeholder="Tech stack (e.g. React, Firebase, Gemini)"
            className="md:col-span-3 px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
          />
          <input
            type="text"
            value={ideaDesc}
            onChange={(e) => setIdeaDesc(e.target.value)}
            placeholder="Problem statement & core idea..."
            required
            className="md:col-span-4 px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:border-[#B8DFFF]"
          />
          <button
            type="submit"
            disabled={savingIdea}
            className="md:col-span-2 py-2 px-4 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span>Save Idea</span>
          </button>
        </form>

        {ideas.length === 0 ? (
          <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/80 py-3">
            No saved project ideas yet. Add your first hackathon concept above!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ideas.map((idea) => (
              <div
                key={idea.id}
                className="p-4 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#44315F] dark:text-[#FCFAFF] font-display">{idea.title}</h3>
                  <button
                    type="button"
                    onClick={() => void handleDeleteIdea(idea.id)}
                    aria-label="Delete project idea"
                    className="text-[#6A528C] dark:text-[#DCD2FF] hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {idea.techStack && (
                  <div className="text-[11px] font-mono text-[#44315F] dark:text-[#FFF0A8] font-bold">{idea.techStack}</div>
                )}
                <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]/85 leading-relaxed">{idea.description}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
