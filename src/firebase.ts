import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  doc,
  type Firestore,
  type FirestoreSettings,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export const app = initializeApp(firebaseConfig);

// App Check is opt-in until the production web app has a registered
// reCAPTCHA Enterprise key. Enforcement is enabled separately in Firebase Console.
const appCheckSiteKey = import.meta.env.VITE_FIREBASE_APPCHECK_RECAPTCHA_ENTERPRISE_SITE_KEY?.trim();
export const appCheck =
  typeof window !== 'undefined' && appCheckSiteKey
    ? initializeAppCheck(app, {
        provider: new ReCaptchaEnterpriseProvider(appCheckSiteKey),
        isTokenAutoRefreshEnabled: true,
      })
    : null;

function createFirestoreInstance(): Firestore {
  const settings: FirestoreSettings = {
    experimentalForceLongPolling: true,
    experimentalLongPollingOptions: {
      timeoutSeconds: 15,
    },
  };

  try {
    return initializeFirestore(app, settings, firebaseConfig.firestoreDatabaseId);
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreInstance();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const BOOTSTRAP_ADMIN_EMAIL = 'sufyanhabib80@gmail.com';

// Validation constants synced verbatim with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_LIMITS = {
  id: {
    minLength: 1,
    maxLength: 128,
    pattern: /^[a-zA-Z0-9_\-]+$/,
  },
  email: {
    minLength: 3,
    maxLength: 254,
    pattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
  },
  userProfile: {
    displayNameMin: 1,
    displayNameMax: 100,
    photoURLMax: 500,
  },
  contactMessage: {
    senderNameMin: 2,
    senderNameMax: 100,
    messageMin: 10,
    messageMax: 2000,
    statuses: ['new', 'read', 'archived'] as const,
  },
  articleStats: {
    maxCounter: 100000000,
  },
  articleComment: {
    authorNameMin: 1,
    authorNameMax: 100,
    authorPhotoURLMax: 500,
    contentMin: 2,
    contentMax: 1000,
  },
  project: {
    titleMin: 2,
    titleMax: 120,
    descriptionMin: 5,
    descriptionMax: 1000,
    techStackMaxItems: 20,
    techStackItemMin: 1,
    techStackItemMax: 50,
    urlMax: 500,
    orderMin: 0,
    orderMax: 100000,
    statuses: ['published', 'draft'] as const,
  },
  article: {
    titleMin: 2,
    titleMax: 200,
    categoryMin: 2,
    categoryMax: 60,
    summaryMin: 10,
    summaryMax: 600,
    contentMin: 20,
    contentMax: 50000,
    tagsMaxItems: 15,
    tagMin: 1,
    tagMax: 40,
    readTimeMin: 2,
    readTimeMax: 40,
    statuses: ['published', 'draft'] as const,
  },
} as const;

export type ContactMessageStatus = (typeof BLUEPRINT_LIMITS.contactMessage.statuses)[number];
export type ContentStatus = (typeof BLUEPRINT_LIMITS.project.statuses)[number];

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    isAuthenticated: boolean;
    emailVerified: boolean;
    isAnonymous: boolean;
    providerInfo?: {
      providerId?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errorCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || 'unknown')
      : 'unknown';
  const errInfo: FirestoreErrorInfo = {
    // Avoid logging raw exception messages or user-identifying auth details.
    error: `Firestore operation failed (${errorCode})`,
    authInfo: {
      isAuthenticated: Boolean(auth.currentUser),
      emailVerified: auth.currentUser?.emailVerified ?? false,
      isAnonymous: auth.currentUser?.isAnonymous ?? false,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
        })) || [],
    },
    operationType,
    path,
  };;
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(attempt = 1) {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      if (attempt < 2) {
        setTimeout(() => {
          void testConnection(attempt + 1);
        }, 3000);
        return;
      }
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  setTimeout(() => {
    void testConnection();
  }, 1500);
} else {
  void testConnection();
}
