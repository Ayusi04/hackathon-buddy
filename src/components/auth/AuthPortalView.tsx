import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  ExternalLink,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
  Upload,
  UserPlus,
} from 'lucide-react';
import { CosmicBackdrop } from '../ui/MotionPrimitives';
import { ChromeButterfly, GlossyStar, PastelPlanet } from '../ui/Y2K3DObjects';
import { useAuth } from '../../context/AuthContext';
import {
  ACADEMIC_YEARS,
  AcademicYear,
  evaluatePasswordStrength,
  parseTagList,
  validateEmail,
  validateRegistrationFields,
} from '../../utils/validation';

type AuthViewMode = 'login' | 'register' | 'forgot' | 'reset-action' | 'verify-action';

interface AuthPortalViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

function resizeAvatarToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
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
        if (!ctx) {
          reject(new Error('Canvas unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export function AuthPortalView({ isDark, onToggleTheme }: AuthPortalViewProps) {
  const {
    firebaseUser,
    isAuthenticated,
    isVerified,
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
    logout,
  } = useAuth();

  const [mode, setMode] = useState<AuthViewMode>('login');
  const [oobCode, setOobCode] = useState<string>('');
  const [resetEmailForCode, setResetEmailForCode] = useState<string>('');
  const [checkingActionCode, setCheckingActionCode] = useState(false);

  // Shared banner notifications
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submittingLogin, setSubmittingLogin] = useState(false);
  const [submittingGoogle, setSubmittingGoogle] = useState(false);

  // Registration form state
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [showRegConfirmPw, setShowRegConfirmPw] = useState(false);
  const [regCollege, setRegCollege] = useState('');
  const [regCourse, setRegCourse] = useState('');
  const [regYear, setRegYear] = useState<AcademicYear>('1st Year');
  const [regSkills, setRegSkills] = useState('');
  const [regInterests, setRegInterests] = useState('');
  const [regAvatar, setRegAvatar] = useState('');
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});
  const [submittingRegister, setSubmittingRegister] = useState(false);

  // Forgot & Reset password state
  const [forgotEmail, setForgotEmail] = useState('');
  const [submittingForgot, setSubmittingForgot] = useState(false);
  const [newResetPassword, setNewResetPassword] = useState('');
  const [confirmResetPassword, setConfirmResetPassword] = useState('');
  const [showNewResetPw, setShowNewResetPw] = useState(false);
  const [submittingReset, setSubmittingReset] = useState(false);

  // Verification hold state
  const [checkingVerify, setCheckingVerify] = useState(false);
  const [resendingVerify, setResendingVerify] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  // Detect Firebase email action query params (?mode=resetPassword&oobCode=... or ?mode=verifyEmail&oobCode=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlMode = params.get('mode');
    const code = params.get('oobCode') || '';
    if (!urlMode || !code) return;

    setOobCode(code);
    if (urlMode === 'resetPassword') {
      setMode('reset-action');
      setCheckingActionCode(true);
      verifyResetOobCode(code)
        .then((email) => {
          setResetEmailForCode(email);
          setErrorBanner(null);
        })
        .catch((err) => {
          setErrorBanner(err instanceof Error ? err.message : 'Invalid or expired password reset link.');
        })
        .finally(() => setCheckingActionCode(false));
    } else if (urlMode === 'verifyEmail') {
      setMode('verify-action');
      setCheckingActionCode(true);
      applyEmailVerificationCode(code)
        .then(() => {
          setSuccessBanner('Email verified successfully! You can now sign in to your account.');
          setErrorBanner(null);
        })
        .catch((err) => {
          setErrorBanner(err instanceof Error ? err.message : 'Invalid or expired verification link.');
        })
        .finally(() => setCheckingActionCode(false));
    }
  }, [applyEmailVerificationCode, verifyResetOobCode]);

  const clearUrlActionParams = () => {
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const switchMode = (next: AuthViewMode) => {
    setMode(next);
    setErrorBanner(null);
    setSuccessBanner(null);
    setRegErrors({});
    clearSessionNotice();
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    setSuccessBanner(null);
    clearSessionNotice();

    const emailErr = validateEmail(loginEmail);
    if (emailErr) {
      setErrorBanner(emailErr);
      return;
    }
    if (!loginPassword) {
      setErrorBanner('Please enter your password.');
      return;
    }

    setSubmittingLogin(true);
    try {
      const result = await loginWithEmail(loginEmail, loginPassword, rememberMe);
      if (result.needsVerification) {
        setSuccessBanner('Signed in. Please verify your email address to unlock your dashboard.');
      } else {
        setSuccessBanner('Login successful! Opening your Hackathon Buddy workspace...');
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setSubmittingLogin(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorBanner(null);
    setSuccessBanner(null);
    clearSessionNotice();
    setSubmittingGoogle(true);
    try {
      await loginWithGoogle(rememberMe);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setSubmittingGoogle(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    setSuccessBanner(null);

    const validation = validateRegistrationFields({
      fullName: regFullName,
      email: regEmail,
      password: regPassword,
      confirmPassword: regConfirmPassword,
      college: regCollege,
      course: regCourse,
      academicYear: regYear,
    });
    setRegErrors(validation);
    if (Object.keys(validation).length > 0) {
      setErrorBanner('Please fix the highlighted fields before creating your account.');
      return;
    }

    setSubmittingRegister(true);
    try {
      await registerWithEmail({
        fullName: regFullName.trim(),
        email: regEmail.trim(),
        password: regPassword,
        college: regCollege.trim(),
        course: regCourse.trim(),
        academicYear: regYear,
        avatarUrl: regAvatar,
        skills: parseTagList(regSkills),
        interests: parseTagList(regInterests),
      });
      setSuccessBanner(
        'Student account created! A verification email has been sent to your inbox. Please verify your email before accessing the dashboard.'
      );
      setResendCooldown(30);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmittingRegister(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorBanner('Please select a valid PNG, JPG, or WebP image file.');
      return;
    }
    try {
      const dataUrl = await resizeAvatarToDataUrl(file);
      setRegAvatar(dataUrl);
      setErrorBanner(null);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to process profile picture.');
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    setSuccessBanner(null);

    const emailErr = validateEmail(forgotEmail);
    if (emailErr) {
      setErrorBanner(emailErr);
      return;
    }

    setSubmittingForgot(true);
    try {
      await sendPasswordReset(forgotEmail);
      // Security: always show neutral confirmation regardless of account existence
      setSuccessBanner(
        'If an account matches this email address, a secure password reset link has been sent. Please check your inbox and spam folder.'
      );
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to send reset email.');
    } finally {
      setSubmittingForgot(false);
    }
  };

  const handleCompletePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    setSuccessBanner(null);

    const pwCheck = evaluatePasswordStrength(newResetPassword);
    if (pwCheck.error) {
      setErrorBanner(pwCheck.error);
      return;
    }
    if (newResetPassword !== confirmResetPassword) {
      setErrorBanner('New passwords do not match.');
      return;
    }

    setSubmittingReset(true);
    try {
      await completePasswordReset(oobCode, newResetPassword);
      clearUrlActionParams();
      setSuccessBanner('Your password has been updated. You can now log in with your new password.');
      setMode('login');
      if (resetEmailForCode) setLoginEmail(resetEmailForCode);
      setNewResetPassword('');
      setConfirmResetPassword('');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Password reset link is invalid or expired.');
    } finally {
      setSubmittingReset(false);
    }
  };

  const handleCheckVerified = async () => {
    setErrorBanner(null);
    setSuccessBanner(null);
    setCheckingVerify(true);
    try {
      const verified = await refreshVerificationStatus();
      if (!verified) {
        setErrorBanner('Email is not verified yet. Please click the verification link in your inbox, then check again.');
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to check verification status.');
    } finally {
      setCheckingVerify(false);
    }
  };

  const handleResendVerification = async () => {
    setErrorBanner(null);
    setSuccessBanner(null);
    setResendingVerify(true);
    try {
      await resendVerificationEmail();
      setSuccessBanner('Verification email sent! Please check your inbox and spam folder.');
      setResendCooldown(30);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not resend verification email.');
    } finally {
      setResendingVerify(false);
    }
  };

  const pwStrength = evaluatePasswordStrength(regPassword);
  const resetPwStrength = evaluatePasswordStrength(newResetPassword);

  // Unverified logged-in user gate (blocks dashboard until email verified)
  if (isAuthenticated && !isVerified && firebaseUser) {
    return (
      <div className="min-h-screen relative bg-[#FCFAFF] dark:bg-[#291B3E] text-[#44315F] dark:text-[#FCFAFF] flex flex-col justify-between p-4 sm:p-8 overflow-hidden">
        <CosmicBackdrop />
        <div className="relative z-10 max-w-lg mx-auto w-full my-auto glass-panel-elevated rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl y2k-3d-badge flex items-center justify-center text-[#44315F]">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-[#44315F] dark:text-[#FCFAFF] font-display">Verify Your Email</h1>
                <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]">Account verification required</p>
              </div>
            </div>
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-xl bg-[#DCD2FF]/45 dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[#44315F] dark:text-[#FFF0A8] cursor-pointer"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#FFF0A8]" /> : <Moon className="w-4 h-4 text-[#44315F]" />}
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-[#FFF0A8]/35 dark:bg-[#FFF0A8]/10 border border-[#FFF0A8] dark:border-[#FFF0A8]/35 text-xs text-[#44315F] dark:text-[#FFF0A8] space-y-1.5 leading-relaxed">
            <p className="font-semibold">
              Verification link sent to <span className="font-mono underline">{firebaseUser.email}</span>
            </p>
            <p>
              Unverified accounts cannot access Hackathon Buddy tools, AI Buddy, Study Roadmap, or Sandbox workspaces. Click the verification link in your email, then click below.
            </p>
          </div>

          {errorBanner && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorBanner}</span>
            </div>
          )}
          {successBanner && (
            <div className="p-3 rounded-xl bg-[#B8DFFF]/35 dark:bg-[#B8DFFF]/15 border border-[#B8DFFF] dark:border-[#B8DFFF]/35 text-xs text-[#44315F] dark:text-[#B8DFFF] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successBanner}</span>
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={handleCheckVerified}
              disabled={checkingVerify}
              className="w-full py-2.5 px-4 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-bold disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${checkingVerify ? 'animate-spin' : ''}`} />
              <span>{checkingVerify ? 'Checking Verification Status...' : "I've Verified My Email — Continue"}</span>
            </button>

            <button
              onClick={handleResendVerification}
              disabled={resendingVerify || resendCooldown > 0}
              className="w-full py-2.5 px-4 rounded-xl bg-[#DCD2FF]/35 dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-xs font-semibold text-[#44315F] dark:text-[#FCFAFF] hover:bg-[#B8DFFF]/30 disabled:opacity-50 cursor-pointer"
            >
              {resendingVerify
                ? 'Sending Email...'
                : resendCooldown > 0
                  ? `Resend Verification Email (${resendCooldown}s)`
                  : 'Resend Verification Email'}
            </button>

            <button
              onClick={() => void logout()}
              className="w-full py-2 px-4 rounded-xl text-xs font-semibold text-[#6A528C] hover:text-[#44315F] dark:text-[#DCD2FF] dark:hover:text-[#FCFAFF] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out / Use Different Account</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative bg-[#FCFAFF] dark:bg-[#291B3E] text-[#44315F] dark:text-[#FCFAFF] flex flex-col overflow-x-hidden">
      <CosmicBackdrop />

      {/* Top Bar */}
      <header className="relative z-20 border-b border-[#DCD2FF]/75 dark:border-[#DCD2FF]/20 bg-[#FCFAFF]/85 dark:bg-[#291B3E]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/image_e5aee975.png"
              alt="Hackathon Buddy Logo"
              className="w-9 h-9 rounded-xl object-cover shadow-md shadow-[#44315F]/20 border-2 border-[#DDE0EB] bg-[#FCFAFF]"
            />
            <span className="font-extrabold tracking-tight font-display text-[#44315F] dark:text-[#FCFAFF]">
              HACKATHON <span className="text-[#6A528C] dark:text-[#B8DFFF]">BUDDY</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => switchMode(mode === 'register' ? 'login' : 'register')}
              className="text-xs font-semibold px-3.5 py-1.5 rounded-xl border border-[#DCD2FF] dark:border-[#DCD2FF]/25 bg-[#FCFAFF] dark:bg-[#2D1E45] text-[#44315F] dark:text-[#FCFAFF] hover:border-[#B8DFFF] cursor-pointer whitespace-nowrap"
            >
              {mode === 'register' ? 'Already have an account? Log In' : 'Student Sign Up'}
            </button>
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-xl bg-[#FCFAFF] dark:bg-[#2D1E45] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-[#44315F] dark:text-[#FFF0A8] hover:border-[#B8DFFF] cursor-pointer"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#FFF0A8]" /> : <Moon className="w-4 h-4 text-[#44315F]" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Branding Panel */}
        <section className="lg:col-span-5 relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#DCD2FF]/75 via-[#B8DFFF]/55 to-[#F6C5E8]/70 dark:from-[#44315F] dark:via-[#2D1E45] dark:to-[#44315F]/90 text-[#44315F] dark:text-[#FCFAFF] p-7 sm:p-9 border-2 border-[#FCFAFF]/80 dark:border-[#DCD2FF]/25 shadow-2xl space-y-6">
          <div className="pointer-events-none absolute -top-2 right-4 opacity-85">
            <PastelPlanet className="w-16 h-16" />
          </div>
          <div className="pointer-events-none absolute bottom-3 right-5 opacity-85">
            <ChromeButterfly className="w-10 h-10" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full y2k-chrome-surface text-[11px] font-rounded font-bold text-[#44315F] tracking-wide">
            <GlossyStar className="w-3.5 h-3.5" tone="lemon" />
            <span>Y2K 3D Student Developer Wonderland</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-balance font-display">
            Your Personal Workspace to{' '}
            <span className="text-gradient-animated">
              Learn, Build &amp; Compete.
            </span>
          </h1>
          <p className="text-sm text-[#44315F]/85 dark:text-[#DCD2FF] leading-relaxed">
            Sign in to save your AI Buddy chats, custom Study Roadmaps, Code Sandbox projects, Bug Troubleshooter diagnostics, and West Bengal hackathon reminders across sessions.
          </p>

          <div className="space-y-3 pt-2 text-xs text-[#44315F] dark:text-[#FCFAFF]">
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#FCFAFF]/75 dark:bg-[#291B3E]/65 border border-[#FCFAFF] dark:border-[#DCD2FF]/20 backdrop-blur-md">
              <ShieldCheck className="w-4 h-4 text-[#44315F] dark:text-[#FFF0A8] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Protected Per-Student Data</div>
                <div className="text-[#6A528C] dark:text-[#DCD2FF] mt-0.5">
                  Verified accounts, Firestore ownership rules, and server-verified sessions isolate every student workspace.
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#FCFAFF]/75 dark:bg-[#291B3E]/65 border border-[#FCFAFF] dark:border-[#DCD2FF]/20 backdrop-blur-md">
              <Sparkles className="w-4 h-4 text-[#44315F] dark:text-[#B8DFFF] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Instant Cloud Sync</div>
                <div className="text-[#6A528C] dark:text-[#DCD2FF] mt-0.5">
                  Log out and return from any device—your saved projects, roadmaps, and event bookmarks restore automatically.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Auth Card */}
        <section className="lg:col-span-7 glass-panel-elevated rounded-3xl p-6 sm:p-8 space-y-5">
          {/* Provider configuration notice when Email/Password is disabled in Firebase Console */}
          {providerStatus && !providerStatus.emailPasswordEnabled && (mode === 'login' || mode === 'register' || mode === 'forgot') && (
            <div className="p-3.5 rounded-2xl bg-[#FFF0A8]/35 dark:bg-[#FFF0A8]/10 border border-[#FFF0A8] dark:border-[#FFF0A8]/35 text-xs text-[#44315F] dark:text-[#FFF0A8] space-y-1.5">
              <div className="font-bold flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Firebase Email/Password Provider Needs Console Activation</span>
              </div>
              <p className="leading-relaxed">
                Google Sign-In is live and ready. To also enable Email/Password sign-up, verification emails, and password resets on project{' '}
                <span className="font-mono font-semibold">{providerStatus.projectId}</span>, toggle on <strong>Email/Password</strong> in Firebase Authentication.
              </p>
              <a
                href={providerStatus.consoleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold underline hover:opacity-80"
              >
                <span>Open Firebase Sign-in Providers</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}

          {sessionNotice && (
            <div className="p-3 rounded-xl bg-[#FFF0A8]/35 dark:bg-[#FFF0A8]/10 border border-[#FFF0A8] dark:border-[#FFF0A8]/35 text-xs text-[#44315F] dark:text-[#FFF0A8] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{sessionNotice}</span>
            </div>
          )}

          {errorBanner && (
            <div role="alert" className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorBanner}</span>
            </div>
          )}

          {successBanner && (
            <div role="status" className="p-3 rounded-xl bg-[#B8DFFF]/35 dark:bg-[#B8DFFF]/15 border border-[#B8DFFF] dark:border-[#B8DFFF]/35 text-xs text-[#44315F] dark:text-[#B8DFFF] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successBanner}</span>
            </div>
          )}

          {/* MODE 1: LOGIN */}
          {mode === 'login' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] font-display">Welcome Back</h2>
                <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF] mt-1">
                  Sign in to access your Hackathon Buddy student dashboard.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={submittingGoogle || submittingLogin}
                className="w-full py-2.5 px-4 rounded-xl y2k-chrome-surface text-xs font-bold text-[#44315F] flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 transition-all hover:brightness-105"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12S6.7 21.6 12 21.6c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.3H12z" />
                </svg>
                <span>{submittingGoogle ? 'Connecting to Google...' : 'Continue with Google'}</span>
              </button>

              <div className="flex items-center gap-3 text-[11px] text-[#6A528C] dark:text-[#DCD2FF]">
                <div className="h-px flex-1 bg-[#DCD2FF] dark:bg-[#DCD2FF]/20" />
                <span>or sign in with email</span>
                <div className="h-px flex-1 bg-[#DCD2FF] dark:bg-[#DCD2FF]/20" />
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
                <div className="space-y-1.5">
                  <label htmlFor="login-email" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="student@college.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:ring-2 focus:ring-[#B8DFFF]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="login-password" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-semibold text-[#44315F] dark:text-[#FFF0A8] hover:underline cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showLoginPw ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-3.5 py-2.5 pr-11 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm text-[#44315F] dark:text-[#FCFAFF] focus:outline-none focus:ring-2 focus:ring-[#B8DFFF]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPw(!showLoginPw)}
                      aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6A528C] dark:text-[#DCD2FF] hover:text-[#44315F] dark:hover:text-[#FCFAFF] cursor-pointer"
                    >
                      {showLoginPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-xs text-[#6A528C] dark:text-[#DCD2FF] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-[#DCD2FF] dark:border-[#DCD2FF]/30 text-[#44315F] focus:ring-[#B8DFFF]"
                    />
                    <span>Remember Me across browser restarts</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submittingLogin || submittingGoogle}
                  className="w-full py-2.5 px-4 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-bold disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>{submittingLogin ? 'Signing In...' : 'Log In'}</span>
                </button>
              </form>

              <p className="text-center text-xs text-[#6A528C] dark:text-[#DCD2FF]">
                New to Hackathon Buddy?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="font-bold text-[#44315F] dark:text-[#FFF0A8] hover:underline cursor-pointer"
                >
                  Create a Student Account
                </button>
              </p>
            </div>
          )}

          {/* MODE 2: STUDENT REGISTRATION */}
          {mode === 'register' && (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] font-display">Student Registration</h2>
                  <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF] mt-1">
                    Create your personal developer profile to sync projects and progress.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={submittingGoogle || submittingRegister}
                  className="px-3 py-2 rounded-xl border border-[#DCD2FF] dark:border-[#DCD2FF]/30 bg-[#FCFAFF] dark:bg-[#291B3E] text-xs font-semibold hover:border-[#B8DFFF] flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <span>Sign up with Google</span>
                </button>
              </div>

              <form onSubmit={handleRegisterSubmit} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="reg-fullname" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="reg-fullname"
                      type="text"
                      required
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      placeholder="Aarav Roy"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm"
                    />
                    {regErrors.fullName && <p className="text-[11px] text-red-500">{regErrors.fullName}</p>}
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="reg-email" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="aarav@jadavpuruniversity.in"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm"
                    />
                    {regErrors.email && <p className="text-[11px] text-red-500">{regErrors.email}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="reg-password" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                      Password <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showRegPw ? 'text' : 'password'}
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Min 8 chars, mixed + symbol"
                        className="w-full px-3.5 py-2 pr-10 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPw(!showRegPw)}
                        aria-label={showRegPw ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6A528C] dark:text-[#DCD2FF] cursor-pointer"
                      >
                        {showRegPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {regPassword && (
                      <div className="space-y-1 pt-1">
                        <div className="flex gap-1">
                          {[1, 2, 3, 4].map((step) => (
                            <div
                              key={step}
                              className={`h-1 flex-1 rounded-full ${
                                pwStrength.score >= step
                                  ? pwStrength.score <= 2
                                    ? 'bg-[#FFF0A8]'
                                    : pwStrength.score === 3
                                      ? 'bg-[#B8DFFF]'
                                      : 'bg-[#F6C5E8]'
                                  : 'bg-[#DCD2FF] dark:bg-[#291B3E]'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF]">Strength: {pwStrength.label}</p>
                      </div>
                    )}
                    {regErrors.password && <p className="text-[11px] text-red-500">{regErrors.password}</p>}
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="reg-confirm-password" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                      Confirm Password <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="reg-confirm-password"
                        type={showRegConfirmPw ? 'text' : 'password'}
                        required
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full px-3.5 py-2 pr-10 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegConfirmPw(!showRegConfirmPw)}
                        aria-label={showRegConfirmPw ? 'Hide confirm password' : 'Show confirm password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6A528C] dark:text-[#DCD2FF] cursor-pointer"
                      >
                        {showRegConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {regErrors.confirmPassword && <p className="text-[11px] text-red-500">{regErrors.confirmPassword}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2 space-y-1">
                    <label htmlFor="reg-college" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                      College / University Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="reg-college"
                      type="text"
                      required
                      value={regCollege}
                      onChange={(e) => setRegCollege(e.target.value)}
                      placeholder="Jadavpur University / MAKAUT"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm"
                    />
                    {regErrors.college && <p className="text-[11px] text-red-500">{regErrors.college}</p>}
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="reg-year" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                      Academic Year <span className="text-rose-500">*</span>
                    </label>
                    <select
                      id="reg-year"
                      value={regYear}
                      onChange={(e) => setRegYear(e.target.value as AcademicYear)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm"
                    >
                      {ACADEMIC_YEARS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="reg-course" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                    Course / Department <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="reg-course"
                    type="text"
                    required
                    value={regCourse}
                    onChange={(e) => setRegCourse(e.target.value)}
                    placeholder="B.Tech Computer Science & Engineering"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm"
                  />
                  {regErrors.course && <p className="text-[11px] text-red-500">{regErrors.course}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="reg-skills" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                      Skills (optional, comma-separated)
                    </label>
                    <input
                      id="reg-skills"
                      type="text"
                      value={regSkills}
                      onChange={(e) => setRegSkills(e.target.value)}
                      placeholder="React, Python, TypeScript"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="reg-interests" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                      Areas of Interest (optional)
                    </label>
                    <input
                      id="reg-interests"
                      type="text"
                      value={regInterests}
                      onChange={(e) => setRegInterests(e.target.value)}
                      placeholder="AI/ML, Web3, Smart India Hackathon"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 p-3 rounded-2xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25">
                  <div className="flex items-center gap-3">
                    {regAvatar ? (
                      <img src={regAvatar} alt="Avatar preview" className="w-10 h-10 rounded-full object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#DCD2FF] via-[#B8DFFF] to-[#F6C5E8] text-[#44315F] flex items-center justify-center text-xs font-bold">
                        {regFullName ? regFullName.slice(0, 2).toUpperCase() : 'HB'}
                      </div>
                    )}
                    <div className="text-xs">
                      <div className="font-semibold text-[#44315F] dark:text-[#FCFAFF]">Profile Picture (optional)</div>
                      <div className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF]">Square JPG or PNG image</div>
                    </div>
                  </div>
                  <label className="px-3 py-1.5 rounded-xl bg-[#FCFAFF] dark:bg-[#2D1E45] border border-[#DCD2FF] dark:border-[#DCD2FF]/30 text-xs font-semibold cursor-pointer hover:border-[#B8DFFF] flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submittingRegister}
                  className="w-full py-2.5 px-4 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-bold disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{submittingRegister ? 'Creating Student Account...' : 'Create Student Account'}</span>
                </button>
              </form>

              <p className="text-center text-xs text-[#6A528C] dark:text-[#DCD2FF]">
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-bold text-[#44315F] dark:text-[#FFF0A8] hover:underline cursor-pointer"
                >
                  Sign In
                </button>
              </p>
            </div>
          )}

          {/* MODE 3: FORGOT PASSWORD */}
          {mode === 'forgot' && (
            <div className="space-y-5">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6A528C] hover:text-[#44315F] dark:text-[#DCD2FF] dark:hover:text-[#FCFAFF] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Log In</span>
              </button>

              <div>
                <h2 className="text-2xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] font-display">Reset Your Password</h2>
                <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF] mt-1">
                  Enter your registered email address and we will send you a time-limited reset link.
                </p>
              </div>

              <form onSubmit={handleForgotSubmit} className="space-y-4" noValidate>
                <div className="space-y-1.5">
                  <label htmlFor="forgot-email" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                    Registered Email Address
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="student@college.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingForgot}
                  className="w-full py-2.5 px-4 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-bold disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{submittingForgot ? 'Sending Reset Link...' : 'Send Password Reset Link'}</span>
                </button>
              </form>
            </div>
          )}

          {/* MODE 4: RESET PASSWORD ACTION LINK HANDLER */}
          {mode === 'reset-action' && (
            <div className="space-y-5">
              <button
                type="button"
                onClick={() => {
                  clearUrlActionParams();
                  switchMode('login');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6A528C] hover:text-[#44315F] dark:text-[#DCD2FF] dark:hover:text-[#FCFAFF] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Log In</span>
              </button>

              <div>
                <h2 className="text-2xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] font-display">Create New Password</h2>
                {resetEmailForCode && (
                  <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF] mt-1">
                    Resetting password for <span className="font-mono font-semibold">{resetEmailForCode}</span>
                  </p>
                )}
              </div>

              {checkingActionCode ? (
                <div className="py-8 text-center text-xs text-[#6A528C] dark:text-[#DCD2FF]">Validating secure reset link...</div>
              ) : errorBanner && !resetEmailForCode ? (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      clearUrlActionParams();
                      switchMode('forgot');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#44315F] text-[#FCFAFF] text-xs font-semibold cursor-pointer"
                  >
                    Request a New Reset Link
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCompletePasswordReset} className="space-y-4" noValidate>
                  <div className="space-y-1.5">
                    <label htmlFor="reset-new-pw" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        id="reset-new-pw"
                        type={showNewResetPw ? 'text' : 'password'}
                        required
                        value={newResetPassword}
                        onChange={(e) => setNewResetPassword(e.target.value)}
                        placeholder="Min 8 chars, mixed case, number & symbol"
                        className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewResetPw(!showNewResetPw)}
                        aria-label={showNewResetPw ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6A528C] dark:text-[#DCD2FF] cursor-pointer"
                      >
                        {showNewResetPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {newResetPassword && (
                      <p className="text-[11px] text-[#6A528C] dark:text-[#DCD2FF]">Strength: {resetPwStrength.label}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="reset-confirm-pw" className="block text-xs font-semibold text-[#44315F] dark:text-[#DCD2FF]">
                      Confirm New Password
                    </label>
                    <input
                      id="reset-confirm-pw"
                      type="password"
                      required
                      value={confirmResetPassword}
                      onChange={(e) => setConfirmResetPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FCFAFF] dark:bg-[#291B3E] border border-[#DCD2FF] dark:border-[#DCD2FF]/25 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReset}
                    className="w-full py-2.5 px-4 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-bold disabled:opacity-60 cursor-pointer"
                  >
                    {submittingReset ? 'Updating Password...' : 'Update Password'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* MODE 5: EMAIL VERIFICATION ACTION LINK HANDLER */}
          {mode === 'verify-action' && (
            <div className="space-y-5">
              <h2 className="text-2xl font-extrabold text-[#44315F] dark:text-[#FCFAFF] font-display">Email Verification</h2>
              {checkingActionCode ? (
                <p className="text-xs text-[#6A528C] dark:text-[#DCD2FF]">Verifying your email link...</p>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    clearUrlActionParams();
                    switchMode('login');
                  }}
                  className="px-4 py-2.5 rounded-xl y2k-holographic-btn text-[#44315F] text-xs font-bold cursor-pointer"
                >
                  Continue to Log In
                </button>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
