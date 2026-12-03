import React, { useCallback, useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  type Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  AlertCircle,
  Archive,
  CheckCircle2,
  Github,
  Inbox,
  LogIn,
  LogOut,
  Mail,
  RotateCcw,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { Section } from "@/components/Section";
import { portfolioData } from "@/data/portfolio";
import { Button } from "@/components/ui/button";
import { useFirebase } from "@/components/FirebaseProvider";
import {
  BLUEPRINT_LIMITS,
  BOOTSTRAP_ADMIN_EMAIL,
  type ContactMessageStatus,
  db,
  handleFirestoreError,
  OperationType,
} from "@/firebase";

interface ContactMessageRecord {
  id: string;
  senderUid: string;
  senderName: string;
  senderEmail: string;
  message: string;
  status: ContactMessageStatus;
  createdAt: Timestamp | null;
}

interface InlineContactError {
  message: string;
  retryAction?: () => void;
}

function isStructuredFirestoreError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  try {
    const parsed = JSON.parse(error.message);
    return Boolean(parsed && typeof parsed === "object" && "operationType" in parsed && "authInfo" in parsed);
  } catch {
    return false;
  }
}

function getFriendlyFirebaseError(error: unknown, operationType?: OperationType): string {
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

  if (normalized.includes("auth/popup-closed-by-user") || normalized.includes("auth/cancelled-popup-request")) {
    return "Google sign-in was closed before finishing. Click Sign in whenever you're ready.";
  }
  if (normalized.includes("auth/popup-blocked")) {
    return "Your browser blocked the Google sign-in popup. Please allow popups and try again.";
  }
  if (normalized.includes("auth/network-request-failed")) {
    return "Network error during sign-in. Please check your internet connection and retry.";
  }
  if (normalized.includes("permission-denied") || normalized.includes("missing or insufficient permissions")) {
    return "You don't have permission for this action. Please make sure you're signed in with a verified Google account.";
  }
  if (
    normalized.includes("unavailable") ||
    normalized.includes("client is offline") ||
    normalized.includes("could not reach cloud firestore") ||
    normalized.includes("network")
  ) {
    return "Unable to reach the messaging service right now. Please check your connection and try again.";
  }
  if (normalized.includes("resource-exhausted") || normalized.includes("quota exceeded")) {
    return "The messaging service is temporarily busy. Please try again later or reach out by email.";
  }
  if (normalized.includes("deadline-exceeded") || normalized.includes("timed out")) {
    return "The request timed out. Please try again in a moment.";
  }
  if (normalized.includes("not-found")) {
    return "That message could not be found — it may have already been deleted.";
  }

  switch (operationType) {
    case OperationType.LIST:
      return "Couldn't load your messages right now. Please try again.";
    case OperationType.CREATE:
      return "Couldn't send your message right now. Please try again.";
    case OperationType.UPDATE:
      return "Couldn't update the message status. Please try again.";
    case OperationType.DELETE:
      return "Couldn't delete the message right now. Please try again.";
    default:
      return "Something went wrong while talking to the server. Please try again.";
  }
}

