export const ACADEMIC_YEARS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Postgraduate',
  'PhD / Research',
  'Graduate',
] as const;

export type AcademicYear = (typeof ACADEMIC_YEARS)[number];

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export function validateEmail(email: string): string | null {
  const clean = email.trim();
  if (!clean) return 'Email address is required.';
  if (clean.length > 254) return 'Email address cannot exceed 254 characters.';
  if (!EMAIL_REGEX.test(clean)) return 'Please enter a valid email address.';
  return null;
}

export interface PasswordStrengthResult {
  score: number; // 0 to 4
  label: 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
  error: string | null;
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const passed = Object.values(checks).filter(Boolean).length;
  const score = passed <= 2 ? 1 : passed === 3 ? 2 : passed === 4 ? 3 : 4;
  const label: PasswordStrengthResult['label'] =
    score === 1 ? 'Weak' : score === 2 ? 'Fair' : score === 3 ? 'Good' : 'Strong';

  let error: string | null = null;
  if (!password) {
    error = 'Password is required.';
  } else if (!checks.minLength) {
    error = 'Password must be at least 8 characters long.';
  } else if (!checks.hasUpper || !checks.hasLower) {
    error = 'Password must include both uppercase and lowercase letters.';
  } else if (!checks.hasNumber) {
    error = 'Password must include at least one number.';
  } else if (!checks.hasSpecial) {
    error = 'Password must include at least one special character (e.g. !@#$%).';
  }

  return { score, label, checks, error };
}

export function sanitizeText(value: string, maxLength: number): string {
  return String(value || '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function parseTagList(input: string, maxItems = 25, maxItemLen = 80): string[] {
  const parts = input
    .split(',')
    .map((item) => sanitizeText(item, maxItemLen))
    .filter(Boolean);
  return Array.from(new Set(parts)).slice(0, maxItems);
}

export function validateRegistrationFields(fields: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  college: string;
  course: string;
  academicYear: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};

  const fullName = sanitizeText(fields.fullName, 100);
  if (fullName.length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  const emailErr = validateEmail(fields.email);
  if (emailErr) errors.email = emailErr;

  const pw = evaluatePasswordStrength(fields.password);
  if (pw.error) errors.password = pw.error;

  if (fields.password !== fields.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  const college = sanitizeText(fields.college, 160);
  if (college.length < 2) {
    errors.college = 'Please enter your college or university name.';
  }

  const course = sanitizeText(fields.course, 120);
  if (course.length < 2) {
    errors.course = 'Please enter your course or department (e.g., B.Tech CSE).';
  }

  if (!ACADEMIC_YEARS.includes(fields.academicYear as AcademicYear)) {
    errors.academicYear = 'Please select a valid academic year.';
  }

  return errors;
}

export function mapFirebaseAuthError(error: unknown): { message: string; code: string } {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: string }).code)
      : '';
  const rawMessage = error instanceof Error ? error.message : String(error ?? '');

  if (code === 'auth/operation-not-allowed' || rawMessage.includes('PASSWORD_LOGIN_DISABLED')) {
    return {
      code: 'auth/operation-not-allowed',
      message:
        'Email/Password sign-in is not yet enabled in Firebase Console for this project. Please enable it under Authentication -> Sign-in method, or use Google Sign-In below.',
    };
  }
  if (code === 'auth/email-already-in-use') {
    return {
      code,
      message: 'An account with this email address already exists. Please log in or reset your password.',
    };
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return {
      code,
      message: 'Invalid email address or password. Please check your credentials and try again.',
    };
  }
  if (code === 'auth/too-many-requests') {
    return {
      code,
      message: 'Too many failed attempts. Please wait a few minutes before trying again.',
    };
  }
  if (code === 'auth/weak-password') {
    return {
      code,
      message: 'Password is too weak. Use at least 8 characters with uppercase, lowercase, number, and symbol.',
    };
  }
  if (code === 'auth/popup-closed-by-user') {
    return {
      code,
      message: 'Google Sign-In popup was closed before completing authentication.',
    };
  }
  if (code === 'auth/popup-blocked') {
    return {
      code,
      message: 'Popup was blocked by your browser. Please allow popups for this site and retry.',
    };
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return {
      code,
      message:
        'An account already exists with this email using a different sign-in method. Please log in with that provider.',
    };
  }
  if (code === 'auth/expired-action-code' || code === 'auth/invalid-action-code') {
    return {
      code,
      message: 'This verification or password reset link has expired or already been used. Please request a new link.',
    };
  }
  if (code === 'auth/requires-recent-login') {
    return {
      code,
      message: 'For your security, please re-enter your current password before making this change.',
    };
  }
  if (code === 'auth/network-request-failed') {
    return {
      code,
      message: 'Network error while connecting to authentication service. Check your connection and try again.',
    };
  }

  return {
    code: code || 'auth/unknown',
    message: rawMessage || 'Authentication failed. Please try again.',
  };
}
