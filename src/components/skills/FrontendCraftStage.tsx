import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Layers, Sliders } from "lucide-react";
import { cn } from "@/lib/utils";

const CRAFT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type MorphMode = "compact" | "expanded" | "tokens";

export function FrontendCraftStage({
  reducedMotion,
  isInView,
}: {
  reducedMotion: boolean;
  isInView: boolean;
}) {
  const [mode, setMode] = useState<MorphMode>("compact");
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (reducedMotion || isHovered || !isInView) return;
    const order: MorphMode[] = ["compact", "expanded", "tokens"];
    const timer = window.setInterval(() => {
      setMode((prev) => order[(order.indexOf(prev) + 1) % order.length]);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [reducedMotion, isHovered, isInView]);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative w-full h-[220px] rounded-2xl bg-foreground/[0.025] dark:bg-white/[0.025] border border-foreground/[0.08] dark:border-white/[0.08] p-4 sm:p-5 flex flex-col justify-between overflow-hidden select-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-foreground/20 dark:via-white/25 to-transparent"
      />

      {/* Top Bar: Interactive State Switcher Pill + Monochrome Stack Icons */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center p-0.5 rounded-lg bg-foreground/[0.05] dark:bg-white/[0.05] border border-foreground/[0.08] dark:border-white/[0.08]">
          {(["compact", "expanded", "tokens"] as MorphMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={cn(
                "cursor-pointer px-2 py-0.5 rounded-md text-[10px] font-mono capitalize transition-all duration-200",
                mode === m
                  ? "bg-foreground text-background font-semibold shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Monochrome Brand Stack Icons (React, TypeScript, Tailwind CSS, Framer Motion) */}
        <div className="flex items-center gap-1.5 text-muted-foreground shrink-0">
          <span
            title="React"
            className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-foreground/[0.04] dark:bg-white/[0.04] border border-foreground/[0.08] dark:border-white/[0.08]"
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="1.6">
              <circle cx="12" cy="12" r="2" className="fill-current" />
              <ellipse cx="12" cy="12" rx="10" ry="4.2" />
              <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" />
              <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" />
            </svg>
          </span>
          <span
            title="TypeScript"
            className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-foreground/[0.04] dark:bg-white/[0.04] border border-foreground/[0.08] dark:border-white/[0.08] text-[9px] font-mono font-bold tracking-tighter"
          >
            TS
          </span>
          <span
            title="Tailwind CSS"
            className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-foreground/[0.04] dark:bg-white/[0.04] border border-foreground/[0.08] dark:border-white/[0.08]"
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
              <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.47 6 12 6zM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.47 12 7 12z" />
            </svg>
          </span>
          <span
            title="Framer Motion"
            className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-foreground/[0.04] dark:bg-white/[0.04] border border-foreground/[0.08] dark:border-white/[0.08]"
          >
            <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current">
              <path d="M4 2h16v6.67h-8L4 2zm0 6.67h8l8 6.66H4V8.67zm0 6.66h8V22l-8-6.67z" />
            </svg>
          </span>
        </div>
      </div>

      {/* Center: Morphing Component Stage */}
      <div className="my-auto flex items-center justify-center">
        <motion.div
          layout
          transition={{ duration: 0.45, ease: CRAFT_EASE }}
          className={cn(
            "w-full rounded-xl bg-background/80 dark:bg-black/40 border border-foreground/[0.09] dark:border-white/[0.09] px-3.5 py-3 shadow-sm",
            mode === "compact" && "max-w-[252px]",
            mode === "expanded" && "max-w-full",
            mode === "tokens" && "max-w-[268px]"
          )}
        >
          <AnimatePresence mode="wait">
            {mode === "compact" && (
              <motion.div
                key="compact"
                initial={{ opacity: 0, filter: "blur(3px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(3px)" }}
                transition={{ duration: 0.25, ease: CRAFT_EASE }}
                className="flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-foreground/[0.07] dark:bg-white/[0.08] flex items-center justify-center shrink-0">
                    <Layers className="w-3.5 h-3.5 text-foreground/80" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-foreground truncate">
                      &lt;SurfaceCard /&gt;
                    </div>
                    <div className="text-[10px] font-mono text-muted-foreground whitespace-nowrap truncate">
                      60fps · spring
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-foreground/[0.06] dark:bg-white/[0.07] text-foreground/80 shrink-0">
                  UI
                </span>
              </motion.div>
            )}

            {mode === "expanded" && (
              <motion.div
                key="expanded"
                initial={{ opacity: 0, filter: "blur(3px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(3px)" }}
                transition={{ duration: 0.25, ease: CRAFT_EASE }}
                className="space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-foreground truncate">
                    Responsive Layout Group
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground whitespace-nowrap shrink-0">
                    FLUID GRID
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {["Header", "Stage", "Action"].map((slot) => (
                    <div
                      key={slot}
                      className="px-2 py-1.5 rounded-md bg-foreground/[0.04] dark:bg-white/[0.04] border border-foreground/[0.06] dark:border-white/[0.06] text-[10px] font-mono text-muted-foreground text-center"
                    >
                      {slot}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {mode === "tokens" && (
              <motion.div
                key="tokens"
                initial={{ opacity: 0, filter: "blur(3px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(3px)" }}
                transition={{ duration: 0.25, ease: CRAFT_EASE }}
                className="space-y-1.5 font-mono text-[10px]"
              >
                <div className="flex items-center justify-between gap-2 text-muted-foreground">
                  <span className="whitespace-nowrap">ease-out-expo</span>
                  <span className="text-foreground whitespace-nowrap">[0.22, 1, 0.36, 1]</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-muted-foreground">
                  <span className="whitespace-nowrap">surface-border</span>
                  <span className="text-foreground whitespace-nowrap">1px solid white/8%</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Bottom Readout */}
      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground pt-2 border-t border-foreground/[0.06] dark:border-white/[0.06]">
        <span className="flex items-center gap-1.5 whitespace-nowrap">
          <Sliders className="w-3 h-3 shrink-0" />
          <span>Layout Morphing</span>
        </span>
        <span className="text-foreground/80 whitespace-nowrap">Framer Motion</span>
      </div>
    </div>
  );
}
