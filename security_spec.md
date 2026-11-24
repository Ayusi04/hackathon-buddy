# Security Specification — Hackathon Buddy Auth & Firestore

## 1. Data Invariants
1. **Identity & Ownership**: Every user profile (`/users/{userId}`), private account record (`/users/{userId}/private/{docId}`), and personal workspace document (`/users/{userId}/conversations|roadmaps|sandboxProjects|bugHistory|reminders|projectIdeas|workspace/...`) belongs exclusively to `request.auth.uid == userId`, with `ownerId == request.auth.uid` (or `uid == request.auth.uid`) verified on create and immutable on update.
2. **Email Verification Enforcement**: Every read/write on user workspace subcollections, profile updates, showcase submissions, and backend AI/sandbox routes strictly requires `request.auth.token.email_verified == true`.
3. **Role Integrity (Anti-Privilege-Escalation)**: Client registration can ONLY create `/users/{userId}` with `role == 'STUDENT'`. Users cannot self-assign `role: 'ADMIN'` or create/modify `/admins/{userId}`. Admin checks use `exists(/databases/$(database)/documents/admins/$(request.auth.uid))` or the runtime bootstrapped verified admin email (`ayusisharma04092008@gmail.com` with `email_verified == true`).
4. **PII Isolation**: Email addresses and account settings live inside `/users/{userId}/private/{docId}` and are strictly readable/writable only by `isOwner(userId)` or `isAdmin()`.
5. **Temporal Integrity & Immutability**: `createdAt` and `updatedAt` must equal `request.time` on creation; `createdAt`, `uid`, `ownerId`, and `role` remain immutable on update (`updatedAt == request.time`).
6. **ID & Resource Exhaustion Guards**: Every document ID (`userId`, `convId`, `roadmapId`, `projectId`, `bugId`, `reminderId`, `ideaId`, `itemId`) must pass `^[a-zA-Z0-9_-]+$` and `<= 128` chars, and every string/list checks explicit `.size()` bounds.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Privilege Escalation on Signup**: `POST /users/{uid}` with `{ uid, fullName: "Bob", ..., role: "ADMIN" }` -> `PERMISSION_DENIED`.
2. **Role Mutation on Profile Update**: `PATCH /users/{uid}` changing `role` from `"STUDENT"` to `"ADMIN"` -> `PERMISSION_DENIED`.
3. **Cross-User Read (IDOR)**: User B reading `/users/{userA}/conversations/{id}` or `/users/{userA}/private/account` -> `PERMISSION_DENIED`.
4. **Cross-User Write / Hijack**: User B creating `/users/{userA}/roadmaps/{id}` even with `ownerId: userB` -> `PERMISSION_DENIED`.
5. **OwnerId Spoofing**: User A creating `/users/{userA}/sandboxProjects/{id}` with `ownerId: userB` -> `PERMISSION_DENIED`.
6. **Unverified Email Bypass**: User with `email_verified: false` attempting to create `/users/{uid}/roadmaps/{id}` -> `PERMISSION_DENIED`.
7. **Shadow Field Injection**: Updating `/users/{uid}` with an unlisted key `isVerifiedAdmin: true` -> `PERMISSION_DENIED` (`hasOnly` / `affectedKeys().hasOnly` rejects it).
8. **Admin Marker Forgery**: Student attempting to write `/admins/{uid}` -> `PERMISSION_DENIED`.
9. **Resource Exhaustion / Oversized ID**: Writing `/users/{uid}/conversations/{1500_char_id}` or `title` > 200 chars -> `PERMISSION_DENIED`.
10. **Timestamp Spoofing**: Creating `/users/{uid}/projectIdeas/{id}` with backdated `createdAt` (`createdAt != request.time`) -> `PERMISSION_DENIED`.
11. **Admin Content Modification by Student**: Student attempting `POST` or `DELETE` on `/platformContent/{itemId}` -> `PERMISSION_DENIED`.
12. **Blanket List Scraping**: Unauthenticated or cross-user `list` query on `/users` or `/users/{otherUid}/reminders` -> `PERMISSION_DENIED`.
