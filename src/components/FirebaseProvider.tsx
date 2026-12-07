import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, type FieldValue, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  auth,
  BLUEPRINT_LIMITS,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '@/firebase';

interface FirebaseContextValue {
  user: User | null;
  isAuthReady: boolean;
  isProfileReady: boolean;
  isAdmin: boolean;
  authLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  ensureUserProfile: (targetUser?: User | null) => Promise<boolean>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

function sanitizeDisplayName(user: User): string {
  const raw = (user.displayName || user.email?.split('@')[0] || 'User').trim();
  const bounded = raw.slice(0, BLUEPRINT_LIMITS.userProfile.displayNameMax);
  return bounded.length >= BLUEPRINT_LIMITS.userProfile.displayNameMin ? bounded : 'User';
}

function sanitizePhotoURL(photoURL: string | null): string | undefined {
  if (!photoURL) return undefined;
  const trimmed = photoURL.trim();
  if (!trimmed || trimmed.length > BLUEPRINT_LIMITS.userProfile.photoURLMax) {
    return undefined;
  }
  return trimmed;
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isProfileReady, setIsProfileReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const ensureUserProfile = useCallback(async (targetUser?: User | null): Promise<boolean> => {
    const activeUser = targetUser ?? auth.currentUser;
    if (!activeUser || !activeUser.email || !activeUser.emailVerified) {
      return false;
    }

    const userPath = `users/${activeUser.uid}`;
    const userRef = doc(db, 'users', activeUser.uid);

    const displayName = sanitizeDisplayName(activeUser);
    const email = activeUser.email.trim().slice(0, BLUEPRINT_LIMITS.email.maxLength);
    const photoURL = sanitizePhotoURL(activeUser.photoURL);

    let existingSnap;
    try {
      existingSnap = await getDoc(userRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, userPath);
    }

    if (!existingSnap.exists()) {
      const createPayload: {
        uid: string;
        displayName: string;
        email: string;
        photoURL?: string;
        createdAt: FieldValue;
        updatedAt: FieldValue;
      } = {
        uid: activeUser.uid,
        displayName,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL) {
        createPayload.photoURL = photoURL;
      }

      try {
        await setDoc(userRef, createPayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, userPath);
      }
    } else {
      const updatePayload: {
        displayName: string;
        photoURL?: string;
        updatedAt: FieldValue;
      } = {
        displayName,
        updatedAt: serverTimestamp(),
      };
      if (photoURL) {
        updatePayload.photoURL = photoURL;
      }

      try {
        await updateDoc(userRef, updatePayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }
    }

    setIsProfileReady(true);
    return true;
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setIsProfileReady(false);
      setAuthError(null);

      if (!nextUser) {
        setIsAdmin(false);
        setIsAuthReady(true);
        return;
      }

      const bootstrapAdmin = Boolean(
        nextUser.emailVerified && nextUser.email === BOOTSTRAP_ADMIN_EMAIL
      );

      let registryAdmin = false;
      if (!bootstrapAdmin && nextUser.emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
          registryAdmin = adminSnap.exists();
        } catch (error) {
          // Fail closed for registry-admin access without exposing user identity or raw errors.
          const errorCode =
            typeof error === 'object' && error !== null && 'code' in error
              ? String((error as { code?: unknown }).code || 'unknown')
              : 'unknown';
          console.warn('Admin registry lookup failed; access remains restricted.', errorCode);
        }
      }

      setIsAdmin(bootstrapAdmin || registryAdmin);

      try {
        await ensureUserProfile(nextUser);
      } catch (error) {
        console.warn('User profile sync failed; protected features remain unavailable.');
      } finally {
        setIsAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, [ensureUserProfile]);

  const signInWithGoogle = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(null);
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Popup was blocked by your browser. Please allow popups and try again.');
      } else {
        setAuthError(error instanceof Error ? error.message : 'Unable to sign in with Google.');
      }
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOut(auth);
      setIsProfileReady(false);
      setIsAdmin(false);
    } catch (error: unknown) {
      setAuthError(error instanceof Error ? error.message : 'Unable to sign out.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        isAuthReady,
        isProfileReady,
        isAdmin,
        authLoading,
        authError,
        signInWithGoogle,
        logout,
        ensureUserProfile,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return ctx;
}
