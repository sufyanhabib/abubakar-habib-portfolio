import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, GitBranch, Server, Terminal, Wifi } from "lucide-react";

const CRAFT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const LAB_STATES = [
  {
    id: "dhcp",
    cmd: "ipconfig /renew",
    badge: "DNS & DHCP Lease Active",
    subLeft: "192.168.10.24/24 · DNS 192.168.10.2",
    subRight: "TTL 86400s",
    icon: Wifi,
  },
  {
    id: "server",
    cmd: "Get-Service ADWS",
    badge: "Windows Server 2022 · Online",
    subLeft: "DC01.habib.local · Firewall Enforced",
    subRight: "HEALTHY",
    icon: Server,
  },
  {
    id: "git",
    cmd: "git push origin main",
    badge: "Git Push · Main Synced",
    subLeft: "main → origin/main · fast-forward",
    subRight: "UP TO DATE",
    icon: GitBranch,
  },
] as const;

export function ServerCliLabStage({
  reducedMotion,
  isInView,
}: {
  reducedMotion: boolean;
  isInView: boolean;
}) {
  const [idx, setIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (reducedMotion || isHovered || !isInView) return;
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % LAB_STATES.length);
    }, 2700);
    return () => window.clearInterval(timer);
  }, [reducedMotion, isHovered, isInView]);

  const cycleManually = () => {
    setIdx((prev) => (prev + 1) % LAB_STATES.length);
  };

  const current = LAB_STATES[idx];
  const StatusIcon = current.icon;

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={cycleManually}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          cycleManually();
        }
      }}
      aria-label="Interactive Server and CLI lab status stage. Click to advance state."
      className="cursor-pointer relative w-full h-[220px] rounded-2xl bg-foreground/[0.025] dark:bg-white/[0.025] border border-foreground/[0.08] dark:border-white/[0.08] p-4 sm:p-5 flex flex-col justify-between overflow-hidden select-none"
    >
      {/* Gradient Top-Border Sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-foreground/30 dark:via-white/35 to-transparent"
      />

      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground">
          <Terminal className="w-3.5 h-3.5 text-foreground/70" />
          <span>Server &amp; CLI Lab</span>
        </span>
        <span className="text-[10px] font-mono text-muted-foreground">VS Code · PT Lab</span>
      </div>

      {/* Center Stage: CLI Command -> Status Pill */}
      <div className="my-auto flex flex-col items-center justify-center gap-2.5">
        <div className="flex flex-wrap items-center gap-2 w-full justify-center">
          {/* CLI Prompt Pill */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-background/90 dark:bg-black/50 border border-foreground/[0.1] dark:border-white/[0.1] text-[11px] font-mono">
            <span className="text-muted-foreground">$</span>
            <span className="text-foreground/90">{current.cmd}</span>
          </div>

          <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0 hidden sm:block" />

          {/* Animated Status Pill (Disciplined emerald-accented pill) */}
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={
                reducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: 4, filter: "blur(4px)" }
              }
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -4, filter: "blur(4px)" }
              }
              transition={{ duration: 0.3, ease: CRAFT_EASE }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[11px] font-mono font-semibold shadow-sm"
            >
              <StatusIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{current.badge}</span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Telemetry Sub-strip */}
        <div className="w-full max-w-[320px] px-3 py-1.5 rounded-lg bg-foreground/[0.03] dark:bg-white/[0.03] border border-foreground/[0.06] dark:border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-muted-foreground">
          <span className="truncate">{current.subLeft}</span>
          <span className="text-foreground/80 shrink-0 ml-2">{current.subRight}</span>
        </div>
      </div>

      {/* Bottom Readout */}
      <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground pt-2 border-t border-foreground/[0.06] dark:border-white/[0.06]">
        <span>Lab Environment · {idx + 1}/3</span>
        <span className="text-foreground/80">Click to step</span>
      </div>
    </div>
  );
}
