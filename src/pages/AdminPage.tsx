import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  type Timestamp,
  updateDoc,
} from "firebase/firestore";
import {
  AlertCircle,
  Archive,
  ArrowLeft,
  CheckCircle2,
  Inbox,
  Layers,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFirebase } from "@/components/FirebaseProvider";
import { ContentManagerTab } from "@/components/admin/ContentManagerTab";
import {
  type ContactMessageStatus,
  db,
  handleFirestoreError,
  OperationType,
} from "@/firebase";

interface AdminContactMessage {
  id: string;
  senderUid?: string;
  senderName: string;
  senderEmail: string;
  message: string;
  status: ContactMessageStatus;
  createdAt: Timestamp | null;
}

interface InlineAdminError {
  message: string;
  retryAction?: () => void;
}

type StatusFilter = "all" | ContactMessageStatus;
type AdminTab = "inbox" | "content";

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

function getFriendlyAdminError(error: unknown, operationType?: OperationType): string {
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
    return "Google sign-in was closed before completing. Click Continue with Google to try again.";
  }
  if (normalized.includes("auth/popup-blocked")) {
    return "Your browser blocked the Google sign-in popup. Please allow popups and try again.";
  }
  if (normalized.includes("auth/network-request-failed")) {
    return "Network error during authentication. Please check your connection and retry.";
  }
  if (
    normalized.includes("permission-denied") ||
    normalized.includes("missing or insufficient permissions")
  ) {
    return "Permission denied by Firestore rules. Verify you are signed in with the authorized admin account.";
  }
  if (
    normalized.includes("unavailable") ||
    normalized.includes("client is offline") ||
    normalized.includes("could not reach cloud firestore") ||
    normalized.includes("network")
  ) {
    return "Unable to reach Cloud Firestore right now. Check your internet connection and retry.";
  }
  if (normalized.includes("not-found")) {
    return "That message no longer exists — it may have already been deleted.";
  }

  switch (operationType) {
    case OperationType.LIST:
      return "Couldn't load inbox messages right now. Please retry.";
    case OperationType.UPDATE:
      return "Couldn't update the message status. Please try again.";
    case OperationType.DELETE:
      return "Couldn't delete the message. Please try again.";
    default:
      return "Something went wrong while communicating with Firebase. Please try again.";
  }
}

function formatMessageDate(timestamp: Timestamp | null): string {
  if (!timestamp) return "Just now";
  try {
    return timestamp.toDate().toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "Just now";
  }
}

