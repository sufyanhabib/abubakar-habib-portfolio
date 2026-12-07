import { useEffect, useId, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Users } from "lucide-react";
import {
  doc,
  increment,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { BLUEPRINT_LIMITS, db } from "@/firebase";
import { useSound } from "@/components/SoundProvider";
import { cn } from "@/lib/utils";

export interface TopicLikeButtonProps {
  slug: string;
  category?: string;
  initialCount?: number;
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

function readStoredLikes(storageKey: string): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(storageKey);
    const parsed = Number.parseInt(raw || "0", 10);
    if (Number.isNaN(parsed) || parsed < 0) return 0;
    return Math.min(MAX_APPRECIATIONS, parsed);
  } catch {
    return 0;
  }
}

function writeStoredLikes(storageKey: string, count: number): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey, String(count));
  } catch {
    // Graceful no-op in restricted storage environments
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
  slug,
  category,
  initialCount = 0,
  className,
}: TopicLikeButtonProps) {
  const uid = useId().replace(/:/g, "");
  const shouldReduceMotion = useReducedMotion();
  const { isMuted } = useSound();
  const storageKey = `habibstack_likes_${slug}`;
  const theme = resolveTopicTheme(category);

  const [userClicks, setUserClicks] = useState<number>(() =>
    readStoredLikes(storageKey)
  );
  const [globalLikes, setGlobalLikes] = useState<number>(() =>
    Math.max(0, initialCount)
  );
  const [uniqueLikers, setUniqueLikers] = useState<number>(0);
  const [burstId, setBurstId] = useState<number>(0);

  const docExistsRef = useRef<boolean>(false);
  const hasRemoteSyncRef = useRef<boolean>(false);

  const validDocId =
    slug &&
    slug.length >= BLUEPRINT_LIMITS.id.minLength &&
    slug.length <= BLUEPRINT_LIMITS.id.maxLength &&
    BLUEPRINT_LIMITS.id.pattern.test(slug)
      ? slug
      : null;

  useEffect(() => {
    setUserClicks(readStoredLikes(storageKey));
    setBurstId(0);
  }, [storageKey]);

  // Keep fallback count aligned if parent stats update before remote doc exists
  useEffect(() => {
    if (!hasRemoteSyncRef.current) {
      setGlobalLikes(Math.max(0, initialCount));
    }
  }, [initialCount]);

  // Subscribe to real-time global likes & unique readers from Firestore /articleStats/{slug}
  useEffect(() => {
    docExistsRef.current = false;
    hasRemoteSyncRef.current = false;
    setUniqueLikers(0);

    if (!validDocId) return;

    const statsRef = doc(db, "articleStats", validDocId);
    const unsubscribe = onSnapshot(
      statsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          docExistsRef.current = true;
          hasRemoteSyncRef.current = true;
          const data = snapshot.data();
          const remoteCount =
            typeof data.likesCount === "number"
              ? data.likesCount
              : typeof data.likes === "number"
              ? data.likes
              : 0;
          const remoteUnique =
            typeof data.uniqueLikers === "number" ? data.uniqueLikers : 0;
          setGlobalLikes(Math.max(0, remoteCount));
          setUniqueLikers(Math.max(0, remoteUnique));
        } else {
          docExistsRef.current = false;
          hasRemoteSyncRef.current = false;
          setUniqueLikers(0);
        }
      },
      (error) => {
        // Non-blocking fallback: keep local optimistic counter functional if offline
        console.warn("Unable to subscribe to live article likes:", error);
      }
    );

    return () => unsubscribe();
  }, [validDocId]);

  const fillRatio = userClicks / MAX_APPRECIATIONS;
  const isMaxed = userClicks >= MAX_APPRECIATIONS;
  const totalCount = Math.max(0, globalLikes);

  // Heart path spans y = 4..20.8 (height 16.8) -> fill rises bottom-to-top smoothly across 0..10 clicks
  const fillTop = 21 - fillRatio * 17.4;
  const fillHeight = Math.max(0, 21.5 - fillTop);

  const clipId = `heart-clip-${uid}`;
  const gradId = `heart-grad-${uid}`;

  const persistGlobalLikeIncrement = async (
    docId: string,
    isFirstClick: boolean
  ) => {
    const statsRef = doc(db, "articleStats", docId);
    const updatePayload = isFirstClick
      ? {
          likesCount: increment(1),
          uniqueLikers: increment(1),
          updatedAt: serverTimestamp(),
        }
      : {
          likesCount: increment(1),
          updatedAt: serverTimestamp(),
        };

    try {
      if (docExistsRef.current) {
        await setDoc(statsRef, updatePayload, { merge: true });
      } else {
        // Bootstrap doc with views: 0, likesCount: 1 (and uniqueLikers: 1 on first click); retry update-only merge on race
        docExistsRef.current = true;
        await setDoc(
          statsRef,
          {
            articleId: docId,
            views: 0,
            ...updatePayload,
          },
          { merge: true }
        );
      }
    } catch {
      try {
        docExistsRef.current = true;
        await setDoc(statsRef, updatePayload, { merge: true });
      } catch (retryError) {
        console.warn("Unable to sync tutorial like to Firestore:", retryError);
      }
    }
  };

  const handleClick = () => {
    if (isMaxed) {
      setBurstId((prev) => prev + 1);
      return;
    }
    const isFirstClick = userClicks === 0;
    const next = Math.min(MAX_APPRECIATIONS, userClicks + 1);
    setUserClicks(next);
    writeStoredLikes(storageKey, next);
    setGlobalLikes((prev) => prev + 1);
    if (isFirstClick) {
      setUniqueLikers((prev) => prev + 1);
    }
    setBurstId((prev) => prev + 1);
    if (!isMuted) {
      playAscendingPop(next);
    }

    if (validDocId) {
      void persistGlobalLikeIncrement(validDocId, isFirstClick);
    }
  };

  return (
    <div className={cn("relative inline-flex items-center", className)}>
      <motion.button
        type="button"
        onClick={handleClick}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
        aria-label={`Like this tutorial (${totalCount} ${
          totalCount === 1 ? "like" : "likes"
        }, ${userClicks} of ${MAX_APPRECIATIONS} given)`}
        title={
          isMaxed
            ? `Max likes given (${MAX_APPRECIATIONS}/${MAX_APPRECIATIONS})`
            : `Click to like (${userClicks}/${MAX_APPRECIATIONS})`
        }
        className={cn(
          "group relative cursor-pointer inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border transition-all duration-300 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60",
          userClicks > 0
            ? "bg-emerald-500/[0.08] border-emerald-500/35 text-foreground shadow-[0_0_24px_rgba(16,185,129,0.12)]"
            : "bg-muted/25 border-border/60 text-muted-foreground hover:border-emerald-500/40 hover:text-foreground"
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

        {/* Visible Count + Clear Like/Likes Label & Unique Readers */}
        <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold tabular-nums tracking-wider text-foreground whitespace-nowrap">
          <span>
            {totalCount.toLocaleString()}{" "}
            <span className="text-muted-foreground font-normal">
              {totalCount === 1 ? "Like" : "Likes"}
            </span>
          </span>
          <span aria-hidden="true" className="text-muted-foreground/40">
            ·
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-normal text-muted-foreground/85">
            <Users className="w-3 h-3 text-emerald-500/70 shrink-0" aria-hidden="true" />
            <span>
              {uniqueLikers.toLocaleString()}{" "}
              {uniqueLikers === 1 ? "reader" : "readers"}
            </span>
          </span>
        </span>

        {/* Subtle progress badge once clicked */}
        {userClicks > 0 && (
          <span
            className={cn(
              "font-mono text-[10px] tabular-nums px-1.5 py-0.5 rounded-md border transition-colors",
              isMaxed
                ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400"
                : "bg-foreground/[0.04] border-foreground/10 text-muted-foreground"
            )}
          >
            +{userClicks}
          </span>
        )}
      </motion.button>

      {/* Floating +1 / MAX micro-indicator */}
      {!shouldReduceMotion && (
        <AnimatePresence>
          {burstId > 0 && (
            <motion.span
              key={`float-${burstId}`}
              initial={{ opacity: 0.95, y: 0, scale: 0.85 }}
              animate={{ opacity: 0, y: -26, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="pointer-events-none absolute -top-2 left-4 font-mono text-[10px] font-bold text-emerald-400"
            >
              {isMaxed ? "MAX" : "+1"}
            </motion.span>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
