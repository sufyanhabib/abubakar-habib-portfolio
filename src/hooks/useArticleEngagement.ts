import { useCallback, useEffect, useRef, useState } from "react";
import { signInAnonymously } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  type Timestamp,
  where,
} from "firebase/firestore";
import {
  auth,
  BLUEPRINT_LIMITS,
  db,
  handleFirestoreError,
  OperationType,
} from "@/firebase";
import { useFirebase } from "@/components/FirebaseProvider";

export interface ArticleStatsRecord {
  articleId: string;
  views: number;
  likesCount: number;
  uniqueLikers?: number;
}

export type ArticleStatsMap = Record<string, ArticleStatsRecord>;

export interface ArticleCommentRecord {
  id: string;
  articleId: string;
  authorUid: string;
  authorName: string;
  authorPhotoURL?: string;
  content: string;
  createdAt: Timestamp | null;
}

export interface InlineEngagementError {
  message: string;
  retryAction?: () => void;
}

function isStructuredFirestoreError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  try {
    const parsed = JSON.parse(error.message);
    return Boolean(
      parsed &&
        typeof parsed === "object" &&
        "operationType" in parsed &&
        "authInfo" in parsed
    );
  } catch {
    return false;
  }
}

export function getFriendlyEngagementError(
  error: unknown,
  operationType?: OperationType
): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code || "").toLowerCase()
      : "";

  let rawMessage = error instanceof Error ? error.message : String(error ?? "");
  if (isStructuredFirestoreError(error) && error instanceof Error) {
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed.error) rawMessage = parsed.error;
    } catch {
      // Keep rawMessage
    }
  }
  const normalized = `${code} ${rawMessage}`.toLowerCase();

  if (
    normalized.includes("auth/popup-closed-by-user") ||
    normalized.includes("auth/cancelled-popup-request")
  ) {
    return "Google sign-in was closed before finishing. Try again whenever you're ready.";
  }
  if (normalized.includes("auth/popup-blocked")) {
    return "Your browser blocked the sign-in popup. Please allow popups and retry.";
  }
  if (
    normalized.includes("permission-denied") ||
    normalized.includes("missing or insufficient permissions")
  ) {
    return "You don't have permission for this action. Please refresh and try again.";
  }
  if (
    normalized.includes("unavailable") ||
    normalized.includes("client is offline") ||
    normalized.includes("could not reach cloud firestore") ||
    normalized.includes("network")
  ) {
    return "Unable to reach the server right now. Check your connection and try again.";
  }
  if (
    normalized.includes("resource-exhausted") ||
    normalized.includes("quota exceeded")
  ) {
    return "Service is temporarily at capacity. Please try again shortly.";
  }
  if (normalized.includes("not-found")) {
    return "This item could no longer be found — it may have already been removed.";
  }

  switch (operationType) {
    case OperationType.CREATE:
      return "Couldn't save your update right now. Please try again.";
    case OperationType.UPDATE:
      return "Couldn't update that right now. Please try again.";
    case OperationType.DELETE:
      return "Couldn't delete that item right now. Please try again.";
    case OperationType.LIST:
      return "Couldn't load live data right now. Please try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}

function logFirestoreErrorSafely(
  error: unknown,
  operationType: OperationType,
  path: string
) {
  if (isStructuredFirestoreError(error)) return;
  try {
    handleFirestoreError(error, operationType, path);
  } catch {
    // Structured JSON has been logged to console.error; keep failures localized
  }
}

/**
 * Subscribes to public aggregate view & like counts across all tutorials.
 */
export function useAllArticleStats() {
  const [statsMap, setStatsMap] = useState<ArticleStatsMap>({});

  useEffect(() => {
    const statsRef = collection(db, "articleStats");
    const unsubscribe = onSnapshot(
      statsRef,
      (snapshot) => {
        const next: ArticleStatsMap = {};
        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data();
          const id = String(data.articleId || docSnap.id);
          next[id] = {
            articleId: id,
            views: typeof data.views === "number" ? data.views : 0,
            likesCount: typeof data.likesCount === "number" ? data.likesCount : 0,
            uniqueLikers:
              typeof data.uniqueLikers === "number" ? data.uniqueLikers : 0,
          };
        });
        setStatsMap(next);
      },
      (error) => {
        logFirestoreErrorSafely(error, OperationType.LIST, "articleStats");
      }
    );

    return () => unsubscribe();
  }, []);

  return statsMap;
}