export function Contact() {
  const { identity } = portfolioData;
  const {
    user,
    isAuthReady,
    isProfileReady,
    isAdmin,
    authLoading,
    authError,
    signInWithGoogle,
    logout,
    ensureUserProfile,
  } = useFirebase();

  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [sentNotice, setSentNotice] = useState(false);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [activeTab, setActiveTab] = useState<"compose" | "inbox">("compose");
  const [inlineError, setInlineError] = useState<InlineContactError | null>(null);
  const [dismissedAuthError, setDismissedAuthError] = useState<string | null>(null);
  const [listenerRetryCount, setListenerRetryCount] = useState(0);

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
          // Structured FirestoreErrorInfo has been logged to console.error; keep error localized to Contact card
        }
      }
      setInlineError({
        message: getFriendlyFirebaseError(error, operationType),
        retryAction,
      });
    },
    []
  );

  // Reset auth error dismissal when a new auth error arrives
  useEffect(() => {
    setDismissedAuthError(null);
  }, [authError]);

  // Pre-fill sender name from Google profile when user signs in
  useEffect(() => {
    if (user?.displayName && !senderName) {
      setSenderName(user.displayName.slice(0, BLUEPRINT_LIMITS.contactMessage.senderNameMax));
    }
    if (!user) {
      setSenderName("");
      setMessage("");
      setMessages([]);
      setActiveTab("compose");
      setInlineError(null);
    }
  }, [user, senderName]);

  // Real-time Firestore listener (attached only after auth is ready & verified)
  useEffect(() => {
    if (!isAuthReady || !user || !user.emailVerified) {
      setMessages([]);
      return;
    }

    const canListAll = user.email === BOOTSTRAP_ADMIN_EMAIL;
    const messagesRef = collection(db, "contactMessages");
    const messagesQuery = canListAll
      ? messagesRef
      : query(messagesRef, where("senderUid", "==", user.uid));

    const unsubscribe = onSnapshot(
      messagesQuery,
      (snapshot) => {
        const next: ContactMessageRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            senderUid: String(data.senderUid || ""),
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
        setInlineError(null);
      },
      (error) => {
        reportFirestoreFailure(error, OperationType.LIST, "contactMessages", () => {
          setInlineError(null);
          setListenerRetryCount((prev) => prev + 1);
        });
      }
    );

    return () => unsubscribe();
  }, [isAuthReady, user, listenerRetryCount, reportFirestoreFailure]);

  const submitMessage = async () => {
    setValidationError(null);
    setInlineError(null);
    setSentNotice(false);

    if (!user || !user.email || !user.emailVerified) {
      setValidationError("Please sign in with a verified Google account to send a message.");
      return;
    }

    const trimmedName = senderName.trim().slice(0, BLUEPRINT_LIMITS.contactMessage.senderNameMax);
    const trimmedMessage = message.trim().slice(0, BLUEPRINT_LIMITS.contactMessage.messageMax);
    const verifiedEmail = user.email.trim().slice(0, BLUEPRINT_LIMITS.email.maxLength);

    if (trimmedName.length < BLUEPRINT_LIMITS.contactMessage.senderNameMin) {
      setValidationError(
        `Name must be at least ${BLUEPRINT_LIMITS.contactMessage.senderNameMin} characters.`
      );
      return;
    }

    if (trimmedMessage.length < BLUEPRINT_LIMITS.contactMessage.messageMin) {
      setValidationError(
        `Message must be at least ${BLUEPRINT_LIMITS.contactMessage.messageMin} characters.`
      );
      return;
    }

    if (!BLUEPRINT_LIMITS.email.pattern.test(verifiedEmail)) {
      setValidationError("Your account does not have a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      if (!isProfileReady) {
        await ensureUserProfile(user);
      }

      await addDoc(collection(db, "contactMessages"), {
        senderUid: user.uid,
        senderName: trimmedName,
        senderEmail: verifiedEmail,
        message: trimmedMessage,
        status: "new",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setMessage("");
      setSentNotice(true);
    } catch (error) {
      reportFirestoreFailure(error, OperationType.CREATE, "contactMessages", () => {
        void submitMessage();
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitMessage();
  };

  const handleStatusChange = async (msgId: string, nextStatus: ContactMessageStatus) => {
    const path = `contactMessages/${msgId}`;
    setInlineError(null);
    try {
      await updateDoc(doc(db, "contactMessages", msgId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      reportFirestoreFailure(error, OperationType.UPDATE, path, () => {
        void handleStatusChange(msgId, nextStatus);
      });
    }
  };

  const handleDeleteMessage = async (msgId: string) => {
    const path = `contactMessages/${msgId}`;
    setInlineError(null);
    try {
      await deleteDoc(doc(db, "contactMessages", msgId));
    } catch (error) {
      reportFirestoreFailure(error, OperationType.DELETE, path, () => {
        void handleDeleteMessage(msgId);
      });
    }
  };

  const unreadCount = messages.filter((m) => m.status === "new").length;
  const visibleAuthError =
    authError && authError !== dismissedAuthError ? getFriendlyFirebaseError(authError) : null;

  return (
    <Section id="contact" title="Let's Connect" subtitle="Interested in working together or just want to talk tech?">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
        <div>
          <h3 className="text-fluid-h3 font-display font-bold mb-6">
            Building the future of <span className="text-primary italic">systems</span> and{" "}
            <span className="text-primary italic">interfaces</span>.
          </h3>
          <p className="text-muted-foreground text-base sm:text-lg mb-10 leading-relaxed font-light">
            I'm currently open to Frontend Developer and Network Engineer roles. If you're looking for an engineer with a systems mindset and a passion for polished UI, let's talk.
          </p>

          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center">
                <Mail className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Email</p>
                <a
                  href={`mailto:${identity.email}`}
                  className="text-base sm:text-lg font-medium hover:text-primary transition-colors break-all sm:break-normal"
                >
                  {identity.email}
                </a>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center">
                <Github className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">GitHub</p>
                <a
                  href={identity.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-medium hover:text-primary transition-colors"
                >
                  github.com/sufyanhabib
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-secondary/20 border border-border/50 rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-10 space-y-6">
          {/* Auth Header & View Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border/50">
            {user ? (
              <>
                <div className="flex items-center gap-3 min-w-0">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || "Account avatar"}
                      referrerPolicy="no-referrer"
                      className="h-8 w-8 rounded-full border border-border/70 object-cover shrink-0"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-xs font-mono font-bold text-primary shrink-0">
                      {(user.displayName || user.email || "U")[0].toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">
                      {user.displayName || user.email}
                    </p>
                    <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                      {isAdmin ? "Owner Inbox Enabled" : "Verified Google Account"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab(activeTab === "compose" ? "inbox" : "compose")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border border-border/70 bg-background/60 hover:border-primary/50 hover:text-primary transition-colors"
                  >
                    <Inbox className="h-3.5 w-3.5" />
                    {activeTab === "compose"
                      ? isAdmin
                        ? `Inbox (${unreadCount})`
                        : `Sent (${messages.length})`
                      : "Compose"}
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    disabled={authLoading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono text-muted-foreground border border-border/50 hover:text-foreground hover:border-border transition-colors"
                    aria-label="Sign out"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-between w-full gap-3">
                <div>
                  <p className="text-xs font-mono uppercase tracking-widest text-foreground">
                    Direct Message
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Sign in with Google to send a verified inquiry.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={signInWithGoogle}
                  disabled={authLoading || !isAuthReady}
                  className="rounded-xl text-xs font-mono gap-2 shrink-0"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  {authLoading ? "Signing in..." : "Sign in"}
                </Button>
              </div>
            )}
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
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  disabled={authLoading}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono border border-destructive/30 hover:bg-destructive/15 transition-colors"
                >
                  <RotateCcw className="h-3 w-3" />
                  Retry
                </button>
                <button
                  type="button"
                  onClick={() => setDismissedAuthError(authError)}
                  className="p-1 rounded-md hover:bg-destructive/15 transition-colors"
                  aria-label="Dismiss error"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {inlineError && (
            <div
              role="alert"
              className="flex items-start justify-between gap-3 text-xs text-destructive bg-destructive/10 border border-destructive/25 rounded-xl px-4 py-3"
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
                    disabled={submitting}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono border border-destructive/30 hover:bg-destructive/15 transition-colors"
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

          {!user ? (
            <div className="py-8 text-center space-y-5">
              <p className="text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">
                Messages are stored securely in Firestore so I can reply promptly and keep inquiries spam-free.
              </p>
              <Button
                type="button"
                size="lg"
                onClick={signInWithGoogle}
                disabled={authLoading || !isAuthReady}
                className="rounded-xl px-8 py-6 text-xs font-bold uppercase tracking-widest gap-2"
              >
                <LogIn className="h-4 w-4" />
                {authLoading ? "Connecting..." : "Continue with Google"}
              </Button>
            </div>
          ) : activeTab === "inbox" ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                  {isAdmin ? "Received Inquiries" : "Your Sent Messages"} ({messages.length})
                </p>
              </div>

              {messages.length === 0 ? (
                <div className="py-10 text-center border border-dashed border-border/60 rounded-xl">
                  <p className="text-sm text-muted-foreground">
                    {isAdmin ? "No inquiries received yet." : "You haven't sent a message yet."}
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                  {messages.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl bg-background/80 border border-border/60 p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">
                            {item.senderName}
                          </p>
                          <p className="text-xs font-mono text-muted-foreground truncate">
                            {item.senderEmail}
                          </p>
                        </div>
                        <span
                          className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border shrink-0 ${
                            item.status === "new"
                              ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                              : item.status === "read"
                              ? "text-sky-400 border-sky-500/30 bg-sky-500/10"
                              : "text-muted-foreground border-border bg-secondary/50"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap break-words">
                        {item.message}
                      </p>

                      <div className="flex items-center justify-between pt-2 border-t border-border/40 text-[11px] font-mono text-muted-foreground">
                        <span>
                          {item.createdAt
                            ? item.createdAt.toDate().toLocaleDateString(undefined, {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })
                            : "Just now"}
                        </span>

                        <div className="flex items-center gap-2">
                          {isAdmin && item.status === "new" && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(item.id, "read")}
                              className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Mark Read
                            </button>
                          )}
                          {isAdmin && item.status !== "archived" && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(item.id, "archived")}
                              className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
                            >
                              <Archive className="h-3.5 w-3.5" />
                              Archive
                            </button>
                          )}
                          {(isAdmin || (item.senderUid === user.uid && item.status === "new")) && (
                            <button
                              type="button"
                              onClick={() => handleDeleteMessage(item.id)}
                              className="inline-flex items-center gap-1 text-destructive/80 hover:text-destructive"
                              aria-label="Delete message"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label
                    htmlFor="contact-name"
                    className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    minLength={BLUEPRINT_LIMITS.contactMessage.senderNameMin}
                    maxLength={BLUEPRINT_LIMITS.contactMessage.senderNameMax}
                    value={senderName}
                    onChange={(e) => {
                      setSenderName(e.target.value);
                      setSentNotice(false);
                    }}
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                    placeholder="Your Name"
                  />
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="contact-email"
                    className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
                  >
                    Verified Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    readOnly
                    value={user.email || ""}
                    className="w-full bg-background/60 border border-border/60 rounded-xl px-4 py-3 text-sm text-muted-foreground cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="contact-message"
                    className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
                  >
                    Message
                  </label>
                  <span className="text-[10px] font-mono text-muted-foreground">
                    {message.trim().length} / {BLUEPRINT_LIMITS.contactMessage.messageMax}
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  minLength={BLUEPRINT_LIMITS.contactMessage.messageMin}
                  maxLength={BLUEPRINT_LIMITS.contactMessage.messageMax}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    setSentNotice(false);
                  }}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none"
                  placeholder="How can I help you?"
                />
              </div>

              {validationError && (
                <p className="text-xs text-destructive bg-destructive/10 border border-destructive/25 rounded-xl px-4 py-2.5">
                  {validationError}
                </p>
              )}

              {sentNotice && (
                <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-3">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Message saved! You can track its status in your Sent tab.</span>
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="w-full rounded-xl py-6 text-xs font-bold uppercase tracking-widest"
              >
                {submitting ? "Sending..." : "Send Message"}
                <Send className="ml-2 h-4 w-4" />
              </Button>
            </form>
          )}
        </div>
      </div>
    </Section>
  );
}