export function AdminPage() {
  const {
    user,
    isAuthReady,
    isAdmin,
    authLoading,
    authError,
    signInWithGoogle,
    logout,
  } = useFirebase();

  const [activeTab, setActiveTab] = useState<AdminTab>("inbox");
  const [messages, setMessages] = useState<AdminContactMessage[]>([]);
  const [loadingInbox, setLoadingInbox] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [busyMessageIds, setBusyMessageIds] = useState<Record<string, boolean>>({});
  const [inlineError, setInlineError] = useState<InlineAdminError | null>(null);
  const [dismissedAuthError, setDismissedAuthError] = useState<string | null>(null);
  const [listenerRetryCount, setListenerRetryCount] = useState(0);

  useEffect(() => {
    setDismissedAuthError(null);
  }, [authError]);

  const reportFirestoreFailure = useCallback(
    (
      error: unknown,
      operationType: OperationType,
      path: string,
      retryAction?: () => void
    ) => {
      if (!isStructuredFirestoreError(error)) {
        try {
          handleFirestoreError(error, operationType, path);
        } catch {
          // Structured error logged to console.error; surface inline instead of root ErrorBoundary
        }
      }
      setInlineError({
        message: getFriendlyAdminError(error, operationType),
        retryAction,
      });
    },
    []
  );

  useEffect(() => {
    if (!isAuthReady || !user || !isAdmin) {
      setMessages([]);
      setLoadingInbox(false);
      return;
    }

    setLoadingInbox(true);
    const messagesRef = collection(db, "contactMessages");
    const unsubscribe = onSnapshot(
      messagesRef,
      (snapshot) => {
        const next: AdminContactMessage[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            senderUid: typeof data.senderUid === "string" ? data.senderUid : undefined,
            senderName: String(data.senderName || ""),
            senderEmail: String(data.senderEmail || ""),
            message: String(data.message || ""),
            status: (data.status as ContactMessageStatus) || "new",
            createdAt: (data.createdAt as Timestamp | null) ?? null,
          };
        });

        next.sort((a, b) => {
          const timeA = a.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
          const timeB = b.createdAt?.toMillis?.() ?? Number.MAX_SAFE_INTEGER;
          return timeB - timeA;
        });

        setMessages(next);
        setLoadingInbox(false);
        setInlineError(null);
      },
      (error) => {
        setLoadingInbox(false);
        reportFirestoreFailure(error, OperationType.LIST, "contactMessages", () => {
          setInlineError(null);
          setListenerRetryCount((prev) => prev + 1);
        });
      }
    );

    return () => unsubscribe();
  }, [isAuthReady, user, isAdmin, listenerRetryCount, reportFirestoreFailure]);

  const stats = useMemo(() => {
    let newCount = 0;
    let readCount = 0;
    let archivedCount = 0;
    for (const item of messages) {
      if (item.status === "new") newCount += 1;
      else if (item.status === "read") readCount += 1;
      else if (item.status === "archived") archivedCount += 1;
    }
    return {
      total: messages.length,
      newCount,
      readCount,
      archivedCount,
    };
  }, [messages]);

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.senderName.toLowerCase().includes(q) ||
        item.senderEmail.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [messages, statusFilter, searchQuery]);

  const setMessageBusy = (msgId: string, busy: boolean) => {
    setBusyMessageIds((prev) => {
      if (!busy) {
        const next = { ...prev };
        delete next[msgId];
        return next;
      }
      return { ...prev, [msgId]: true };
    });
  };

  const handleStatusChange = async (msgId: string, nextStatus: ContactMessageStatus) => {
    const path = `contactMessages/${msgId}`;
    setInlineError(null);
    setMessageBusy(msgId, true);
    try {
      await updateDoc(doc(db, "contactMessages", msgId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      reportFirestoreFailure(error, OperationType.UPDATE, path, () => {
        void handleStatusChange(msgId, nextStatus);
      });
    } finally {
      setMessageBusy(msgId, false);
    }
  };

  const handleDeleteMessage = async (msgId: string) => {
    const path = `contactMessages/${msgId}`;
    setInlineError(null);
    setMessageBusy(msgId, true);
    try {
      await deleteDoc(doc(db, "contactMessages", msgId));
      setPendingDeleteId((current) => (current === msgId ? null : current));
    } catch (error) {
      reportFirestoreFailure(error, OperationType.DELETE, path, () => {
        void handleDeleteMessage(msgId);
      });
    } finally {
      setMessageBusy(msgId, false);
    }
  };

  const visibleAuthError =
    authError && authError !== dismissedAuthError
      ? getFriendlyAdminError(authError)
      : null;

  // Loading state while auth initializes
  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-12 w-12 rounded-2xl bg-secondary/40 border border-border/60 flex items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </div>
          <p className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground">
            Verifying admin session...
          </p>
        </div>
      </div>
    );
  }

  // Guard 1: Unauthenticated -> Admin Sign-In Card
  if (!user) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md space-y-6">
          <div className="bg-secondary/20 border border-border/50 rounded-3xl p-8 sm:p-10 space-y-6">
            <div className="space-y-3 text-center">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-primary/10 border border-primary/25 flex items-center justify-center text-primary">
                <Shield className="h-5 w-5" />
              </div>
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">
                habibstack.ai.studio
              </p>
              <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
                Admin Sign-In
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed font-light">
                Restricted dashboard for managing incoming inquiries and portfolio operations.
              </p>
            </div>

            {visibleAuthError && (
              <div
                role="alert"
                className="flex items-start justify-between gap-3 text-xs text-destructive bg-destructive/10 border border-destructive/25 rounded-xl px-4 py-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{visibleAuthError}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDismissedAuthError(authError)}
                  className="p-1 rounded-md hover:bg-destructive/15 transition-colors shrink-0"
                  aria-label="Dismiss error"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <Button
              type="button"
              size="lg"
              onClick={() => void signInWithGoogle()}
              disabled={authLoading}
              className="w-full rounded-xl py-6 text-xs font-bold uppercase tracking-widest gap-2"
            >
              <LogIn className="h-4 w-4" />
              {authLoading ? "Connecting..." : "Continue with Google"}
            </Button>

            <div className="pt-2 text-center border-t border-border/40">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Portfolio
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Guard 2: Authenticated but not an authorized admin -> Access Denied Card
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <div className="bg-secondary/20 border border-border/50 rounded-3xl p-8 sm:p-10 space-y-6 text-center">
            <div className="mx-auto h-12 w-12 rounded-2xl bg-destructive/10 border border-destructive/25 flex items-center justify-center text-destructive">
              <ShieldAlert className="h-5 w-5" />
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-destructive">
                403 // Unauthorized
              </p>
              <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
                Access Denied
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed font-light">
                This account does not have administrator privileges for this dashboard.
              </p>
            </div>

            <div className="rounded-xl bg-background/70 border border-border/60 px-4 py-3 text-left">
              <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                Signed in as
              </p>
              <p className="text-sm font-mono text-foreground truncate mt-0.5">
                {user.email || user.displayName || "Unknown account"}
              </p>
            </div>

            {visibleAuthError && (
              <div
                role="alert"
                className="flex items-start justify-between gap-3 text-xs text-destructive bg-destructive/10 border border-destructive/25 rounded-xl px-4 py-3 text-left"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{visibleAuthError}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDismissedAuthError(authError)}
                  className="p-1 rounded-md hover:bg-destructive/15 transition-colors shrink-0"
                  aria-label="Dismiss error"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => void logout()}
                disabled={authLoading}
                className="w-full sm:flex-1 rounded-xl text-xs font-mono uppercase tracking-wider gap-2 py-5"
              >
                <LogOut className="h-3.5 w-3.5" />
                {authLoading ? "Signing out..." : "Sign Out"}
              </Button>
              <Link
                to="/"
                className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-border/50 px-4 py-2.5 text-xs font-mono text-muted-foreground hover:text-foreground hover:border-border transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Portfolio
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Authorized Admin Dashboard
  const filterOptions: { key: StatusFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: stats.total },
    { key: "new", label: "New", count: stats.newCount },
    { key: "read", label: "Read", count: stats.readCount },
    { key: "archived", label: "Archived", count: stats.archivedCount },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30 selection:text-primary">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-border/50 bg-background/85 backdrop-blur-md">
        <div className="container-responsive py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center text-primary shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-display font-bold tracking-tight">
                  Admin Console
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-widest bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                  Admin
                </span>
              </div>
              <p className="text-xs font-mono text-muted-foreground truncate">
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono border border-border/60 bg-secondary/20 hover:bg-secondary/40 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Portfolio
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              disabled={authLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono border border-border/60 bg-background hover:border-destructive/40 hover:text-destructive text-muted-foreground transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="container-responsive py-8 sm:py-10 space-y-8">
        {/* Inline Error Alerts */}
        {visibleAuthError && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 text-xs text-destructive bg-destructive/10 border border-destructive/25 rounded-2xl px-4 py-3.5"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{visibleAuthError}</p>
            </div>
            <button
              type="button"
              onClick={() => setDismissedAuthError(authError)}
              className="p-1 rounded-md hover:bg-destructive/15 transition-colors shrink-0"
              aria-label="Dismiss error"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {inlineError && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 text-xs text-destructive bg-destructive/10 border border-destructive/25 rounded-2xl px-4 py-3.5"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{inlineError.message}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {inlineError.retryAction && (
                <button
                  type="button"
                  onClick={inlineError.retryAction}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono border border-destructive/30 hover:bg-destructive/15 transition-colors"
                >
                  <RotateCcw className="h-3 w-3" />
                  Retry
                </button>
              )}
              <button
                type="button"
                onClick={() => setInlineError(null)}
                className="p-1 rounded-md hover:bg-destructive/15 transition-colors"
                aria-label="Dismiss error"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Live Overview Stats */}
        <section aria-label="Inquiry overview statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-secondary/20 border border-border/50 p-5 space-y-2">
            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-muted-foreground">
              Total
            </p>
            <p className="text-3xl font-display font-bold tracking-tight text-foreground">
              {stats.total}
            </p>
            <p className="text-xs text-muted-foreground font-light">All inquiries</p>
          </div>
          <div className="rounded-2xl bg-secondary/20 border border-emerald-500/20 p-5 space-y-2">
            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-emerald-400">
              New
            </p>
            <p className="text-3xl font-display font-bold tracking-tight text-foreground">
              {stats.newCount}
            </p>
            <p className="text-xs text-muted-foreground font-light">Awaiting review</p>
          </div>
          <div className="rounded-2xl bg-secondary/20 border border-sky-500/20 p-5 space-y-2">
            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-sky-400">
              Read
            </p>
            <p className="text-3xl font-display font-bold tracking-tight text-foreground">
              {stats.readCount}
            </p>
            <p className="text-xs text-muted-foreground font-light">Reviewed messages</p>
          </div>
          <div className="rounded-2xl bg-secondary/20 border border-border/50 p-5 space-y-2">
            <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-muted-foreground">
              Archived
            </p>
            <p className="text-3xl font-display font-bold tracking-tight text-foreground">
              {stats.archivedCount}
            </p>
            <p className="text-xs text-muted-foreground font-light">Closed threads</p>
          </div>
        </section>

        {/* Dashboard Tabs */}
        <div className="flex items-center gap-2 border-b border-border/50 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("inbox")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider transition-colors ${
              activeTab === "inbox"
                ? "bg-foreground text-background font-semibold"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/30"
            }`}
          >
            <Inbox className="h-3.5 w-3.5" />
            Inbox
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] ${
                activeTab === "inbox"
                  ? "bg-background/15 text-background"
                  : "bg-secondary text-muted-foreground"
              }`}
            >
              {stats.newCount}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("content")}
            className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider transition-colors ${
              activeTab === "content"
                ? "bg-foreground text-background font-semibold"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/30"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Content Manager
          </button>
        </div>

        {/* Tab 1: Real-Time Inbox */}
        {activeTab === "inbox" ? (
          <section className="space-y-6">
            {/* Filter Pills & Search */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {filterOptions.map((option) => {
                  const active = statusFilter === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => setStatusFilter(option.key)}
                      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors border ${
                        active
                          ? "bg-primary text-primary-foreground border-primary font-semibold"
                          : "bg-secondary/20 text-muted-foreground border-border/60 hover:text-foreground hover:border-border"
                      }`}
                    >
                      <span>{option.label}</span>
                      <span className="opacity-75">{option.count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-80">
                <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, email, or message..."
                  aria-label="Search inquiries"
                  className="w-full bg-secondary/20 border border-border/60 rounded-xl pl-10 pr-9 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Messages List */}
            {loadingInbox ? (
              <div className="rounded-2xl border border-border/50 bg-secondary/10 py-16 flex flex-col items-center justify-center gap-3 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <p className="text-xs font-mono uppercase tracking-widest">
                  Syncing inquiries...
                </p>
              </div>
            ) : filteredMessages.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border/60 bg-secondary/10 py-16 px-6 text-center space-y-2">
                <Inbox className="h-6 w-6 mx-auto text-muted-foreground/60" />
                <p className="text-sm font-medium text-foreground">
                  {messages.length === 0
                    ? "No inquiries received yet"
                    : "No messages match your filter"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {messages.length === 0
                    ? "Public submissions from your Contact section will appear here in real time."
                    : "Try switching status filters or clearing your search query."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredMessages.map((item) => {
                  const isBusy = Boolean(busyMessageIds[item.id]);
                  const isConfirmingDelete = pendingDeleteId === item.id;
                  const replySubject = encodeURIComponent(
                    `Re: Portfolio Inquiry — ${item.senderName}`
                  );

                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl bg-secondary/20 border border-border/50 hover:border-border transition-colors p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 space-y-0.5">
                          <h2 className="text-base font-display font-semibold text-foreground truncate">
                            {item.senderName}
                          </h2>
                          <a
                            href={`mailto:${item.senderEmail}?subject=${replySubject}`}
                            className="inline-block text-xs font-mono text-muted-foreground hover:text-primary transition-colors break-all"
                          >
                            {item.senderEmail}
                          </a>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className="text-[11px] font-mono text-muted-foreground">
                            {formatMessageDate(item.createdAt)}
                          </span>
                          <span
                            className={`text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${
                              item.status === "new"
                                ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                                : item.status === "read"
                                ? "text-sky-400 border-sky-500/30 bg-sky-500/10"
                                : "text-muted-foreground border-border bg-secondary/60"
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                      </div>

                      <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap break-words bg-background/50 border border-border/40 rounded-xl p-4">
                        {item.message}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {item.status !== "read" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleStatusChange(item.id, "read")}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-50 transition-colors"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Mark Read
                            </button>
                          )}

                          {item.status !== "archived" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleStatusChange(item.id, "archived")}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border border-border/60 bg-background/60 text-muted-foreground hover:text-foreground hover:border-border disabled:opacity-50 transition-colors"
                            >
                              <Archive className="h-3.5 w-3.5" />
                              Archive
                            </button>
                          )}

                          <a
                            href={`mailto:${item.senderEmail}?subject=${replySubject}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border border-border/60 bg-background/60 text-foreground hover:border-primary/50 hover:text-primary transition-colors"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            Reply via Email
                          </a>
                        </div>

                        <div className="flex items-center gap-2">
                          {isConfirmingDelete ? (
                            <div className="inline-flex items-center gap-2 bg-destructive/10 border border-destructive/30 rounded-lg px-2.5 py-1">
                              <span className="text-[11px] font-mono text-destructive">
                                Delete permanently?
                              </span>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleDeleteMessage(item.id)}
                                className="px-2 py-0.5 rounded bg-destructive text-destructive-foreground text-[11px] font-mono font-semibold hover:opacity-90 disabled:opacity-50"
                              >
                                {isBusy ? "Deleting..." : "Confirm"}
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setPendingDeleteId(null)}
                                className="px-2 py-0.5 rounded text-[11px] font-mono text-muted-foreground hover:text-foreground"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setPendingDeleteId(item.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono text-destructive/80 hover:text-destructive hover:bg-destructive/10 border border-transparent hover:border-destructive/25 disabled:opacity-50 transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          /* Tab 2: Live Content Manager (Projects & Articles) */
          <ContentManagerTab />
        )}
      </main>
    </div>
  );
}
