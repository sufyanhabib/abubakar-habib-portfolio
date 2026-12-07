# Firestore Security Specification (Production Hardening)

## 1. Production Security Model & Data Invariants

1. **Default-Deny Baseline**: The first rule block inside `match /databases/{database}/documents` is `match /{document=**} { allow read, write: if false; }`. Any unmatched path is denied for both reads and writes.
2. **Verified Identity & Admin Gate**:
   - All authenticated privileged operations require `request.auth != null && request.auth.token.email_verified == true`.
   - `isBootstrapAdmin()` verifies `email_verified == true` and `email == 'sufyanhabib80@gmail.com'` with zero DB reads (safe for `allow list` rules).
   - `isAdmin()` combines `isBootstrapAdmin()` with `exists(/databases/$(database)/documents/admins/$(request.auth.uid))`.
3. **PII Isolation (`/users/{userId}`) & Admin Registry (`/admins/{adminId}`)**:
   - `/users/{userId}` single-document reads (`get`) are restricted to `isOwner(userId)` or `isAdmin()`. Collection `list` is forbidden (`allow list: if false;`).
   - Users may only update `displayName`, `photoURL`, and `updatedAt`; `uid`, `email`, and `createdAt` are immutable, and shadow privilege keys (`role`, `isAdmin`) are blocked by `hasOnly()`.
   - `/admins/{adminId}` allows self-`get` only (`request.auth.uid == adminId`); `list`, `create`, `update`, and `delete` are completely disabled for clients.
4. **Zero-Login Public Contact Inquiries (`/contactMessages/{messageId}`)**:
   - Public visitors may `create` a contact inquiry without signing in, subject to strict schema validation (`isValidContactMessage`), string bounds (`senderName` 2..100, `senderEmail` valid email 3..254, `message` 10..2000), initial `status == 'new'`, optional `senderUid` matching `request.auth.uid` (only if verified), and server timestamps (`createdAt == request.time && updatedAt == request.time`).
   - Reading (`get`), listing (`list` via `isBootstrapAdmin()`), status triage (`update` restricted to `['status', 'updatedAt']` with immutable sender/message/createdAt fields), and `delete` are strictly admin-only.
5. **Public Aggregate Engagement Counters (`/articleStats/{articleId}`)**:
   - Public `get` (with `isValidId`) and `list` are enabled for live view, like, and unique-reader counts.
   - Public `create` permits only initial bootstrap (`views == 1, likesCount == 0` or `views == 0, likesCount == 1` with optional `uniqueLikers <= 1`) and `updatedAt == request.time`.
   - Public `update` uses an action-based allowlist permitting strictly `+1` increments:
     - **Action 1**: `views` `+1` only (`affectedKeys().hasOnly(['views', 'updatedAt'])`).
     - **Action 2a**: `likesCount` `+1` only (`affectedKeys().hasOnly(['likesCount', 'updatedAt'])`).
     - **Action 2b**: `likesCount` `+1` and `uniqueLikers` `+1` (or initialized to `1`) (`affectedKeys().hasOnly(['likesCount', 'uniqueLikers', 'updatedAt'])`).
   - Arbitrary overwrites, multi-step jumps, negative decrements, and shadow fields are rejected. Counter repair and document deletion are restricted to `isAdmin()`.
6. **Locked Legacy Collections**:
   - Unused legacy collections `/articleLikes/{likeId}`, `/userBookmarks/{bookmarkId}`, and `/articleComments/{commentId}` are explicitly locked with `allow read, write: if false;`.
7. **Admin-Only CMS Collections (`/projects/{projectId}` & `/articles/{articleId}`)**:
   - Public `get` and `list` queries are restricted to `status == 'published'`. Draft documents (`status == 'draft'`) are readable only by admins (`isAdmin()` for `get`, `isBootstrapAdmin()` for `list`).
   - All `create`, `update`, and `delete` operations require `isVerifiedUser() && isAdmin()`, strict schema/array/string bounds (`isValidProject` / `isValidArticle`), immutable `createdAt`, `updatedAt == request.time`, and explicit `affectedKeys().hasOnly(...)` allowlists.
8. **Path & Volumetric Bounds**:
   - All single-document path IDs must satisfy `isValidId()` (`^[a-zA-Z0-9_\-]+$`, 1..128 chars). Every string, integer, and list field enforces explicit bounds synced with `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Attack Payloads

1. **DD-01 (Unauthenticated Inbox Scraping)**: Anonymous or non-admin user attempts `get` or `list` on `/contactMessages`.
2. **DD-02 (Email Spoofing Attack)**: User with `email: "sufyanhabib80@gmail.com"` and `email_verified: false` attempts to `list` `/contactMessages`, `/projects`, or `/articles` drafts.
3. **DD-03 (Shadow Field / Privilege Escalation on User)**: Verified user creates `/users/{uid}` with ghost field `isAdmin: true` or `role: "admin"`.
4. **DD-04 (Direct Admin Registry Tampering)**: Verified user attempts `create` or `update` on `/admins/{uid}`.
5. **DD-05 (Cross-User PII Read)**: Verified User B attempts `get` on `/users/user-a` or `list` on `/users`.
6. **DD-06 (ContactMessage Spoofed `senderUid` or Initial Status)**: Public visitor submits `/contactMessages/msg-01` with `senderUid: "someone-else"` or `status: "archived"`.
7. **DD-07 (Client Timestamp Forgery)**: Visitor or user writes a client-forged past timestamp instead of `serverTimestamp()` for `createdAt` or `updatedAt`.
8. **DD-08 (Counter Inflation / Decrement Attack)**: Public visitor attempts to update `/articleStats/ccna-ch1` with `likesCount: existing + 50`, `likesCount: existing - 1`, or `uniqueLikers: existing + 5`.
9. **DD-09 (Locked Legacy Collection Access)**: Any user (including signed-in users) attempts `read` or `write` on `/articleLikes/{id}`, `/userBookmarks/{id}`, or `/articleComments/{id}`.
10. **DD-10 (Public Draft Leakage on CMS)**: Public visitor queries `/projects` or `/articles` with `where("status", "==", "draft")` or `get`s a draft document ID.
11. **DD-11 (Non-Admin CMS Write or Value Poisoning)**: Non-admin user attempts to `create`/`update` `/projects/{id}` or `/articles/{id}`, or admin attempts to write invalid field types or shadow keys.
12. **DD-12 (Resource Poisoning / Oversized ID & Payload)**: Attacker attempts to create `/contactMessages/{200-char-invalid-id$!}` or submit a `message` exceeding 2,000 characters.

## 3. Emulator verification

The executable rules suite is `firestore.rules.test.ts`. Run it with `npm run test:rules`; the script starts the Firestore Emulator for the test run.
