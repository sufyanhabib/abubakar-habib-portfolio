import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Calendar, Clock, Eye, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TutorialShell } from "./TutorialLayout";
import { TableOfContents } from "./TableOfContents";
import { TutorialArticle, TutorialViewFilter } from "./TutorialArticle";
import { TopicLikeButton } from "@/components/ui/TopicLikeButton";
import { Article, Language } from "@/types/tutorial";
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
  stats,
}: TutorialModalProps) {
  // Record live views and manage anonymous/verified tutorial engagement.
  const {
    likesGiven,
    likeBusy,
    incrementLike,
    engagementError,
    likeReady,
  } = useTutorialEngagement(article?.id ?? null, isOpen);

  useEffect(() => {
    if (isOpen && article) {
      const prevBodyOverflow = document.body.style.overflow;
      const prevHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevBodyOverflow;
        document.documentElement.style.overflow = prevHtmlOverflow;
      };
    }
    return undefined;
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

  // Format 6-digit padded hardware LED readout digits (e.g., 000007)
  const paddedHits = String(Math.max(0, Math.floor(liveViews))).padStart(6, "0");
  const firstActiveIdx = paddedHits.search(/[1-9]/);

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

  const modalContent = (
    <AnimatePresence>
      {isOpen && article && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={article.title[language]}
          id="tutorial-scroll-container"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[9999] bg-white dark:bg-[#0a0a0a] text-foreground overflow-y-auto overflow-x-hidden isolate scroll-smooth"
        >
          {/* Sticky Top Navigation Bar */}
          <header className="sticky top-0 z-30 h-auto min-h-[4.25rem] py-3 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/95 dark:bg-[#0a0a0a]/95 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between px-4 sm:px-6 md:px-10 gap-3">
            <div className="flex items-center justify-between w-full sm:w-auto gap-3">
              <Button
                variant="ghost"
                size="sm"
                data-sound="stop"
                className="cursor-pointer rounded-2xl hover:bg-muted/50 group/back px-3"
                onClick={onClose}
              >
                <ArrowLeft className="w-4 h-4 mr-2 group-hover/back:-translate-x-1 transition-transform" />
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] whitespace-nowrap">
                  Exit
                </span>
              </Button>

              <div className="flex sm:hidden items-center p-1 bg-muted/20 border border-border/30 rounded-2xl backdrop-blur-sm">
                <button
                  type="button"
                  data-sound="select"
                  aria-pressed={language === "hinglish"}
                  onClick={() => language !== "hinglish" && onLanguageToggle()}
                  className={`cursor-pointer px-3 py-1.5 rounded-xl text-[9px] font-medium uppercase tracking-widest transition-all duration-300 ${
                    language === "hinglish"
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Hinglish
                </button>
                <button
                  type="button"
                  data-sound="select"
                  aria-pressed={language === "english"}
                  onClick={() => language !== "english" && onLanguageToggle()}
                  className={`cursor-pointer px-3 py-1.5 rounded-xl text-[9px] font-medium uppercase tracking-widest transition-all duration-300 ${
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
                className="sm:hidden cursor-pointer rounded-2xl hover:bg-red-500/10 hover:text-red-500 transition-all duration-300"
                onClick={onClose}
                aria-label="Close tutorial"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="hidden lg:flex flex-1 items-center gap-4 px-4 overflow-hidden min-w-0">
              <div className="h-4 w-[1px] bg-border/50 shrink-0" />
              <span className="text-[10px] font-mono font-medium uppercase tracking-[0.28em] text-primary/70 shrink-0">
                {article.meta.category}
              </span>
              <div className="h-1 w-1 rounded-full bg-border shrink-0" />
              <span className="text-[11px] font-mono font-medium text-muted-foreground/75 truncate">
                {article.title[language]}
              </span>
              <div className="h-1 w-1 rounded-full bg-border shrink-0" />
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground/80 shrink-0">
                <Eye className="w-3.5 h-3.5 text-primary/60" />
                {liveViews}
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-3 md:gap-4 shrink-0">
              <div className="flex items-center p-1 bg-muted/20 border border-border/30 rounded-2xl backdrop-blur-sm">
                <button
                  type="button"
                  data-sound="select"
                  aria-pressed={language === "hinglish"}
                  onClick={() => language !== "hinglish" && onLanguageToggle()}
                  className={`cursor-pointer px-4 py-1.5 rounded-xl text-[10px] font-medium uppercase tracking-widest transition-all duration-300 ${
                    language === "hinglish"
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Hinglish
                </button>
                <button
                  type="button"
                  data-sound="select"
                  aria-pressed={language === "english"}
                  onClick={() => language !== "english" && onLanguageToggle()}
                  className={`cursor-pointer px-4 py-1.5 rounded-xl text-[10px] font-medium uppercase tracking-widest transition-all duration-300 ${
                    language === "english"
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  English
                </button>
              </div>

              <div className="h-7 w-[1px] bg-border/30" />

              <Button
                variant="ghost"
                size="icon"
                className="cursor-pointer rounded-2xl hover:bg-red-500/10 hover:text-red-500 transition-all duration-300"
                onClick={onClose}
                aria-label="Close tutorial"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </header>

          {/* Main Reading Area with Consistent Edge Padding */}
          <div className="w-full min-h-[calc(100vh-4.25rem)] bg-white dark:bg-[#0a0a0a] px-4 sm:px-6 md:px-8 pt-6 sm:pt-8 md:pt-10 pb-20">
            <TutorialShell toc={<TableOfContents items={tocItems} />}>
              {/* Balanced Editorial Tutorial Header */}
              <div className="pb-8 mb-10 border-b border-border/40">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-4 text-[11px] font-mono text-muted-foreground">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold uppercase tracking-[0.22em]">
                    {article.meta.category}
                  </span>
                  {article.meta.publishedAt && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-muted-foreground/70" />
                      {article.meta.publishedAt}
                    </span>
                  )}
                  {article.meta.readTime && (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-muted-foreground/70" />
                      {article.meta.readTime}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-emerald-500/75" />
                    {liveViews.toLocaleString()}{" "}
                    {liveViews === 1 ? "view" : "views"}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-semibold tracking-tight leading-tight break-words max-w-3xl text-zinc-900 dark:text-white mb-4">
                  {article.title[language]}
                </h1>

                {article.excerpt?.[language] && (
                  <p className="text-[17px] sm:text-[18px] font-normal text-zinc-600 dark:text-zinc-300 leading-[1.68] max-w-2xl">
                    {article.excerpt[language]}
                  </p>
                )}
              </div>

              <motion.div
                key={language}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              >
                {sections.length > 0 ? (
                  <TutorialArticle
                    sections={sections}
                    language={language}
                  />
                ) : article.rawContent ? (
                  <div className="max-w-none whitespace-pre-wrap text-[17px] sm:text-[18px] font-normal leading-[1.68] text-zinc-700 dark:text-zinc-300 [&_code]:text-[0.875em] [&_code]:font-medium [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-zinc-100 dark:[&_code]:bg-zinc-800/85 [&_code]:text-emerald-800 dark:[&_code]:text-emerald-300 [&_code]:border [&_code]:border-zinc-200/90 dark:[&_code]:border-zinc-700/75 [&_code]:font-mono">
                    {article.rawContent}
                  </div>
                ) : null}
              </motion.div>

              {/* Footer Appreciation, Retro Digital LED Hits Counter & Tags */}
              <footer className="mt-20 pt-10 border-t border-border/50">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                    <div className="flex flex-col items-start gap-2">
                      <TopicLikeButton
                        category={article.meta.category}
                        count={liveLikes}
                        uniqueLikers={stats?.uniqueLikers ?? 0}
                        userClicks={likesGiven}
                        loading={likeBusy}
                        ready={likeReady}
                        onAppreciate={() => void incrementLike()}
                      />
                      {engagementError && (
                        <p
                          role="status"
                          className="max-w-xs text-xs text-amber-600 dark:text-amber-400"
                        >
                          {engagementError.message}
                        </p>
                      )}
                    </div>

                    {/* Retro Hardware Digital LED Hits Readout */}
                    <div
                      aria-label={`${liveViews} total hits`}
                      className="inline-flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#090c11] border border-slate-800/90 shadow-inner"
                    >
                      <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-slate-500 select-none">
                        # of hits
                      </span>
                      <div className="inline-flex items-center gap-[3px]" aria-hidden="true">
                        {paddedHits.split("").map((digit, index) => {
                          const isActive =
                            firstActiveIdx !== -1
                              ? index >= firstActiveIdx
                              : index === paddedHits.length - 1;
                          return (
                            <span
                              key={index}
                              className={`inline-flex items-center justify-center w-[18px] h-[24px] rounded-[4px] bg-[#05070a] border border-slate-800/80 font-mono text-xs font-bold tabular-nums leading-none ${
                                isActive
                                  ? "text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.55)]"
                                  : "text-slate-700/90"
                              }`}
                            >
                              {digit}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-center gap-2.5">
                    {article.meta.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-4 py-1.5 rounded-xl bg-muted/20 text-[10px] font-mono text-muted-foreground uppercase tracking-widest border border-border/50 hover:text-primary hover:border-primary/30 transition-all cursor-default"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Next Steps / Continue Learning */}
                <div className="mt-14 p-8 sm:p-10 md:p-12 rounded-[2rem] bg-gradient-to-br from-primary/10 via-transparent to-primary/5 border border-primary/10 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity duration-700 pointer-events-none">
                    <Sparkles className="w-40 h-40 -rotate-12 text-primary" />
                  </div>

                  <div className="relative z-10 max-w-2xl">
                    <h3 className="text-2xl sm:text-3xl font-display font-semibold text-foreground mb-4">
                      Master the Craft
                    </h3>
                    <p className="text-muted-foreground text-base sm:text-lg font-normal mb-8 leading-[1.62]">
                      Deep dives into systems engineering, frontend architecture, and AI integration.
                      No fluff, just pure technical insights.
                    </p>
                    <Button
                      variant="default"
                      className="cursor-pointer rounded-2xl px-8 h-12 bg-foreground text-background hover:bg-primary hover:text-primary-foreground transition-all duration-500 text-xs font-medium uppercase tracking-widest shadow-lg shadow-foreground/10"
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

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(modalContent, document.body);
}


