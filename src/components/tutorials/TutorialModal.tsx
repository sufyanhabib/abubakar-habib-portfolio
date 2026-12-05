import { motion, AnimatePresence } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  Eye,
  Heart,
  LogIn,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { TutorialShell } from "./TutorialLayout";
import { TableOfContents } from "./TableOfContents";
import { TutorialHero } from "./TutorialHero";
import { TutorialArticle, TutorialViewFilter } from "./TutorialArticle";
import { TutorialComments } from "./TutorialComments";
import { useState, useEffect } from "react";
import { Article, Language } from "@/types/tutorial";
import { useFirebase } from "@/components/FirebaseProvider";
import {
  type ArticleStatsRecord,
  type InlineEngagementError,
  useTutorialEngagement,
} from "@/hooks/useArticleEngagement";
import { parseMarkdownToSections } from "@/hooks/usePortfolioContent";

interface TutorialModalProps {
  article: Article;
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onLanguageToggle: () => void;
  initialFilter?: TutorialViewFilter;
  stats?: ArticleStatsRecord;
  isBookmarked?: boolean;
  bookmarkLoading?: boolean;
  bookmarkError?: InlineEngagementError | null;
  onDismissBookmarkError?: () => void;
  onToggleBookmark?: (articleId: string) => Promise<boolean>;
}

