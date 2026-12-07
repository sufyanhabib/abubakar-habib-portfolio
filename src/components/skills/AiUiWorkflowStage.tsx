import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Cpu, LayoutGrid, MessageSquareCode, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const CRAFT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const AI_UI_STAGES = [
  {
    id: "prompt-context",
    label: "Prompt Context",
    icon: MessageSquareCode,
    detail: "Structured system context, user intent & UI state schemas",
    stat: "CONTEXT READY",
    progress: 33,
  },
  {
    id: "intelligent-system",
    label: "Intelligent System",
    icon: Cpu,
    detail: "Model reasoning, deterministic tool routing & typed outputs",
    stat: "REASONING",
    progress: 66,
  },
  {
    id: "adaptive-ui",
    label: "Adaptive UI",
    icon: LayoutGrid,
    detail: "Composable React patterns & fluid context-aware interfaces",
    stat: "ADAPTIVE",
    progress: 100,
  },
] as const;

export function AiUiWorkflowStage({
  reducedMotion,
  isInView,
}: {
  reducedMotion: boolean;
  isInView: boolean;
}) {
  const [activeStage, setActiveStage] = useState(2);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (reducedMotion || isPaused || !isInView) return;
    const timer = window.setInterval(() => {
      setActiveStage((prev) => (prev + 1) % AI_UI_STAGES.length);
    }, 2900);
    return () => window.clearInterval(timer);
  }, [reducedMotion, isPaused, isInView]);

  const current = AI_UI_STAGES[activeStage];

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full h-[220px] rounded-2xl bg-foreground/[0.025] dark:bg-white/[0.025] border border-foreground/[0.08] dark:border-white/[0.08] p-4 sm:p-5 flex flex-col justify-between overflow-hidden select-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-foreground/20 dark:via-white/25 to-transparent"
      />

      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground">
          <Sparkles className="w-3.5 h-3.5 text-foreground/70" />
          <span>AI + UI Engineering Workflow</span>
        </span>
        <span className="px-2 py-0.5 rounded-md bg-foreground/[0.05] dark:bg-white/[0.06] border border-foreground/[0.08] dark:border-white/[0.08] text-[10px] font-mono text-foreground/85 shrink-0">
          {current.stat}
        </span>
      </div>

      {/* Center: 3-Stage AI + UI Workflow Strip */}
      <div className="my-auto space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {AI_UI_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isCompleted = idx <= activeStage;
            const isCurrent = idx === activeStage;

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStage(idx)}
                className={cn(
                  "cursor-pointer group/step relative flex items-center justify-between gap-1.5 px-2.5 sm:px-3 py-2.5 rounded-xl border text-left transition-all duration-300",
                  isCurrent
                    ? "bg-background/95 dark:bg-white/[0.07] border-foreground/25 dark:border-white/25 shadow-xs"
                    : isCompleted
                    ? "bg-foreground/[0.03] dark:bg-white/[0.03] border-foreground/[0.08] dark:border-white/[0.08]"
                    : "bg-transparent border-foreground/[0.05] dark:border-white/[0.05] opacity-60"
                )}
              >
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                  <Icon
                    className={cn(
                      "w-3.5 h-3.5 shrink-0 transition-colors",
                      isCompleted ? "text-foreground" : "text-muted-foreground"
                    )}
                  />
                  <span className="text-[11px] sm:text-xs font-medium text-foreground truncate">
                    {stage.label}
                  </span>
                </div>
                <CheckCircle2
                  className={cn(
                    "w-3.5 h-3.5 shrink-0 transition-opacity duration-300 hidden sm:block",
                    isCompleted ? "opacity-90 text-foreground" : "opacity-20 text-muted-foreground"
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Smooth Progress Morphing Bar */}
        <div className="w-full h-1.5 rounded-full bg-foreground/[0.06] dark:bg-white/[0.06] overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-foreground/80 dark:bg-white/85"
            initial={false}
            animate={{ width: `${current.progress}%` }}
            transition={{ duration: 0.55, ease: CRAFT_EASE }}
          />
        </div>
      </div>

      {/* Bottom Readout */}
      <div className="flex items-center justify-between gap-3 pt-2 border-t border-foreground/[0.06] dark:border-white/[0.06]">
        <AnimatePresence mode="wait">
          <motion.span
            key={current.id}
            initial={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 3, filter: "blur(4px)" }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -3, filter: "blur(4px)" }
            }
            transition={{ duration: 0.3, ease: CRAFT_EASE }}
            className="text-[11px] font-mono text-muted-foreground truncate"
          >
            {current.detail}
          </motion.span>
        </AnimatePresence>
        <span className="text-[10px] font-mono text-foreground/75 shrink-0">
          Stage {activeStage + 1}/3
        </span>
      </div>
    </div>
  );
}
