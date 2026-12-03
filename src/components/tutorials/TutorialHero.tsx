import { motion } from 'motion/react';
import { Bookmark, Clock, Calendar, Eye, User, Sparkles } from 'lucide-react';
import { ArticleMeta, Language } from '@/types/tutorial';

interface TutorialHeroProps {
  title: string;
  excerpt: string;
  meta: ArticleMeta;
  language: Language;
  liveViews?: number;
  isBookmarked?: boolean;
  bookmarkLoading?: boolean;
  onToggleBookmark?: () => void;
}

export function TutorialHero({
  title,
  excerpt,
  meta,
  language,
  liveViews,
  isBookmarked = false,
  bookmarkLoading = false,
  onToggleBookmark,
}: TutorialHeroProps) {
  return (
    <div className="mb-24 pt-12">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="space-y-10"
      >
        {/* Category & Tags */}
        <div className="flex flex-wrap items-center gap-4">
          <span className="px-4 py-1.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest border border-primary/20 flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5" /> {meta.category}
          </span>
          {meta.tags.map(tag => (
            <span key={tag} className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
              #{tag}
            </span>
          ))}
        </div>

        {/* Title */}
        <h1 className="text-fluid-h1 font-display font-bold text-foreground leading-tight tracking-tight max-w-4xl">
          {title}
        </h1>

        {/* Excerpt */}
        <p className="text-base sm:text-lg md:text-xl text-muted-foreground font-light leading-relaxed max-w-3xl border-l-2 border-primary/20 pl-6 sm:pl-8 italic">
          {excerpt}
        </p>

        {/* Meta Info Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-8 pt-10 border-t border-border/50">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-tr from-primary to-blue-500 rounded-full blur opacity-20 group-hover:opacity-40 transition-opacity" />
              <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-card border border-border/50 flex items-center justify-center text-primary overflow-hidden shadow-xl">
                <User className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-foreground uppercase tracking-widest flex items-center gap-2">
                {meta.author} <Sparkles className="w-3.5 h-3.5 text-primary" />
              </p>
              <p className="text-[9px] sm:text-[10px] text-muted-foreground font-mono uppercase tracking-[0.2em]">Principal Engineer</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 sm:gap-6 text-[9px] sm:text-[10px] font-mono text-muted-foreground uppercase tracking-[0.3em]">
            <span className="flex items-center gap-2.5"><Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary/50" /> {meta.publishedAt}</span>
            <span className="flex items-center gap-2.5"><Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary/50" /> {meta.readTime}</span>
            <span className="flex items-center gap-2.5"><Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary/50" /> {liveViews ?? meta.views ?? 0} views</span>
            {onToggleBookmark && (
              <button
                type="button"
                onClick={onToggleBookmark}
                disabled={bookmarkLoading}
                aria-pressed={isBookmarked}
                aria-label={isBookmarked ? "Remove bookmark" : "Save tutorial"}
                className={`cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[10px] font-mono uppercase tracking-[0.2em] transition-all disabled:opacity-60 ${
                  isBookmarked
                    ? "bg-primary/15 border-primary/40 text-primary"
                    : "bg-muted/20 border-border/50 text-muted-foreground hover:text-foreground hover:border-border"
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? "fill-current" : ""}`} />
                {isBookmarked ? "Saved" : "Save"}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
