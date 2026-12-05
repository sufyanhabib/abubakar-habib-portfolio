import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Eye, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TutorialShell } from "./TutorialLayout";
import { TableOfContents } from "./TableOfContents";
import { TutorialHero } from "./TutorialHero";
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
  // Record live views when the tutorial modal opens
  useTutorialEngagement(article?.id ?? null, isOpen);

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
                aria-label="Close tutorial"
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
              <div className="flex items-center p-1 bg-muted/20 border border-border/30 rounded-2xl backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => language !== "hinglish" && onLanguageToggle()}
                  className={`cursor-pointer px-5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all duration-500 ${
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
                  className={`cursor-pointer px-5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all duration-500 ${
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
                aria-label="Close tutorial"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </header>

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

              {/* Footer Appreciation, Retro Digital LED Hits Counter & Tags */}
              <footer className="mt-24 pt-12 border-t border-border/50">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                    <TopicLikeButton
                      slug={article.slug || article.id}
                      category={article.meta.category}
                      initialCount={liveLikes}
                    />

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

                {/* Next Steps / Continue Learning */}
                <div className="mt-16 p-12 rounded-[2.5rem] bg-gradient-to-br from-primary/10 via-transparent to-primary/5 border border-primary/10 relative overflow-hidden group">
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
