import { useId, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Users } from "lucide-react";
import { useSound } from "@/components/SoundProvider";
import { cn } from "@/lib/utils";

export interface TopicLikeButtonProps {
  category?: string;
  count: number;
  uniqueLikers?: number;
  userClicks: number;
  loading?: boolean;
  ready?: boolean;
  onAppreciate: () => void;
  className?: string;
}

const MAX_APPRECIATIONS = 10;

type TopicTheme = "networking" | "frontend" | "systems" | "ai" | "tutorials";

function resolveTopicTheme(category?: string): TopicTheme {
  switch ((category || "").toLowerCase()) {
    case "networking":
      return "networking";
    case "frontend":
      return "frontend";
    case "systems":
      return "systems";
    case "ai":
      return "ai";
    default:
      return "tutorials";
  }
}

// 10-note ascending major pentatonic scale (C4 -> A5)
const ASCENDING_SCALE_HZ = [
  261.63,
  293.66,
  329.63,
  392.0,
  440.0,
  523.25,
  587.33,
  659.25,
  783.99,
  880.0,
] as const;

// Celebratory 3-note ascending arpeggio (C5 -> E5 -> G5) for max click
const MAX_ARPEGGIO_HZ = [523.25, 659.25, 783.99] as const;

// Lightweight singleton Web Audio API context (zero external audio files)
let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!sharedAudioCtx) {
      const AudioCtx =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      sharedAudioCtx = new AudioCtx();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function playAscendingPop(clickCount: number): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const triggerTone = () => {
      const now = ctx.currentTime;
      const clamped = Math.max(1, Math.min(MAX_APPRECIATIONS, clickCount));
      const progress = (clamped - 1) / (MAX_APPRECIATIONS - 1);
      const peakGain = 0.08 + progress * 0.1; // 0.08 (click 1) -> 0.18 (click 10)

      if (clamped >= MAX_APPRECIATIONS) {
        // Bright, celebratory 3-note ascending arpeggio (C5 -> E5 -> G5)
        MAX_ARPEGGIO_HZ.forEach((freq, idx) => {
          const start = now + idx * 0.065;
          const duration = idx === MAX_ARPEGGIO_HZ.length - 1 ? 0.28 : 0.16;
          const notePeak = idx === MAX_ARPEGGIO_HZ.length - 1 ? 0.18 : 0.14;

          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, start);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.03, start + 0.05);

          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(notePeak, start + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + duration + 0.015);
        });
        return;
      }

      // Crisp bubbly pop with upward pitch-bend (freq -> freq * 1.18 over 0.06s)
      const baseFreq = ASCENDING_SCALE_HZ[clamped - 1];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.06);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    };

    if (ctx.state === "suspended") {
      void ctx.resume().then(triggerTone).catch(() => {});
    } else {
      triggerTone();
    }
  } catch {
    // Never throw on restricted browsers
  }
}

const HEART_PATH =
  "M12 20.8C12 20.8 3.2 15.2 3.2 9.1C3.2 6.2 5.5 4 8.3 4C10 4 11.4 4.9 12 6.2C12.6 4.9 14 4 15.7 4C18.5 4 20.8 6.2 20.8 9.1C20.8 15.2 12 20.8 12 20.8Z";

const AI_STARS = [
  { x: -17, y: -15, rotate: 20, scale: 0.95 },
  { x: 18, y: -13, rotate: -25, scale: 1.05 },
  { x: -16, y: 13, rotate: 40, scale: 0.78 },
  { x: 17, y: 14, rotate: -15, scale: 0.88 },
  { x: 0, y: -21, rotate: 12, scale: 0.82 },
];

const SYSTEMS_TICKS = [
  { angle: -150, dist: 20, color: "#22d3ee" },
  { angle: -90, dist: 21, color: "#34d399" },
  { angle: -30, dist: 20, color: "#22d3ee" },
  { angle: 25, dist: 19, color: "#10b981" },
  { angle: 155, dist: 19, color: "#22d3ee" },
  { angle: 90, dist: 18, color: "#34d399" },
];