/**
 * Subscribes to the signed-in user's private bookmarks and exposes toggleBookmark.
 */
export function useUserBookmarks() {
  const { user, isAuthReady } = useFirebase();
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(() => new Set());
  const [bookmarkLoadingId, setBookmarkLoadingId] = useState<string | null>(null);
  const [bookmarkError, setBookmarkError] = useState<InlineEngagementError | null>(null);

  useEffect(() => {
    if (!isAuthReady || !user || !user.emailVerified) {
      setBookmarkedIds(new Set());
      setBookmarkError(null);
      return;
    }

    const q = query(
      collection(db, "userBookmarks"),
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const next = new Set<string>();
        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data();
          if (typeof data.articleId === "string") {
            next.add(data.articleId);
          }
        });
        setBookmarkedIds(next);
      },
      (error) => {
        logFirestoreErrorSafely(error, OperationType.LIST, "userBookmarks");
        setBookmarkError({
          message: getFriendlyEngagementError(error, OperationType.LIST),
        });
      }
    );

    return () => unsubscribe();
  }, [isAuthReady, user]);

  const toggleBookmark = useCallback(
    async (articleId: string): Promise<boolean> => {
      if (!user || !user.emailVerified) {
        return false;
      }

      const bookmarkId = `${user.uid}__${articleId}`;
      const path = `userBookmarks/${bookmarkId}`;
      const bookmarkRef = doc(db, "userBookmarks", bookmarkId);
      const isCurrentlyBookmarked = bookmarkedIds.has(articleId);

      setBookmarkLoadingId(articleId);
      setBookmarkError(null);
      try {
        if (isCurrentlyBookmarked) {
          await deleteDoc(bookmarkRef);
        } else {
          await setDoc(bookmarkRef, {
            userId: user.uid,
            articleId,
            createdAt: serverTimestamp(),
          });
        }
        return true;
      } catch (error) {
        const op = isCurrentlyBookmarked ? OperationType.DELETE : OperationType.CREATE;
        logFirestoreErrorSafely(error, op, path);
        setBookmarkError({
          message: getFriendlyEngagementError(error, op),
          retryAction: () => {
            void toggleBookmark(articleId);
          },
        });
        return false;
      } finally {
        setBookmarkLoadingId(null);
      }
    },
    [user, bookmarkedIds]
  );

  return {
    bookmarkedIds,
    bookmarkLoadingId,
    bookmarkError,
    clearBookmarkError: () => setBookmarkError(null),
    toggleBookmark,
  };
}

/**
 * Manages live views (session-guarded), per-user like state + atomic toggle,
 * and real-time comments/Q&A for an active tutorial modal.
 */
