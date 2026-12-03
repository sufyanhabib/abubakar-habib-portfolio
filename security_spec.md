# Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **Default-Deny Baseline**: Every path not explicitly matched is denied for both read and write (`match /{document=**} { allow read, write: if false; }`).
2. **Verified Identity Mandate**: All write operations require `request.auth != null && request.auth.token.email_verified == true`. Unverified emails (including spoofed admin emails where `email_verified == false`) are rejected.
3. **PII Isolation (`/users/{userId}`)**: User profiles store private PII (`email`, `displayName`, `photoURL`). Single-document reads (`get`) are restricted strictly to `isOwner(userId)` or `isAdmin()`. Collection listing (`list`) is completely disabled on `/users`.
4. **No Self-Assigned Privileges (`/admins/{adminId}` & `/users/{userId}`)**: Clients cannot create, update, or delete `/admins/{adminId}`, nor inject `role`/`isAdmin` shadow keys into `/users/{userId}`.
5. **Relational Integrity (`/contactMessages/{messageId}`)**: A contact message cannot be created unless the sender's `/users/{senderUid}` profile exists (`exists()`), `senderUid == request.auth.uid`, `senderEmail == request.auth.token.email`, and initial `status == 'new'`.
6. **Temporal Integrity & Immutability**: `createdAt` and `updatedAt` must equal `request.time` on creation. On update, `createdAt`, `senderUid`, and `senderEmail` are strictly immutable, and `updatedAt` must equal `request.time`.
7. **Tiered Updates & Terminal State Locking**:
   - **Sender (Tier 2)**: May only update `message`, `senderName`, and `updatedAt` while `existing().status == 'new'` and `incoming().status == 'new'`.
   - **Admin (Tier 1)**: May update `status` and `updatedAt` across `'new'`, `'read'`, `'archived'`. Once `status == 'archived'`, non-admins are permanently locked out of updates.
8. **Secure List Queries**: `allow list` on `/contactMessages` performs zero `get()`/`exists()` calls and explicitly checks `resource.data.senderUid == request.auth.uid || isBootstrapAdmin()`.
9. **Path & Volumetric Bounds**: All document IDs (`userId`, `messageId`, `adminId`) must satisfy `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars). Every string field enforces exact `minLength`/`maxLength` synced with `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Attack Payloads

1. **DD-01 (Unauthenticated Write)**: Anonymous/unauthenticated `create` on `/contactMessages/msg-01`.
2. **DD-02 (Email Spoofing Attack)**: User with `email: "sufyanhabib80@gmail.com"` and `email_verified: false` attempts to `list` `/contactMessages`.
3. **DD-03 (Shadow Field / Privilege Escalation on User)**: Verified user creates `/users/{uid}` with ghost field `isAdmin: true` or `role: "admin"`.
4. **DD-04 (Direct Admin Registry Tampering)**: Verified user attempts `create` on `/admins/{uid}`.
5. **DD-05 (Cross-User PII Read)**: Verified User B attempts `get` on `/users/user-a`.
6. **DD-06 (Identity Spoofing on ContactMessage)**: Verified User A creates `/contactMessages/msg-02` with `senderUid: "user-b"`.
7. **DD-07 (Orphaned ContactMessage Write)**: Verified User A creates `/contactMessages/msg-03` before `/users/user-a` exists.
8. **DD-08 (State Shortcutting on Create)**: Verified User A creates `/contactMessages/msg-04` with `status: "archived"`.
9. **DD-09 (Client Timestamp Forgery)**: Verified User A creates `/contactMessages/msg-05` with a client-forged past timestamp instead of `serverTimestamp()`.
10. **DD-10 (Value Poisoning on Allowed Update Field)**: Admin attempts to update `/contactMessages/msg-01` setting `status: 12345` or a 5,000-char string.
11. **DD-11 (Sender Terminal State / Status Escalation)**: Sender attempts to update their own message's `status` from `'new'` to `'archived'` or edit an `'archived'` message.
12. **DD-12 (Resource Poisoning / Oversized ID & Message)**: Verified user attempts to create `/contactMessages/{200-char-invalid-id$!}` or a `message` exceeding 2,000 characters.
