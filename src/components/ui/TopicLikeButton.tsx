import { motion, useReducedMotion } from "motion/react";
import { Heart, LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TopicLikeButtonProps {
  hasLiked: boolean;
  count: number;
  loading?: boolean;
  ready?: boolean;
  onToggle: () => void;
  className?: string;
}

/** Controlled like UI. Authentication and Firestore writes live in the engagement hook. */
export function TopicLikeButton({
  hasLiked,
  count,
  loading = false,
  ready = true,
  onToggle,
  className,
}: TopicLikeButtonProps) {
  const shouldReduceMotion = useReducedMotion();
  const safeCount = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;

  return (
    <motion.button
      type="button"
      onClick={onToggle}
      disabled={!ready || loading}
      whileTap={shouldReduceMotion || !ready || loading ? undefined : { scale: 0.95 }}
      aria-pressed={hasLiked}
      aria-label={`${hasLiked ? "Unlike" : "Like"} this tutorial. ${safeCount} ${safeCount === 1 ? "like" : "likes"}.`}
      title={
        !ready
          ? "Preparing a secure like session…"
          : hasLiked
          ? "Remove your like"
          : "Like this tutorial"
      }
      className={cn(
        "inline-flex items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-sm font-medium transition-all duration-300",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60",
        "disabled:cursor-not-allowed disabled:opacity-60",
        hasLiked
          ? "border-emerald-500/35 bg-emerald-500/[0.08] text-emerald-600 dark:text-emerald-400"
          : "border-border/60 bg-muted/25 text-muted-foreground hover:border-emerald-500/40 hover:text-foreground",
        className
      )}
    >
      {loading ? (
        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <Heart
          className={cn("h-4 w-4 transition-colors", hasLiked && "fill-current")}
          aria-hidden="true"
        />
      )}
      <span>{hasLiked ? "Liked" : "Like"}</span>
      <span className="tabular-nums">{safeCount.toLocaleString()}</span>
    </motion.button>
  );
}
