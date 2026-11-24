import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  evaluatePasswordStrength,
  mapFirebaseAuthError,
  validateEmail,
  validateRegistrationFields,
} from './src/utils/validation';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');

const rules = fs.readFileSync(rulesPath, 'utf-8');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf-8')) as {
  entities: Record<string, unknown>;
  firestore: Record<string, unknown>;
};

// 1. Structural Rule Integrity & Skill Eight Pillars
assert.match(rules, /rules_version\s*=\s*'2'/, 'Must enforce Firestore rules_version = 2');
assert.match(
  rules,
  /match\s+\/\{document=\*\*\}\s*\{\s*allow\s+read,\s*write:\s*if\s+false;\s*\}/,
  'Must start with global default-deny safety net'
);

// Ensure every blueprint collection has a corresponding match block in firestore.rules
for (const collectionPath of Object.keys(blueprint.firestore)) {
  const leafSegment = collectionPath.split('/').filter((s) => !s.startsWith('{')).pop();
  assert.ok(
    leafSegment && rules.includes(`match /${leafSegment}/`),
    `Missing match block for blueprint collection: ${collectionPath}`
  );
}

// 2. Dirty Dozen Security Invariant Verifications
// #1 Privilege escalation on signup (role must stay STUDENT unless server-verified admin)
assert.match(
  rules,
  /\(incoming\(\)\.role\s*==\s*'STUDENT'\s*\|\|\s*isAdmin\(\)\)/,
  'Dirty Dozen #1: Registration must restrict role to STUDENT unless isAdmin()'
);

// #2 Role mutation blocked on user profile update
assert.match(
  rules,
  /incoming\(\)\.role\s*==\s*existing\(\)\.role/,
  'Dirty Dozen #2: Profile updates must forbid changing role'
);

// #3 Cross-user IDOR read blocked on profile & PII private subcollection
assert.match(
  rules,
  /match\s+\/private\/\{docId\}[\s\S]*allow\s+get:\s*if\s*isValidId\(userId\)\s*&&\s*isValidId\(docId\)\s*&&\s*\(isOwner\(userId\)\s*\|\|\s*isAdmin\(\)\)/,
  'Dirty Dozen #3: Private PII must restrict get to owner or admin'
);

// #4 & #5 Cross-user write & ownerId spoofing prevented across all user subcollections
for (const sub of ['workspace', 'conversations', 'roadmaps', 'sandboxProjects', 'bugHistory', 'reminders', 'projectIdeas']) {
  const subSectionIdx = rules.indexOf(`match /${sub}/`);
  assert.ok(subSectionIdx !== -1, `Missing rules for ${sub}`);
  const endIdx = rules.indexOf('allow delete:', subSectionIdx);
  const snippet = rules.slice(subSectionIdx, endIdx !== -1 ? endIdx + 120 : subSectionIdx + 1400);
  assert.match(snippet, /isVerified\(\)/, `Dirty Dozen #6: ${sub} must require email verification`);
  assert.match(snippet, /isOwner\(userId\)/, `Dirty Dozen #4: ${sub} must require path ownership`);
  assert.match(snippet, /incoming\(\)\.ownerId\s*==\s*existing\(\)\.ownerId/, `Dirty Dozen #5: ${sub} must enforce immutable ownerId`);
  assert.match(snippet, /affectedKeys\(\)\.hasOnly\(/, `Dirty Dozen #7: ${sub} must lock updatable keys via affectedKeys().hasOnly`);
}

// #8 Admin marker forgery blocked from clients
assert.match(
  rules,
  /match\s+\/admins\/\{userId\}[\s\S]*allow\s+list:\s*if\s*false;[\s\S]*allow\s+create,\s*update,\s*delete:\s*if\s*false;/,
  'Dirty Dozen #8: /admins/{userId} must block all client writes and lists'
);

// #9 Resource exhaustion / ID poisoning guard
assert.match(
  rules,
  /function\s+isValidId\(id\)\s*\{\s*return\s+id\s+is\s+string\s*&&\s*id\.size\(\)\s*>=\s*1\s*&&\s*id\.size\(\)\s*<=\s*128\s*&&\s*id\.matches/,
  'Dirty Dozen #9: isValidId must enforce length and character regex bounds'
);

// #10 Temporal integrity via server request.time
assert.match(
  rules,
  /incoming\(\)\.createdAt\s*==\s*request\.time/,
  'Dirty Dozen #10: createdAt must match server request.time'
);
assert.match(
  rules,
  /incoming\(\)\.updatedAt\s*==\s*request\.time/,
  'Dirty Dozen #10: updatedAt must match server request.time'
);

// #11 Admin platformContent modifications restricted strictly to isAdmin()
assert.match(
  rules,
  /match\s+\/platformContent\/\{itemId\}[\s\S]*allow\s+create:\s*if\s*isValidId\(itemId\)\s*&&\s*isAdmin\(\)/,
  'Dirty Dozen #11: /platformContent writes must require isAdmin()'
);

// #12 Zero get()/exists() inside any allow list block
const allowListLines = rules.split('\n').filter((line) => line.includes('allow list:'));
assert.ok(allowListLines.length > 0, 'Expected explicit allow list rules');
for (const line of allowListLines) {
  assert.equal(line.includes('get(') || line.includes('exists('), false, `Dirty Dozen #12: No get()/exists() inside allow list: ${line}`);
}

// 3. Frontend Input Validation & Error Mapping Guards
assert.equal(validateEmail('bad-email'), 'Please enter a valid email address.');
assert.equal(validateEmail('student@jadavpuruniversity.in'), null);
assert.ok(evaluatePasswordStrength('weak').error !== null, 'Weak password must fail');
assert.equal(evaluatePasswordStrength('StrongPass1!').error, null, 'Strong password should pass');

const regErrs = validateRegistrationFields({
  fullName: 'A',
  email: 'invalid',
  password: 'StrongPass1!',
  confirmPassword: 'DifferentPass1!',
  college: '',
  course: '',
  academicYear: 'InvalidYear',
});
assert.ok(regErrs.fullName && regErrs.email && regErrs.confirmPassword && regErrs.college && regErrs.course && regErrs.academicYear);

assert.equal(
  mapFirebaseAuthError({ code: 'auth/expired-action-code' }).code,
  'auth/expired-action-code'
);

console.log('✅ All 12 Dirty Dozen security invariants and auth validation checks passed.');