const FRONTEND_POPS = [
  { x: -18, y: -13, kind: "bracket-l" as const, color: "#34d399" },
  { x: 18, y: -13, kind: "bracket-r" as const, color: "#22d3ee" },
  { x: -15, y: 12, kind: "pixel" as const, color: "#10b981" },
  { x: 16, y: 12, kind: "pixel" as const, color: "#22d3ee" },
  { x: 0, y: -20, kind: "pixel" as const, color: "#34d399" },
];

const TUTORIAL_HEARTS = [
  { x: -13, y: -18, scale: 0.85, rotate: -14 },
  { x: 1, y: -23, scale: 0.95, rotate: 6 },
  { x: 14, y: -17, scale: 0.8, rotate: 16 },
];

export function TopicLikeButton({
  category,
  count,
  uniqueLikers = 0,
  userClicks,
  loading = false,
  ready = true,
  onAppreciate,
  className,
}: TopicLikeButtonProps) {
  const uid = useId().replace(/:/g, "");
  const shouldReduceMotion = useReducedMotion();
  const { isMuted } = useSound();
  const theme = resolveTopicTheme(category);
  const [burstId, setBurstId] = useState<number>(0);
  const [popup, setPopup] = useState<{ id: number; text: "+1" | "MAX" } | null>(null);

  const fillRatio = userClicks / MAX_APPRECIATIONS;
  const isMaxed = userClicks >= MAX_APPRECIATIONS;
  const totalCount = Number.isFinite(count) ? Math.max(0, count) : 0;

  // Heart path spans y = 4..20.8 (height 16.8) -> fill rises bottom-to-top smoothly across 0..10 clicks
  const fillTop = 21 - fillRatio * 17.4;
  const fillHeight = Math.max(0, 21.5 - fillTop);

  const clipId = `heart-clip-${uid}`;
  const gradId = `heart-grad-${uid}`;

  const handleClick = () => {
    if (!ready || loading) return;
    if (isMaxed) {
      const nextBurstId = burstId + 1;
      setBurstId(nextBurstId);
      setPopup({ id: nextBurstId, text: "MAX" });
      return;
    }

    const nextClicks = userClicks + 1;
    const nextBurstId = burstId + 1;
    setBurstId(nextBurstId);
    setPopup({
      id: nextBurstId,
      text: nextClicks >= MAX_APPRECIATIONS ? "MAX" : "+1",
    });
    if (!isMuted) {
      playAscendingPop(nextClicks);
    }
    onAppreciate();
  };

  return (
    <div className={cn("relative inline-flex flex-col items-start gap-1.5", className)}>
      <motion.button
        type="button"
        onClick={handleClick}
        disabled={!ready || loading}
        whileHover={
          shouldReduceMotion || !ready || loading
            ? undefined
            : { scale: 1.025, y: -1 }
        }
        whileTap={
          shouldReduceMotion || !ready || loading
            ? undefined
            : { scale: 0.96, y: 0 }
        }
        transition={{ type: "spring", stiffness: 520, damping: 24 }}
        aria-label={`Like this tutorial (${totalCount} ${
          totalCount === 1 ? "like" : "likes"
        }, ${userClicks} of ${MAX_APPRECIATIONS} given)`}
        title={
          isMaxed
          ? "Maximum claps reached"
            : `Click to like (${userClicks}/${MAX_APPRECIATIONS})`
        }
        className={cn(
          "group relative cursor-pointer inline-flex min-h-10 items-center gap-2 rounded-full border px-3 py-2 shadow-sm backdrop-blur-sm transition-[background-color,border-color,box-shadow,color] duration-300 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none",
          userClicks > 0
            ? "bg-gradient-to-b from-emerald-400/[0.14] to-emerald-500/[0.06] border-emerald-400/40 text-foreground shadow-[0_4px_20px_rgba(16,185,129,0.12)] hover:border-emerald-300/60 hover:shadow-[0_6px_26px_rgba(16,185,129,0.2)]"
            : "bg-gradient-to-b from-background/90 to-muted/35 border-border/70 text-muted-foreground hover:border-emerald-400/50 hover:text-foreground hover:shadow-[0_6px_22px_rgba(16,185,129,0.12)]"
        )}
      >
        {/* Universal Progressive-Fill Heart + Category Burst Stage */}
        <span className="relative flex items-center justify-center w-6 h-6">
          <motion.span
            key={`heart-pop-${burstId}`}
            initial={false}
            animate={
              burstId > 0 && !shouldReduceMotion
                ? { scale: [1, 1.32, 0.92, 1] }
                : { scale: 1 }
            }
            transition={{ type: "spring", stiffness: 520, damping: 16 }}
            className="relative z-10 flex items-center justify-center"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-[22px] h-[22px] overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <clipPath id={clipId}>
                  <motion.rect
                    x="0"
                    width="24"
                    initial={false}
                    animate={{ y: fillTop, height: fillHeight }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 320, damping: 24 }
                    }
                  />
                </clipPath>
                <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#059669" />
                  <stop offset="52%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#22d3ee" />
                </linearGradient>
              </defs>

              {/* Heart Outline */}
              <path
                d={HEART_PATH}
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinejoin="round"
                className={cn(
                  "transition-colors duration-300",
                  userClicks > 0
                    ? "text-emerald-400/80"
                    : "opacity-60 group-hover:opacity-90 group-hover:text-emerald-400"
                )}
              />

              {/* Progressive Bottom-to-Top Gradient Fill */}
              <path
                d={HEART_PATH}
                fill={`url(#${gradId})`}
                stroke="#34d399"
                strokeWidth="1.2"
                strokeLinejoin="round"
                clipPath={`url(#${clipId})`}
              />
            </svg>
          </motion.span>

          {/* Topic-Based Burst Animations Around the Heart (Reduced-Motion Safe) */}
          {!shouldReduceMotion && (
            <AnimatePresence>
              {/* Networking: Expanding emerald signal ripple rings */}
              {burstId > 0 && theme === "networking" && (
                <span
                  key={`net-ripple-${burstId}`}
                  className="pointer-events-none absolute inset-0"
                >
                  <motion.span
                    initial={{ scale: 0.65, opacity: 0.85 }}
                    animate={{ scale: 2.35, opacity: 0 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-full border border-emerald-400"
                  />
                  <motion.span
                    initial={{ scale: 0.6, opacity: 0.55 }}
                    animate={{ scale: 1.85, opacity: 0 }}
                    transition={{
                      duration: 0.48,
                      delay: 0.06,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="absolute inset-0 rounded-full border border-cyan-400/80"
                  />
                </span>
              )}

              {/* AI: Glowing neural star sparkles bursting outward */}
              {burstId > 0 && theme === "ai" && (
                <span
                  key={`ai-burst-${burstId}`}
                  className="pointer-events-none absolute inset-0"
                >
                  {AI_STARS.map((star, idx) => (
                    <motion.svg
                      key={idx}
                      viewBox="0 0 12 12"
                      initial={{ x: 0, y: 0, scale: 0.35, rotate: 0, opacity: 1 }}
                      animate={{
                        x: star.x,
                        y: star.y,
                        scale: star.scale,
                        rotate: star.rotate,
                        opacity: 0,
                      }}
                      transition={{ duration: 0.54, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 fill-emerald-400 drop-shadow-[0_0_4px_rgba(52,211,153,0.85)]"
                    >
                      <path d="M6 0L7.4 4.6L12 6L7.4 7.4L6 12L4.6 7.4L0 6L4.6 4.6L6 0Z" />
                    </motion.svg>
                  ))}
                </span>
              )}

              {/* Systems: Crisp electric/cyan spark ticks */}
              {burstId > 0 && theme === "systems" && (
                <span
                  key={`sys-ticks-${burstId}`}
                  className="pointer-events-none absolute inset-0"
                >
                  {SYSTEMS_TICKS.map((tick, idx) => {
                    const rad = (tick.angle * Math.PI) / 180;
                    const tx = Math.cos(rad) * tick.dist;
                    const ty = Math.sin(rad) * tick.dist;
                    return (
                      <motion.span
                        key={idx}
                        initial={{ x: 0, y: 0, scaleX: 0.5, opacity: 1 }}
                        animate={{ x: tx, y: ty, scaleX: 1.2, opacity: 0 }}
                        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                          rotate: `${tick.angle}deg`,
                          backgroundColor: tick.color,
                        }}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-[1.5px] rounded-full shadow-[0_0_6px_rgba(34,211,238,0.8)]"
                      />
                    );
                  })}
                </span>
              )}

              {/* Frontend: Clean geometric pixel & bracket pops */}
              {burstId > 0 && theme === "frontend" && (
                <span
                  key={`fe-pops-${burstId}`}
                  className="pointer-events-none absolute inset-0"
                >
                  {FRONTEND_POPS.map((pop, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ x: 0, y: 0, scale: 0.45, opacity: 1 }}
                      animate={{ x: pop.x, y: pop.y, scale: 1, opacity: 0 }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      style={{ color: pop.color }}
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-mono text-[9px] font-bold leading-none"
                    >
                      {pop.kind === "bracket-l" ? (
                        "<"
                      ) : pop.kind === "bracket-r" ? (
                        ">"
                      ) : (
                        <span
                          style={{ backgroundColor: pop.color }}
                          className="block w-1.5 h-1.5 rounded-[1px] rotate-45"
                        />
                      )}
                    </motion.span>
                  ))}
                </span>
              )}

              {/* Tutorials / Default: Classic floating micro-hearts & sparks */}
              {burstId > 0 && theme === "tutorials" && (
                <span
                  key={`tut-hearts-${burstId}`}
                  className="pointer-events-none absolute inset-0"
                >
                  {TUTORIAL_HEARTS.map((item, idx) => (
                    <motion.svg
                      key={idx}
                      viewBox="0 0 24 24"
                      initial={{ x: 0, y: 0, scale: 0.3, rotate: 0, opacity: 1 }}
                      animate={{
                        x: item.x,
                        y: item.y,
                        scale: item.scale,
                        rotate: item.rotate,
                        opacity: 0,
                      }}
                      transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 fill-emerald-400"
                    >
                      <path d={HEART_PATH} />
                    </motion.svg>
                  ))}
                </span>
              )}
            </AnimatePresence>
          )}
        </span>

        {/* Compact like count; engagement details sit on a quieter second line. */}
        <span className="inline-flex items-baseline gap-1 font-mono text-xs font-semibold tabular-nums text-foreground whitespace-nowrap">
          <span>{totalCount.toLocaleString()}</span>
          <span className="text-[11px] font-normal text-muted-foreground">
            {totalCount === 1 ? "Like" : "Likes"}
          </span>
        </span>
      </motion.button>

      <span
        aria-label={`${uniqueLikers} ${uniqueLikers === 1 ? "reader" : "readers"}`}
        className="inline-flex items-center gap-1.5 px-1 font-mono text-[10px] tabular-nums text-muted-foreground/80 whitespace-nowrap"
      >
        <Users className="h-3 w-3 shrink-0 text-emerald-500/70" aria-hidden="true" />
        <span>
          {uniqueLikers.toLocaleString()} {uniqueLikers === 1 ? "reader" : "readers"}
        </span>
      </span>

      {/* Floating +1 / MAX micro-indicator */}
      <AnimatePresence>
        {popup && (
          <motion.span
            key={`float-${popup.id}`}
            aria-hidden="true"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 3, scale: 0.8 }}
            animate={
              shouldReduceMotion
                ? { opacity: [1, 0] }
                : {
                    opacity: [0, 1, 1, 0],
                    y: [3, -6, -14, -25],
                    scale: [0.8, 1, 1, 0.96],
                  }
            }
            exit={{ opacity: 0 }}
            transition={
              shouldReduceMotion
                ? { duration: 0.25 }
                : { duration: 0.7, times: [0, 0.14, 0.7, 1], ease: "easeOut" }
            }
            onAnimationComplete={() => {
              setPopup((current) => (current?.id === popup.id ? null : current));
            }}
            className={cn(
              "pointer-events-none absolute -top-2 left-3 font-mono text-[10px] font-bold",
              popup.text === "MAX" ? "text-emerald-300" : "text-emerald-400"
            )}
          >
            {popup.text}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}


