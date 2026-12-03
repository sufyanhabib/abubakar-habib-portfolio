import React, { useState } from "react";
import {
  AlertCircle,
  LogIn,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFirebase } from "@/components/FirebaseProvider";
import { BLUEPRINT_LIMITS } from "@/firebase";
import type {
  ArticleCommentRecord,
  InlineEngagementError,
} from "@/hooks/useArticleEngagement";

interface TutorialCommentsProps {
  comments: ArticleCommentRecord[];
  loading: boolean;
  submitting: boolean;
  deletingCommentId: string | null;
  error: InlineEngagementError | null;
  onDismissError: () => void;
  onPostComment: (content: string) => Promise<boolean>;
  onDeleteComment: (commentId: string) => Promise<boolean>;
}

export function TutorialComments({
  comments,
  loading,
  submitting,
  deletingCommentId,
  error,
  onDismissError,
  onPostComment,
  onDeleteComment,
}: TutorialCommentsProps) {
  const { user, isAuthReady, isAdmin, authLoading, signInWithGoogle } = useFirebase();
  const [draft, setDraft] = useState("");
  const [localValidation, setLocalValidation] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalValidation(null);

    const trimmed = draft.trim();
    if (trimmed.length < BLUEPRINT_LIMITS.articleComment.contentMin) {
      setLocalValidation(
        `Please enter at least ${BLUEPRINT_LIMITS.articleComment.contentMin} characters.`
      );
      return;
    }

    const ok = await onPostComment(trimmed);
    if (ok) {
      setDraft("");
    }
  };

  return (
    <section
      aria-label="Comments and Q&A"
      className="mt-20 pt-14 border-t border-border/50 space-y-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <MessageSquare className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-display font-bold text-foreground tracking-tight">
              Discussion &amp; Q&amp;A
            </h3>
            <p className="text-xs font-mono text-muted-foreground">
              {comments.length} {comments.length === 1 ? "comment" : "comments"}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 text-xs text-destructive bg-destructive/10 border border-destructive/25 rounded-xl px-4 py-3"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{error.message}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {error.retryAction && (
              <button
                type="button"
                onClick={error.retryAction}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono border border-destructive/30 hover:bg-destructive/15 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Retry
              </button>
            )}
            <button
              type="button"
              onClick={onDismissError}
              className="p-1 rounded-md hover:bg-destructive/15 transition-colors cursor-pointer"
              aria-label="Dismiss error"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Composer or Sign-in prompt */}
      {user && user.emailVerified ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-foreground/[0.02] border border-border/50 p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || "Your avatar"}
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 rounded-full border border-border/60 object-cover shrink-0"
                />
              ) : (
                <div className="h-7 w-7 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-[11px] font-mono font-bold text-primary shrink-0">
                  {(user.displayName || user.email || "U")[0].toUpperCase()}
                </div>
              )}
              <span className="text-xs font-medium text-foreground truncate">
                {user.displayName || user.email}
              </span>
              {isAdmin && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 shrink-0">
                  <ShieldCheck className="h-3 w-3" />
                  Author
                </span>
              )}
            </div>
            <span className="text-[10px] font-mono text-muted-foreground shrink-0">
              {draft.trim().length} / {BLUEPRINT_LIMITS.articleComment.contentMax}
            </span>
          </div>

          <textarea
            rows={3}
            value={draft}
            maxLength={BLUEPRINT_LIMITS.articleComment.contentMax}
            onChange={(e) => {
              setDraft(e.target.value);
              if (localValidation) setLocalValidation(null);
            }}
            placeholder="Ask a question, share a networking tip, or leave feedback on this tutorial..."
            className="w-full bg-background border border-border/70 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all resize-none"
          />

          {localValidation && (
            <p className="text-xs text-destructive">{localValidation}</p>
          )}

          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              disabled={submitting || draft.trim().length < BLUEPRINT_LIMITS.articleComment.contentMin}
              className="rounded-xl px-5 h-10 text-xs font-mono uppercase tracking-wider gap-2 cursor-pointer"
            >
              {submitting ? "Posting..." : "Post Comment"}
              <Send className="h-3.5 w-3.5" />
            </Button>
          </div>
        </form>
      ) : (
        <div className="rounded-2xl bg-foreground/[0.02] border border-border/50 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              Have a question or note on this tutorial?
            </p>
            <p className="text-xs text-muted-foreground">
              Sign in with Google to post comments, like, and bookmark tutorials.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void signInWithGoogle()}
            disabled={authLoading || !isAuthReady}
            className="rounded-xl px-5 h-10 text-xs font-mono gap-2 shrink-0 cursor-pointer"
          >
            <LogIn className="h-3.5 w-3.5" />
            {authLoading ? "Connecting..." : "Continue with Google"}
          </Button>
        </div>
      )}

      {/* Real-time comments list */}
      {loading ? (
        <div className="py-8 text-center text-xs font-mono text-muted-foreground">
          Loading discussion...
        </div>
      ) : comments.length === 0 ? (
        <div className="py-10 text-center rounded-2xl border border-dashed border-border/50 bg-foreground/[0.01]">
          <p className="text-sm text-muted-foreground">
            No comments yet. Be the first to start the discussion!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => {
            const canDelete = Boolean(
              user && (user.uid === comment.authorUid || isAdmin)
            );
            const isDeleting = deletingCommentId === comment.id;

            return (
              <div
                key={comment.id}
                className="rounded-2xl bg-foreground/[0.02] border border-border/50 p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {comment.authorPhotoURL ? (
                      <img
                        src={comment.authorPhotoURL}
                        alt={comment.authorName}
                        referrerPolicy="no-referrer"
                        className="h-8 w-8 rounded-full border border-border/60 object-cover shrink-0"
                      />
                    ) : (
                      <div className="h-8 w-8 rounded-full bg-secondary border border-border/60 flex items-center justify-center text-xs font-mono font-bold text-primary shrink-0">
                        {comment.authorName[0]?.toUpperCase() || "R"}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-foreground truncate">
                          {comment.authorName}
                        </span>
                        {comment.isAuthorAdmin && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                            <ShieldCheck className="h-3 w-3" />
                            Author
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-muted-foreground">
                        {comment.createdAt
                          ? comment.createdAt.toDate().toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "Just now"}
                      </p>
                    </div>
                  </div>

                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => void onDeleteComment(comment.id)}
                      disabled={isDeleting}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                      aria-label="Delete comment"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {isDeleting ? "Removing..." : "Delete"}
                    </button>
                  )}
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap break-words pl-11">
                  {comment.content}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
