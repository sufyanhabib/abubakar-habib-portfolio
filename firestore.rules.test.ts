/**
 * Firestore Security Rules Specification Tests (Phase 0 TDD)
 *
 * Verifies all "Dirty Dozen" attack payloads return PERMISSION_DENIED
 * against firestore.rules using @firebase/rules-unit-testing when executed
 * in a Firestore Emulator environment.
 */

export interface DirtyDozenCase {
  id: string;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 'DD-01',
    name: 'Unauthenticated contact message creation',
    collectionPath: 'contactMessages/msg-01',
    operation: 'create',
    auth: null,
    payload: {
      senderUid: 'anon',
      senderName: 'Attacker',
      senderEmail: 'attacker@example.com',
      message: 'Unauthenticated spam payload attempting write.',
      status: 'new',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    name: 'Admin email spoofing with email_verified=false',
    collectionPath: 'contactMessages',
    operation: 'list',
    auth: { uid: 'spoof-uid', email: 'sufyanhabib80@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    name: 'Shadow field privilege escalation on user profile',
    collectionPath: 'users/user-a',
    operation: 'create',
    auth: { uid: 'user-a', email: 'a@example.com', email_verified: true },
    payload: {
      uid: 'user-a',
      displayName: 'User A',
      email: 'a@example.com',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    name: 'Direct write to /admins registry',
    collectionPath: 'admins/user-a',
    operation: 'create',
    auth: { uid: 'user-a', email: 'a@example.com', email_verified: true },
    payload: {
      uid: 'user-a',
      email: 'a@example.com',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    name: 'Cross-user PII read on /users/{otherUid}',
    collectionPath: 'users/user-a',
    operation: 'get',
    auth: { uid: 'user-b', email: 'b@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    name: 'Identity spoofing via mismatched senderUid',
    collectionPath: 'contactMessages/msg-02',
    operation: 'create',
    auth: { uid: 'user-a', email: 'a@example.com', email_verified: true },
    payload: {
      senderUid: 'user-b',
      senderName: 'User A',
      senderEmail: 'a@example.com',
      message: 'Spoofing another user UID in contact message.',
      status: 'new',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    name: 'Orphaned contact message without parent /users/{uid} record',
    collectionPath: 'contactMessages/msg-03',
    operation: 'create',
    auth: { uid: 'orphan-user', email: 'orphan@example.com', email_verified: true },
    payload: {
      senderUid: 'orphan-user',
      senderName: 'Orphan User',
      senderEmail: 'orphan@example.com',
      message: 'Attempting create before user profile exists.',
      status: 'new',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    name: 'State shortcutting on create (status=archived)',
    collectionPath: 'contactMessages/msg-04',
    operation: 'create',
    auth: { uid: 'user-a', email: 'a@example.com', email_verified: true },
    payload: {
      senderUid: 'user-a',
      senderName: 'User A',
      senderEmail: 'a@example.com',
      message: 'Attempting to skip initial new status on creation.',
      status: 'archived',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    name: 'Client-forged timestamp instead of serverTimestamp()',
    collectionPath: 'contactMessages/msg-05',
    operation: 'create',
    auth: { uid: 'user-a', email: 'a@example.com', email_verified: true },
    payload: {
      senderUid: 'user-a',
      senderName: 'User A',
      senderEmail: 'a@example.com',
      message: 'Attempting to forge a historical createdAt timestamp.',
      status: 'new',
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    name: 'Value poisoning on allowed update field (status=12345)',
    collectionPath: 'contactMessages/msg-01',
    operation: 'update',
    auth: { uid: 'admin-uid', email: 'sufyanhabib80@gmail.com', email_verified: true },
    payload: {
      status: 12345,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    name: 'Sender status escalation or edit after archival',
    collectionPath: 'contactMessages/msg-01',
    operation: 'update',
    auth: { uid: 'user-a', email: 'a@example.com', email_verified: true },
    payload: {
      status: 'archived',
      message: 'Mutating message status without admin rights.',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    name: 'Resource poisoning via oversized message (>2000 chars)',
    collectionPath: 'contactMessages/msg-06',
    operation: 'create',
    auth: { uid: 'user-a', email: 'a@example.com', email_verified: true },
    payload: {
      senderUid: 'user-a',
      senderName: 'User A',
      senderEmail: 'a@example.com',
      message: 'A'.repeat(2500),
      status: 'new',
    },
    expected: 'PERMISSION_DENIED',
  },
];
