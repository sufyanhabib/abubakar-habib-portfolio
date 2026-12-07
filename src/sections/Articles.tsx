import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Bookmark, Eye, Heart, Languages, Sparkles } from "lucide-react";
import { useSound } from "@/components/SoundProvider";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { TutorialModal } from "@/components/tutorials/TutorialModal";
import { Article, Language } from "@/types/tutorial";
import { useFirebase } from "@/components/FirebaseProvider";
import {
  useAllArticleStats,
  useUserBookmarks,
} from "@/hooks/useArticleEngagement";
import { usePortfolioContent } from "@/hooks/usePortfolioContent";
import { NetworkSignalArc } from "@/components/ui/NetworkSignalArc";
import { getStoredValue, setStoredValue } from "@/lib/storage";

const categories = ["All", "Frontend", "Networking", "Systems", "AI", "Tutorials"];

function getArticleSlug(article: Article): string {
  return article.slug || article.id;
}

export function Articles() {
  const { articles, loadingArticles } = usePortfolioContent({ includeDrafts: false });
  const { playClick } = useSound();
  const { user } = useFirebase();
  const statsMap = useAllArticleStats();
  const {
    bookmarkedIds,
    bookmarkLoadingId,
    bookmarkError,
    clearBookmarkError,
    toggleBookmark,
  } = useUserBookmarks();

  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState("All");
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      return (getStoredValue("preferred_lang") as Language | null) || "hinglish";
    }
    return "hinglish";
  });

  const selectedArticle = useMemo(() => {
    if (!slug) return null;
    let decodedSlug = slug;
    try {
      decodedSlug = decodeURIComponent(slug);
    } catch {
      decodedSlug = slug;
    }
    return (
      articles.find(
        (article: Article) =>
          article.slug === decodedSlug || article.id === decodedSlug
      ) ?? null
    );
  }, [articles, slug]);

  // Redirect cleanly to /#articles if an invalid article slug is visited (after Firestore loads)
  useEffect(() => {
    if (slug && !loadingArticles && !selectedArticle) {
      navigate("/#articles", { replace: true });
    }
  }, [slug, loadingArticles, selectedArticle, navigate]);

  const handleOpenArticle = useCallback(
    (article: Article) => {
      playClick();
      navigate(`/articles/${encodeURIComponent(getArticleSlug(article))}`);
    },
    [navigate, playClick]
  );

  const handleCloseArticle = useCallback(() => {
    navigate("/#articles");
  }, [navigate]);

  useEffect(() => {
    setStoredValue("preferred_lang", language);
  }, [language]);

  // If user signs out while viewing Saved tab, return cleanly to All
  useEffect(() => {
    if (!user && activeCategory === "Saved") {
      setActiveCategory("All");
    }
  }, [user, activeCategory]);

  const filteredArticles =
    activeCategory === "All"
      ? articles
      : activeCategory === "Saved"
      ? articles.filter((a: Article) => bookmarkedIds.has(a.id))
      : articles.filter((a: Article) => a.meta.category === activeCategory);

  const featuredArticle = articles.find((a: Article) => a.featured);
  const recentArticles = filteredArticles.filter(
    (a: Article) => a.id !== featuredArticle?.id || activeCategory !== "All"
  );

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === "hinglish" ? "english" : "hinglish"));
    playClick();
  };

  const getArticleViews = (article: Article) =>
    statsMap[article.id]?.views ?? article.meta.views ?? 0;

  const getArticleLikes = (article: Article) =>
    statsMap[article.id]?.likesCount ?? article.meta.likes ?? 0;

  return (
    <section
      id="articles"
      data-section-id="articles"
      className="py-24 md:py-32 bg-background relative overflow-hidden scroll-mt-24"
    >
      {/* Signature Network Topology Schematic Backdrop */}
      <NetworkSignalArc
        activeCategory={activeCategory}
        className="hidden md:block absolute top-6 right-0 lg:right-4 w-[480px] lg:w-[620px] xl:w-[680px] h-[225px] lg:h-[290px] xl:h-[318px] z-0 opacity-75 dark:opacity-85"
      />

      <div className="container-responsive relative z-10">
        {/* Header + Language Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-[1px] w-12 bg-primary/40" />
              <span className="text-[11px] font-mono uppercase tracking-[0.4em] text-muted-foreground font-bold">
                Knowledge Base
              </span>
            </div>
            <h2 className="text-fluid-h2 font-display font-bold tracking-tight mb-4 text-foreground">
              Tutorials <span className="text-muted-foreground">&amp; deep dives</span>
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg leading-relaxed font-light max-w-xl">
              Practical networking and frontend notes written in Hinglish and English.
            </p>
          </div>

          {/* Language Toggle */}
          <div
            role="group"
            aria-label="Article reading language"
            className="inline-flex items-center p-1 bg-foreground/[0.03] border border-foreground/10 rounded-full self-start md:self-auto"
          >
            <button
              type="button"
              onClick={() => {
                setLanguage("hinglish");
                playClick();
              }}
              className={`cursor-pointer px-4 py-1.5 rounded-full text-xs font-mono font-semibold transition-all ${
                language === "hinglish"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Hinglish
            </button>
            <button
              type="button"
              onClick={() => {
                setLanguage("english");
                playClick();
              }}
              className={`cursor-pointer px-4 py-1.5 rounded-full text-xs font-mono font-semibold transition-all ${
                language === "english"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2.5 mb-14">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setActiveCategory(cat);
                playClick();
              }}
              className={`cursor-pointer px-4 py-1.5 rounded-full text-xs font-mono transition-all border ${
                activeCategory === cat
                  ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20"
                  : "bg-foreground/[0.02] border-foreground/10 text-muted-foreground hover:text-foreground hover:border-foreground/30"
              }`}
            >
              {cat}
            </button>
          ))}

          {user && user.emailVerified && (
            <button
              type="button"
              onClick={() => {
                setActiveCategory("Saved");
                playClick();
              }}
              className={`cursor-pointer inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-mono transition-all border ${
                activeCategory === "Saved"
                  ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20"
                  : "bg-foreground/[0.02] border-foreground/10 text-muted-foreground hover:text-foreground hover:border-foreground/30"
              }`}
            >
              <Bookmark className={`h-3 w-3 ${activeCategory === "Saved" ? "fill-current" : ""}`} />
              Saved ({bookmarkedIds.size})
            </button>
          )}
        </div>

        <div className="space-y-12">
          {/* Featured Article */}
          {activeCategory === "All" && featuredArticle && (
            <motion.article
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="group relative rounded-[2rem] bg-foreground/[0.02] border border-foreground/10 p-6 sm:p-10 md:p-12 transition-all duration-500 overflow-hidden shadow-xl"
            >
              {/* Background Blur Blob */}
              <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary/15 blur-[100px]" />

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/15 border border-primary/30 text-primary text-[10px] font-mono uppercase tracking-[0.25em] font-bold">
                    <Sparkles className="h-3 w-3" />
                    Featured
                  </span>
                  <span className="text-[11px] font-mono uppercase tracking-[0.4em] text-muted-foreground">
                    {featuredArticle.meta.category}
                  </span>
                  {bookmarkedIds.has(featuredArticle.id) && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-primary">
                      <Bookmark className="h-3 w-3 fill-current" />
                      Saved
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={toggleLanguage}
                  className="cursor-pointer inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-foreground/[0.04] border border-foreground/10 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Languages className="h-3.5 w-3.5" />
                  <span>{language === "hinglish" ? "Switch to English" : "Switch to Hinglish"}</span>
                </button>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={language}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="relative z-10"
                >
                  <h3 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold mb-4 text-foreground tracking-tight leading-tight max-w-3xl">
                    {featuredArticle.title[language]}
                  </h3>

                  <p className="text-muted-foreground text-base sm:text-lg mb-8 leading-relaxed max-w-2xl font-light">
                    {featuredArticle.excerpt[language]}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="relative z-10 pt-6 border-t border-foreground/10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-muted-foreground">
                  <span>{featuredArticle.meta.publishedAt}</span>
                  <span>·</span>
                  <span>{featuredArticle.meta.readTime}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5 text-primary/60" />
                    {getArticleViews(featuredArticle)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Heart className="h-3.5 w-3.5 text-primary/60" />
                    {getArticleLikes(featuredArticle)}
                  </span>
                </div>

                <Button
                  type="button"
                  className="cursor-pointer rounded-full bg-primary text-primary-foreground hover:opacity-90 px-6 h-10 text-xs font-mono uppercase tracking-wider"
                  onClick={() => handleOpenArticle(featuredArticle)}
                >
                  Read tutorial
                  <ArrowRight className="ml-2 h-3.5 w-3.5" />
                </Button>
              </div>
            </motion.article>
          )}

          {/* Empty state for Saved filter */}
          {activeCategory === "Saved" && recentArticles.length === 0 ? (
            <div className="py-16 text-center rounded-3xl border border-dashed border-foreground/15 bg-foreground/[0.01] space-y-3">
              <Bookmark className="h-6 w-6 mx-auto text-muted-foreground/60" />
              <p className="text-sm text-muted-foreground">
                You haven&apos;t bookmarked any tutorials yet. Open any tutorial and click Save to keep it here.
              </p>
            </div>
          ) : (
            /* Article Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {recentArticles.map((article: Article, i: number) => (
                <motion.article
                  key={article.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="group cursor-pointer flex flex-col h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background rounded-3xl"
                  role="link"
                  tabIndex={0}
                  aria-label={`Read article: ${article.title[language]}`}
                  onClick={() => handleOpenArticle(article)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleOpenArticle(article);
                    }
                  }}
                >
                  <div className="relative flex-1 bg-foreground/[0.02] hover:bg-foreground/[0.04] border border-foreground/10 rounded-3xl p-6 sm:p-7 transition-all duration-300 flex flex-col">
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-mono uppercase tracking-wider font-semibold">
                        {article.meta.category}
                      </span>
                      <div className="flex items-center gap-2">
                        {bookmarkedIds.has(article.id) && (
                          <Bookmark
                            className="h-3.5 w-3.5 text-primary fill-current"
                            aria-label="Bookmarked"
                          />
                        )}
                        <span className="text-[11px] font-mono text-muted-foreground">
                          {article.meta.publishedAt}
                        </span>
                      </div>
                    </div>

                    <h4 className="text-lg sm:text-xl font-display font-bold mb-3 group-hover:text-primary transition-colors text-foreground tracking-tight leading-snug">
                      {article.title[language]}
                    </h4>

                    <p className="text-muted-foreground text-sm leading-relaxed mb-6 line-clamp-3 flex-1 font-light">
                      {article.excerpt[language]}
                    </p>

                    <div className="flex items-center justify-between gap-3 pt-4 border-t border-foreground/10 text-xs">
                      <div className="flex items-center gap-3 font-mono text-muted-foreground">
                        <span>{article.meta.readTime}</span>
                        <span className="inline-flex items-center gap-1 text-[11px]">
                          <Eye className="h-3 w-3 text-primary/60" />
                          {getArticleViews(article)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px]">
                          <Heart className="h-3 w-3 text-primary/60" />
                          {getArticleLikes(article)}
                        </span>
                      </div>
                      <span className="font-mono font-semibold text-primary inline-flex items-center gap-1.5 shrink-0">
                        Read <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Article Reading Modal */}
      <TutorialModal
        article={selectedArticle as Article}
        isOpen={!!selectedArticle}
        onClose={handleCloseArticle}
        language={language}
        onLanguageToggle={toggleLanguage}
        stats={selectedArticle ? statsMap[selectedArticle.id] : undefined}
        isBookmarked={selectedArticle ? bookmarkedIds.has(selectedArticle.id) : false}
        bookmarkLoading={selectedArticle ? bookmarkLoadingId === selectedArticle.id : false}
        bookmarkError={bookmarkError}
        onDismissBookmarkError={clearBookmarkError}
        onToggleBookmark={toggleBookmark}
      />
    </section>
  );
}