export function useTutorialEngagement(articleId: string | null, isOpen: boolean) {
  const { user, isAuthReady, isProfileReady, ensureUserProfile } = useFirebase();

  const [likesGiven, setLikesGiven] = useState(0);
  const [likeBusy, setLikeBusy] = useState(false);
  const [comments, setComments] = useState<ArticleCommentRecord[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);
  const [engagementError, setEngagementError] = useState<InlineEngagementError | null>(null);
  const [commentsRetryCount, setCommentsRetryCount] = useState(0);

  const trackedSessionsRef = useRef<Set<string>>(new Set());

  // 1. Session-guarded view counter increment (+1 once per browser session per article)
  useEffect(() => {
    if (!isOpen || !articleId) return;
    if (!BLUEPRINT_LIMITS.id.pattern.test(articleId)) return;

    const storageKey = `habibstack_viewed_${articleId}`;
    if (trackedSessionsRef.current.has(articleId)) return;
    try {
      if (typeof window !== "undefined" && window.sessionStorage.getItem(storageKey)) {
        trackedSessionsRef.current.add(articleId);
        return;
      }
    } catch {
      // sessionStorage may be unavailable in restricted contexts; fall back to in-memory ref
    }

    trackedSessionsRef.current.add(articleId);
    try {
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(storageKey, "1");
      }
    } catch {
      // Ignore storage write errors
    }

    const statsPath = `articleStats/${articleId}`;
    const statsRef = doc(db, "articleStats", articleId);

    void runTransaction(db, async (tx) => {
      const snap = await tx.get(statsRef);
      if (!snap.exists()) {
        tx.set(statsRef, {
          articleId,
          views: 1,
          likesCount: 0,
          updatedAt: serverTimestamp(),
        });
      } else {
        const currentViews =
          typeof snap.data().views === "number" ? snap.data().views : 0;
        tx.update(statsRef, {
          views: currentViews + 1,
          updatedAt: serverTimestamp(),
        });
      }
    }).catch((error) => {
      // Do not surface noisy error banners for background view telemetry, but log structured info
      logFirestoreErrorSafely(error, OperationType.WRITE, statsPath);
      trackedSessionsRef.current.delete(articleId);
      try {
        if (typeof window !== "undefined") {
          window.sessionStorage.removeItem(storageKey);
        }
      } catch {
        // Ignore
      }
    });
  }, [isOpen, articleId]);

  // 2. Listen to the current engagement identity's deterministic like doc.
  // Anonymous Firebase Auth sessions are permitted; other unverified identities are not.
  useEffect(() => {
    if (!isOpen || !articleId || !isAuthReady || !user ||
      (!user.isAnonymous && !user.emailVerified)) {
      setLikesGiven(0);
      return;
    }

    const likeId = `${articleId}__${user.uid}`;
    const likePath = `articleLikes/${likeId}`;
    const likeRef = doc(db, "articleLikes", likeId);

    const unsubscribe = onSnapshot(
      likeRef,
      (snap) => {
        const value = snap.data()?.claps;
        setLikesGiven(
          typeof value === "number"
            ? Math.max(0, Math.min(10, value))
            : snap.exists()
            ? 1
            : 0
        );
      },
      (error) => {
        logFirestoreErrorSafely(error, OperationType.GET, likePath);
      }
    );

    return () => unsubscribe();
  }, [isOpen, articleId, isAuthReady, user]);

  // 3. Real-time comments listener (filtered by articleId, sorted client-side)
  useEffect(() => {
    if (!isOpen || !articleId) {
      setComments([]);
      return;
    }

    setCommentsLoading(true);
    const commentsQuery = query(
      collection(db, "articleComments"),
      where("articleId", "==", articleId)
    );

    const unsubscribe = onSnapshot(
      commentsQuery,
      (snapshot) => {
        const next: ArticleCommentRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            articleId: String(data.articleId || articleId),
            authorUid: String(data.authorUid || ""),
            authorName: String(data.authorName || "Anonymous"),
            authorPhotoURL:
              typeof data.authorPhotoURL === "string" ? data.authorPhotoURL : undefined,
            content: String(data.content || ""),
            createdAt: (data.createdAt as Timestamp | null) ?? null,
          };
        });

        // Client-side chronological sort (newest first; pending local writes stay on top)
        next.sort((a, b) => {
          const timeA = a.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
          const timeB = b.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
          return timeB - timeA;
        });

        setComments(next);
        setCommentsLoading(false);
      },
      (error) => {
        setCommentsLoading(false);
        logFirestoreErrorSafely(error, OperationType.LIST, "articleComments");
        setEngagementError({
          message: getFriendlyEngagementError(error, OperationType.LIST),
          retryAction: () => {
            setEngagementError(null);
            setCommentsRetryCount((prev) => prev + 1);
          },
        });
      }
    );

    return () => unsubscribe();
  }, [isOpen, articleId, commentsRetryCount]);

  // Reset inline error when switching articles or closing modal
  useEffect(() => {
    setEngagementError(null);
  }, [articleId, isOpen]);

  // Each anonymous or verified user can add up to 10 claps per tutorial.
  // The user's clap count and public aggregate update in one transaction.
  const incrementLike = useCallback(async (): Promise<boolean> => {
    if (!articleId || likeBusy || !isAuthReady) {
      return false;
    }

    setLikeBusy(true);
    setEngagementError(null);

    try {
      const activeUser =
        user ?? auth.currentUser ?? (await signInAnonymously(auth)).user;

      // Keep anonymous users and verified accounts eligible. Do not silently
      // replace an existing unverified provider account with an anonymous one.
      if (!activeUser.isAnonymous && !activeUser.emailVerified) {
        setEngagementError({
          message: "Please verify your account before liking this tutorial.",
        });
        return false;
      }

      const likeId = `${articleId}__${activeUser.uid}`;
      const likeRef = doc(db, "articleLikes", likeId);
      const statsRef = doc(db, "articleStats", articleId);

      const nextClaps = await runTransaction(db, async (tx) => {
        const [likeSnap, statsSnap] = await Promise.all([
          tx.get(likeRef),
          tx.get(statsRef),
        ]);
        const currentClaps = likeSnap.exists()
          ? Number(likeSnap.data().claps) || 1
          : 0;
        if (currentClaps >= 10) return 10;
        const next = currentClaps + 1;

        if (likeSnap.exists()) {
          tx.update(likeRef, {
            claps: next,
            updatedAt: serverTimestamp(),
          });
        } else {
          tx.set(likeRef, {
            articleId,
            userId: activeUser.uid,
            claps: next,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        if (!statsSnap.exists()) {
          tx.set(statsRef, {
            articleId,
            views: 0,
            likesCount: 1,
            uniqueLikers: 1,
            updatedAt: serverTimestamp(),
          });
        } else {
          const data = statsSnap.data();
          tx.update(statsRef, {
            likesCount: (Number(data.likesCount) || 0) + 1,
            uniqueLikers:
              (Number(data.uniqueLikers) || 0) + (currentClaps === 0 ? 1 : 0),
            updatedAt: serverTimestamp(),
          });
        }
        return next;
      });

      setLikesGiven(nextClaps);
      return true;
    } catch (error) {
      const path = `articleLikes/${articleId}`;
      logFirestoreErrorSafely(error, OperationType.WRITE, path);
      setEngagementError({
        message:
          "Unable to save your like right now. Please check your connection and try again.",
        retryAction: () => {
          void incrementLike();
        },
      });
      return false;
    } finally {
      setLikeBusy(false);
    }
  }, [articleId, user, likeBusy, isAuthReady]);

  // Post a new comment (verified user with synced /users/{uid} profile)
  const postComment = useCallback(
    async (rawContent: string): Promise<boolean> => {
      if (!articleId || !user || !user.emailVerified) {
        return false;
      }

      const trimmed = rawContent
        .trim()
        .slice(0, BLUEPRINT_LIMITS.articleComment.contentMax);
      if (trimmed.length < BLUEPRINT_LIMITS.articleComment.contentMin) {
        setEngagementError({
          message: `Comment must be at least ${BLUEPRINT_LIMITS.articleComment.contentMin} characters.`,
        });
        return false;
      }

      const rawName = (
        user.displayName ||
        user.email?.split("@")[0] ||
        "Reader"
      ).trim();
      const authorName =
        rawName.slice(0, BLUEPRINT_LIMITS.articleComment.authorNameMax) || "Reader";

      const photo = user.photoURL?.trim();
      const authorPhotoURL =
        photo && photo.length <= BLUEPRINT_LIMITS.articleComment.authorPhotoURLMax
          ? photo
          : undefined;

      setCommentSubmitting(true);
      setEngagementError(null);
      try {
        if (!isProfileReady) {
          await ensureUserProfile(user);
        }

        const payload: Record<string, unknown> = {
          articleId,
          authorUid: user.uid,
          authorName,
          content: trimmed,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        if (authorPhotoURL) {
          payload.authorPhotoURL = authorPhotoURL;
        }
        await addDoc(collection(db, "articleComments"), payload);
        return true;
      } catch (error) {
        logFirestoreErrorSafely(error, OperationType.CREATE, "articleComments");
        setEngagementError({
          message: getFriendlyEngagementError(error, OperationType.CREATE),
          retryAction: () => {
            void postComment(rawContent);
          },
        });
        return false;
      } finally {
        setCommentSubmitting(false);
      }
    },
    [articleId, user, isProfileReady, ensureUserProfile]
  );

  // Delete a comment (allowed for comment owner or admin)
  const deleteComment = useCallback(
    async (commentId: string): Promise<boolean> => {
      if (!user || !user.emailVerified) return false;
      const path = `articleComments/${commentId}`;

      setDeletingCommentId(commentId);
      setEngagementError(null);
      try {
        await deleteDoc(doc(db, "articleComments", commentId));
        return true;
      } catch (error) {
        logFirestoreErrorSafely(error, OperationType.DELETE, path);
        setEngagementError({
          message: getFriendlyEngagementError(error, OperationType.DELETE),
          retryAction: () => {
            void deleteComment(commentId);
          },
        });
        return false;
      } finally {
        setDeletingCommentId(null);
      }
    },
    [user]
  );

  return {
    likeReady: isAuthReady,
    likesGiven,
    likeBusy,
    incrementLike,
    comments,
    commentsLoading,
    commentSubmitting,
    deletingCommentId,
    postComment,
    deleteComment,
    engagementError,
    clearEngagementError: () => setEngagementError(null),
  };
}

