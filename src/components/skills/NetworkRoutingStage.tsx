import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Route } from "lucide-react";
import { cn } from "@/lib/utils";

const CRAFT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const ROUTE_STEPS = [
  {
    id: 0,
    step: "01",
    cmd: "cisco-sw-01# show interfaces trunk",
    label: "Step 1: VLAN Segmentation",
    meta: "VLAN 10 / 20 · Trunk Active",
    metric: "802.1Q TRUNK",
  },
  {
    id: 1,
    step: "02",
    cmd: "cisco-rtr-01# show ip route",
    label: "Step 2: OSPF & Static Routing",
    meta: "Area 0 · Route Table Synced",
    metric: "AREA 0 SYNC",
  },
  {
    id: 2,
    step: "03",
    cmd: "cisco-rtr-01# ping 10.0.20.10",
    label: "Step 3: Ping & Traceroute Verified",
    meta: "0% Packet Loss · 12ms",
    metric: "12ms RTT",
  },
] as const;

export function NetworkRoutingStage({
  reducedMotion,
  isInView,
}: {
  reducedMotion: boolean;
  isInView: boolean;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (reducedMotion || isPaused || !isInView) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % ROUTE_STEPS.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [reducedMotion, isPaused, isInView]);

  const current = ROUTE_STEPS[stepIdx];

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full h-[220px] rounded-2xl bg-foreground/[0.025] dark:bg-white/[0.025] border border-foreground/[0.08] dark:border-white/[0.08] p-4 sm:p-5 flex flex-col justify-between overflow-hidden select-none"
    >
      {/* Top Edge Radial Highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-foreground/20 dark:via-white/25 to-transparent"
      />

      {/* Top Bar: Cisco Lab Header & Monospace Status Pill */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground min-w-0">
          <Route className="w-3.5 h-3.5 text-foreground/70 shrink-0" />
          <span className="truncate">{current.cmd}</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-foreground/[0.05] dark:bg-white/[0.06] border border-foreground/[0.08] dark:border-white/[0.08] text-[10px] font-mono tracking-wider text-foreground/85 shrink-0 whitespace-nowrap">
          <span>{current.metric}</span>
        </div>
      </div>

      {/* Middle: Clean Node-Link Vector Topology Diagram */}
      <div className="relative my-auto py-2">
        <svg
          viewBox="0 0 420 68"
          className="w-full h-14 overflow-visible"
          aria-label="Network route path diagram"
        >
          {/* Base Links */}
          <line
            x1="36"
            y1="34"
            x2="148"
            y2="34"
            className="stroke-foreground/15 dark:stroke-white/15"
            strokeWidth="1.5"
          />
          <line
            x1="148"
            y1="34"
            x2="268"
            y2="16"
            className="stroke-foreground/15 dark:stroke-white/15"
            strokeWidth="1.5"
          />
          <line
            x1="148"
            y1="34"
            x2="268"
            y2="52"
            className="stroke-foreground/10 dark:stroke-white/10"
            strokeWidth="1.25"
            strokeDasharray="3 3"
          />
          <line
            x1="268"
            y1="16"
            x2="384"
            y2="34"
            className="stroke-foreground/15 dark:stroke-white/15"
            strokeWidth="1.5"
          />
          <line
            x1="268"
            y1="52"
            x2="384"
            y2="34"
            className="stroke-foreground/10 dark:stroke-white/10"
            strokeWidth="1.25"
            strokeDasharray="3 3"
          />

          {/* Active Illuminated Route Path */}
          <motion.path
            d="M 36 34 L 148 34 L 268 16 L 384 34"
            fill="none"
            className="stroke-foreground/80 dark:stroke-white/85"
            strokeWidth="2"
            strokeLinecap="round"
            initial={false}
            animate={{
              pathLength: stepIdx === 0 ? 0.34 : stepIdx === 1 ? 0.68 : 1,
            }}
            transition={{ duration: 0.65, ease: CRAFT_EASE }}
          />

          {/* Nodes */}
          {[
            { x: 36, y: 34, tag: "VLAN 10/20" },
            { x: 148, y: 34, tag: "SW-TRUNK" },
            { x: 268, y: 16, tag: "OSPF-R1" },
            { x: 384, y: 34, tag: "10.0.20.10" },
          ].map((node, idx) => {
            const isActive = idx <= stepIdx + 1;
            const isCurrent = idx === stepIdx + 1;
            return (
              <g key={node.tag} transform={`translate(${node.x}, ${node.y})`}>
                {isCurrent && (
                  <motion.circle
                    r="11"
                    className="fill-foreground/10 dark:fill-white/10"
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1.15, opacity: 1 }}
                    transition={{ duration: 0.4, ease: CRAFT_EASE }}
                  />
                )}
                <circle
                  r="5.5"
                  className={cn(
                    "transition-colors duration-300",
                    isActive
                      ? "fill-foreground dark:fill-white stroke-background"
                      : "fill-background stroke-foreground/30 dark:stroke-white/30"
                  )}
                  strokeWidth="2"
                />
                <text
                  y="21"
                  textAnchor="middle"
                  className="fill-muted-foreground font-mono text-[8.5px] tracking-widest"
                >
                  {node.tag}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom: Blur-In Stepper Readout + Interactive Step Pills */}
      <div className="flex items-center justify-between gap-3 pt-2 border-t border-foreground/[0.06] dark:border-white/[0.06]">
        <div className="min-w-0 flex-1">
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
              transition={{ duration: 0.35, ease: CRAFT_EASE }}
              className="truncate"
            >
              <div className="text-xs font-medium text-foreground truncate">
                {current.label}
              </div>
              <div className="text-[11px] font-mono text-muted-foreground truncate">
                {current.meta}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Step Selector Pills */}
        <div className="flex items-center gap-1" role="tablist" aria-label="Network route verification steps">
          {ROUTE_STEPS.map((s, idx) => (
            <button
              key={s.step}
              type="button"
              role="tab"
              aria-selected={stepIdx === idx}
              onClick={() => setStepIdx(idx)}
              className={cn(
                "cursor-pointer px-2 py-1 rounded-md text-[10px] font-mono transition-all duration-200",
                stepIdx === idx
                  ? "bg-foreground text-background font-semibold"
                  : "text-muted-foreground hover:text-foreground bg-foreground/[0.04] dark:bg-white/[0.04]"
              )}
            >
              {s.step}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