export function TutorialModal({
  article,
  isOpen,
  onClose,
  language,
  onLanguageToggle,
  initialFilter = "all",
  stats,
  isBookmarked = false,
  bookmarkLoading = false,
  bookmarkError = null,
  onDismissBookmarkError,
  onToggleBookmark,
}: TutorialModalProps) {
  const { user, isAuthReady, authLoading, signInWithGoogle } = useFirebase();
  const [, setViewFilter] = useState<TutorialViewFilter>(initialFilter);
  const [authPrompt, setAuthPrompt] = useState<string | null>(null);

  const {
    hasLiked,
    likeBusy,
    toggleLike,
    comments,
    commentsLoading,
    commentSubmitting,
    deletingCommentId,
    postComment,
    deleteComment,
    engagementError,
    clearEngagementError,
  } = useTutorialEngagement(article?.id ?? null, isOpen);

  useEffect(() => {
    setViewFilter(initialFilter);
  }, [initialFilter, article]);

  useEffect(() => {
    if (user?.emailVerified) {
      setAuthPrompt(null);
    }
  }, [user]);

  useEffect(() => {
    if (!isOpen) {
      setAuthPrompt(null);
    }
  }, [isOpen, article?.id]);

  useEffect(() => {
    if (isOpen && article) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen, article]);

  useEffect(() => {
    if (!isOpen || !article) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, article, onClose]);

  const liveViews = stats ? stats.views : article?.meta?.views ?? 0;
  const liveLikes = stats ? stats.likesCount : article?.meta?.likes ?? 0;

  const handleLikeClick = async () => {
    if (!user || !user.emailVerified) {
      setAuthPrompt("Sign in with Google to like this tutorial.");
      return;
    }
    setAuthPrompt(null);
    await toggleLike();
  };

  const handleBookmarkClick = async () => {
    if (!article) return;
    if (!user || !user.emailVerified) {
      setAuthPrompt("Sign in with Google to save tutorials to your bookmarks.");
      return;
    }
    setAuthPrompt(null);
    if (onToggleBookmark) {
      await onToggleBookmark(article.id);
    }
  };

  const activeError = engagementError || bookmarkError;
  const handleDismissError = () => {
    clearEngagementError();
    onDismissBookmarkError?.();
  };

  const structuredSections =
    article?.content?.[language] ||
    article?.content?.english ||
    article?.content?.hinglish ||
    [];
  const sections =
    structuredSections.length > 0
      ? structuredSections
      : article?.rawContent
      ? parseMarkdownToSections(
          article.rawContent,
          article.title?.[language] || article.title?.english || "Article"
        )
      : [];
  const tocItems = sections.map((section) => ({
    id: section.heading
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]/g, ""),
    title: section.heading,
    level: 2,
  }));

  return (
    <AnimatePresence>
      {isOpen && article && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[900] bg-background flex flex-col overflow-hidden pt-20"
        >
          {/* Top Navigation Bar */}
          <header className="h-auto min-h-[5rem] py-4 border-b border-border/30 bg-background/60 backdrop-blur-2xl flex flex-col sm:flex-row items-center justify-between px-6 md:px-12 shrink-0 gap-4">
            <div className="flex items-center justify-between w-full sm:w-auto gap-4">
              <Button
                variant="ghost"
                size="sm"
                className="rounded-2xl hover:bg-muted/50 group/back px-3"
                onClick={onClose}
              >
                <ArrowLeft className="w-4 h-4 mr-2 group-hover/back:-translate-x-1 transition-transform" />
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] whitespace-nowrap">
                  Exit
                </span>
              </Button>

              <div className="flex sm:hidden items-center p-1 bg-muted/20 border border-border/30 rounded-2xl backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => language !== "hinglish" && onLanguageToggle()}
                  className={`px-3 py-1.5 rounded-xl text-[8px] font-bold uppercase tracking-widest transition-all duration-300 ${
                    language === "hinglish"
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Hinglish
                </button>
                <button
                  type="button"
                  onClick={() => language !== "english" && onLanguageToggle()}
                  className={`px-3 py-1.5 rounded-xl text-[8px] font-bold uppercase tracking-widest transition-all duration-300 ${
                    language === "english"
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  English
                </button>
              </div>

              <Button
                variant="ghost"
                size="icon"
                className="sm:hidden rounded-2xl hover:bg-red-500/10 hover:text-red-500 transition-all duration-300"
                onClick={onClose}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="hidden lg:flex flex-1 items-center gap-4 px-4 overflow-hidden">
              <div className="h-4 w-[1px] bg-border/50 shrink-0" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.3em] text-primary/60 shrink-0">
                {article.meta.category}
              </span>
              <div className="h-1 w-1 rounded-full bg-border shrink-0" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.3em] text-muted-foreground/60 truncate">
                {article.title[language]}
              </span>
              <div className="h-1 w-1 rounded-full bg-border shrink-0" />
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground/80 shrink-0">
                <Eye className="w-3.5 h-3.5 text-primary/60" />
                {liveViews}
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-3 md:gap-4">
              {/* Compact Header Like & Bookmark Controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleLikeClick()}
                  disabled={likeBusy}
                  aria-pressed={hasLiked}
                  aria-label={hasLiked ? "Unlike tutorial" : "Like tutorial"}
                  className={`cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-mono border transition-all disabled:opacity-60 ${
                    hasLiked
                      ? "bg-red-500/15 border-red-500/40 text-red-400"
                      : "bg-muted/20 border-border/40 text-muted-foreground hover:text-foreground hover:border-border"
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${hasLiked ? "fill-current" : ""}`} />
                  <span>{liveLikes}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleBookmarkClick()}
                  disabled={bookmarkLoading}
                  aria-pressed={isBookmarked}
                  aria-label={isBookmarked ? "Remove bookmark" : "Bookmark tutorial"}
                  className={`cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-mono border transition-all disabled:opacity-60 ${
                    isBookmarked
                      ? "bg-primary/15 border-primary/40 text-primary"
                      : "bg-muted/20 border-border/40 text-muted-foreground hover:text-foreground hover:border-border"
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? "fill-current" : ""}`} />
                  <span className="hidden md:inline">{isBookmarked ? "Saved" : "Save"}</span>
                </button>
              </div>

              <div className="h-6 w-[1px] bg-border/30" />

              <div className="flex items-center p-1 bg-muted/20 border border-border/30 rounded-2xl backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => language !== "hinglish" && onLanguageToggle()}
                  className={`px-5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all duration-500 ${
                    language === "hinglish"
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Hinglish
                </button>
                <button
                  type="button"
                  onClick={() => language !== "english" && onLanguageToggle()}
                  className={`px-5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all duration-500 ${
                    language === "english"
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  English
                </button>
              </div>

              <div className="h-8 w-[1px] bg-border/30" />

              <Button
                variant="ghost"
                size="icon"
                className="rounded-2xl hover:bg-red-500/10 hover:text-red-500 transition-all duration-300"
                onClick={onClose}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </header>

          {/* Inline Auth Prompt or Localized Error Banner beneath header */}
          {(authPrompt || activeError) && (
            <div className="px-6 md:px-12 py-3 border-b border-border/30 bg-background/80 backdrop-blur-xl shrink-0">
              <div className="max-w-4xl mx-auto space-y-2">
                {authPrompt && (
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-primary/10 border border-primary/25 text-foreground rounded-xl px-4 py-2.5">
                    <span>{authPrompt}</span>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => void signInWithGoogle()}
                        disabled={authLoading || !isAuthReady}
                        className="rounded-lg h-8 px-3 text-[11px] font-mono gap-1.5 cursor-pointer"
                      >
                        <LogIn className="h-3.5 w-3.5" />
                        {authLoading ? "Connecting..." : "Continue with Google"}
                      </Button>
                      <button
                        type="button"
                        onClick={() => setAuthPrompt(null)}
                        className="p-1 rounded-md text-muted-foreground hover:text-foreground cursor-pointer"
                        aria-label="Dismiss prompt"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {activeError && (
                  <div
                    role="alert"
                    className="flex items-start justify-between gap-3 text-xs text-destructive bg-destructive/10 border border-destructive/25 rounded-xl px-4 py-2.5"
                  >
                    <div className="flex items-start gap-2 min-w-0">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <p className="leading-relaxed">{activeError.message}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {activeError.retryAction && (
                        <button
                          type="button"
                          onClick={activeError.retryAction}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono border border-destructive/30 hover:bg-destructive/15 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Retry
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleDismissError}
                        className="p-1 rounded-md hover:bg-destructive/15 transition-colors cursor-pointer"
                        aria-label="Dismiss error"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Main Reading Area */}
          <div
            className="flex-1 overflow-y-auto scroll-smooth selection:bg-primary/20 selection:text-primary"
            id="tutorial-scroll-container"
          >
            <TutorialShell toc={<TableOfContents items={tocItems} />}>
              <TutorialHero
                title={article.title[language]}
                excerpt={article.excerpt[language]}
                meta={article.meta}
                language={language}
                liveViews={liveViews}
                isBookmarked={isBookmarked}
                bookmarkLoading={bookmarkLoading}
                onToggleBookmark={() => void handleBookmarkClick()}
              />

              <motion.div
                key={language}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                {sections.length > 0 ? (
                  <TutorialArticle
                    sections={sections}
                    language={language}
                  />
                ) : article.rawContent ? (
                  <div className="prose prose-invert max-w-none whitespace-pre-wrap text-base sm:text-lg leading-relaxed text-foreground/90 font-light">
                    {article.rawContent}
                  </div>
                ) : null}
              </motion.div>

              {/* Footer Appreciation, Bookmark & Tags */}
              <footer className="mt-24 pt-14 border-t border-border/50">
                <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex flex-wrap items-center gap-4">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      disabled={likeBusy}
                      onClick={() => void handleLikeClick()}
                      className={`cursor-pointer flex items-center gap-3 px-7 py-3.5 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all duration-300 disabled:opacity-60 ${
                        hasLiked
                          ? "bg-red-500 text-white shadow-xl shadow-red-500/20"
                          : "bg-muted/30 border border-border/50 text-muted-foreground hover:border-red-500/30 hover:text-red-400"
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${hasLiked ? "fill-current" : ""}`} />
                      {liveLikes} {liveLikes === 1 ? "Like" : "Likes"}
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      disabled={bookmarkLoading}
                      onClick={() => void handleBookmarkClick()}
                      className={`cursor-pointer flex items-center gap-2.5 px-6 py-3.5 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all duration-300 border disabled:opacity-60 ${
                        isBookmarked
                          ? "bg-primary/15 border-primary/40 text-primary"
                          : "bg-muted/30 border-border/50 text-muted-foreground hover:border-primary/30 hover:text-primary"
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isBookmarked ? "fill-current" : ""}`} />
                      {isBookmarked ? "Saved" : "Bookmark"}
                    </motion.button>

                    <div className="inline-flex items-center gap-2 px-4 py-3 text-[11px] font-mono text-muted-foreground uppercase tracking-widest">
                      <Eye className="w-4 h-4 text-primary/60" />
                      {liveViews} {liveViews === 1 ? "view" : "views"}
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-center gap-3">
                    {article.meta.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-5 py-2 rounded-xl bg-muted/20 text-[10px] font-mono text-muted-foreground uppercase tracking-widest border border-border/50 hover:text-primary hover:border-primary/30 transition-all cursor-default"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Real-Time Discussion / Q&A */}
                <TutorialComments
                  comments={comments}
                  loading={commentsLoading}
                  submitting={commentSubmitting}
                  deletingCommentId={deletingCommentId}
                  error={engagementError}
                  onDismissError={clearEngagementError}
                  onPostComment={postComment}
                  onDeleteComment={deleteComment}
                />

                {/* Next Steps / Continue Learning */}
                <div className="mt-24 p-12 rounded-[2.5rem] bg-gradient-to-br from-primary/10 via-transparent to-primary/5 border border-primary/10 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity duration-700">
                    <Sparkles className="w-48 h-48 -rotate-12 text-primary" />
                  </div>

                  <div className="relative z-10 max-w-2xl">
                    <h3 className="text-3xl font-display font-bold text-foreground mb-6">
                      Master the Craft
                    </h3>
                    <p className="text-muted-foreground text-lg font-light mb-10 leading-relaxed">
                      Deep dives into systems engineering, frontend architecture, and AI integration.
                      No fluff, just pure technical insights.
                    </p>
                    <Button
                      variant="default"
                      className="rounded-2xl px-10 h-14 bg-foreground text-background hover:bg-primary hover:text-primary-foreground transition-all duration-500 text-xs font-bold uppercase tracking-widest shadow-lg shadow-foreground/10"
                      onClick={onClose}
                    >
                      Browse All Tutorials{" "}
                      <ArrowLeft className="ml-3 w-4 h-4 rotate-180" />
                    </Button>
                  </div>
                </div>
              </footer>
            </TutorialShell>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
