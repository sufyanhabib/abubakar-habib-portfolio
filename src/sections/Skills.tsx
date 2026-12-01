import React, { useState, useEffect } from "react";
import { Section } from "@/components/Section";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  Route,
  CheckCircle2,
  Server,
  GitBranch,
  Layers,
  Sliders,
  Terminal,
  Sparkles,
  Cpu,
  LayoutGrid,
  Wifi,
  ArrowRight,
  MessageSquareCode,
} from "lucide-react";
import { cn } from "@/lib/utils";

const CRAFT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* -------------------------------------------------------------------------- */
/*  1. Network Infrastructure — 3-Step Network Stepper Stage                  */
/* -------------------------------------------------------------------------- */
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

function NetworkRoutingStage({ reducedMotion }: { reducedMotion: boolean }) {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (reducedMotion || isPaused) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % ROUTE_STEPS.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [reducedMotion, isPaused]);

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
        <div className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground">
          <Route className="w-3.5 h-3.5 text-foreground/70" />
          <span>{current.cmd}</span>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-foreground/[0.05] dark:bg-white/[0.06] border border-foreground/[0.08] dark:border-white/[0.08] text-[10px] font-mono tracking-wider text-foreground/85">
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

/* -------------------------------------------------------------------------- */
/*  2. Frontend Engineering — Interactive UI State & Component Morpher        */
/* -------------------------------------------------------------------------- */
type MorphMode = "compact" | "expanded" | "tokens";

function FrontendCraftStage({ reducedMotion }: { reducedMotion: boolean }) {
  const [mode, setMode] = useState<MorphMode>("compact");
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (reducedMotion || isHovered) return;
    const order: MorphMode[] = ["compact", "expanded", "tokens"];
    const timer = window.setInterval(() => {
      setMode((prev) => order[(order.indexOf(prev) + 1) % order.length]);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [reducedMotion, isHovered]);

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
        <div className="flex items-center gap-1.5 text-muted-foreground">
          {/* React SVG */}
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
          {/* TypeScript Monogram */}
          <span
            title="TypeScript"
            className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-foreground/[0.04] dark:bg-white/[0.04] border border-foreground/[0.08] dark:border-white/[0.08] text-[9px] font-mono font-bold tracking-tighter"
          >
            TS
          </span>
          {/* Tailwind CSS Wave SVG */}
          <span
            title="Tailwind CSS"
            className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-foreground/[0.04] dark:bg-white/[0.04] border border-foreground/[0.08] dark:border-white/[0.08]"
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
              <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.47 6 12 6zM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.47 12 7 12z" />
            </svg>
          </span>
          {/* Framer Motion Geometric Mark */}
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
            mode === "compact" && "max-w-[230px]",
            mode === "expanded" && "max-w-full",
            mode === "tokens" && "max-w-[265px]"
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
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-foreground/[0.07] dark:bg-white/[0.08] flex items-center justify-center">
                    <Layers className="w-3.5 h-3.5 text-foreground/80" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-foreground">&lt;SurfaceCard /&gt;</div>
                    <div className="text-[10px] font-mono text-muted-foreground">60fps · spring(280, 26)</div>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-foreground/[0.06] dark:bg-white/[0.07] text-foreground/80">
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
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-foreground">Responsive Layout Group</span>
                  <span className="text-[10px] font-mono text-muted-foreground">FLUID GRID</span>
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
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>ease-out-expo</span>
                  <span className="text-foreground">[0.22, 1, 0.36, 1]</span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>surface-border</span>
                  <span className="text-foreground">1px solid white/8%</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Bottom Readout */}
      <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground pt-2 border-t border-foreground/[0.06] dark:border-white/[0.06]">
        <span className="flex items-center gap-1.5">
          <Sliders className="w-3 h-3" />
          <span>Layout Morphing</span>
        </span>
        <span className="text-foreground/80">Framer Motion</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. Systems & Tools — Server & CLI Lab Stage                               */
/* -------------------------------------------------------------------------- */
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

function ServerCliLabStage({ reducedMotion }: { reducedMotion: boolean }) {
  const [idx, setIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (reducedMotion || isHovered) return;
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % LAB_STATES.length);
    }, 2700);
    return () => window.clearInterval(timer);
  }, [reducedMotion, isHovered]);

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

          {/* Animated Status Pill */}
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-foreground text-background text-[11px] font-mono font-semibold shadow-sm"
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

/* -------------------------------------------------------------------------- */
/*  4. Future Direction — AI + UI Engineering Workflow Strip                  */
/* -------------------------------------------------------------------------- */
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

function AiUiWorkflowStage({ reducedMotion }: { reducedMotion: boolean }) {
  const [activeStage, setActiveStage] = useState(2);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (reducedMotion || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveStage((prev) => (prev + 1) % AI_UI_STAGES.length);
    }, 2900);
    return () => window.clearInterval(timer);
  }, [reducedMotion, isPaused]);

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
        <span className="px-2 py-0.5 rounded-md bg-foreground/[0.05] dark:bg-white/[0.06] border border-foreground/[0.08] dark:border-white/[0.08] text-[10px] font-mono text-foreground/85">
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

/* -------------------------------------------------------------------------- */
/*  Bento Grid Section Component                                              */
/* -------------------------------------------------------------------------- */
export function Skills() {
  const shouldReduceMotion = Boolean(useReducedMotion());

  const cards = [
    {
      id: "network-infrastructure",
      span: "lg:col-span-7",
      title: "Network Infrastructure",
      description:
        "Designing and troubleshooting robust network architectures with a focus on security, scalability, and performance.",
      tags: [
        "IP Addressing & Subnetting",
        "VLAN Segmentation",
        "Switching & Routing",
        "OSPF & Static Routing",
        "Cisco CLI",
        "Troubleshooting (Ping/Traceroute)",
      ],
      stage: <NetworkRoutingStage reducedMotion={shouldReduceMotion} />,
    },
    {
      id: "frontend-engineering",
      span: "lg:col-span-5",
      title: "Frontend Engineering",
      description:
        "Crafting high-performance, accessible user interfaces with modern React architectures and fluid motion design.",
      tags: [
        "React",
        "JavaScript (ES6+)",
        "TypeScript",
        "Tailwind CSS",
        "Framer Motion",
        "Responsive Design",
        "HTML5/CSS3",
      ],
      stage: <FrontendCraftStage reducedMotion={shouldReduceMotion} />,
    },
    {
      id: "systems-tools",
      span: "lg:col-span-5",
      title: "Systems & Tools",
      description:
        "Leveraging industry-standard tools and server environments to streamline development and infrastructure management.",
      tags: [
        "Git & GitHub",
        "Windows Server 2022",
        "Cisco Packet Tracer",
        "VS Code",
        "DNS & DHCP Basics",
        "Network Security Fundamentals",
      ],
      stage: <ServerCliLabStage reducedMotion={shouldReduceMotion} />,
    },
    {
      id: "future-direction",
      span: "lg:col-span-7",
      title: "Future Direction",
      description:
        "Exploring the frontier of intelligent systems and advanced UI patterns to build the next generation of web products.",
      tags: [
        "Advanced React Patterns",
        "UI Engineering",
        "Intelligent Systems",
        "AI Integration",
      ],
      stage: <AiUiWorkflowStage reducedMotion={shouldReduceMotion} />,
    },
  ];

  return (
    <Section id="skills" className="relative overflow-hidden">
      <div className="mb-14 sm:mb-16">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: CRAFT_EASE }}
          className="flex items-center gap-3 mb-4"
        >
          <div className="h-px w-10 bg-foreground/30 dark:bg-white/30" />
          <span className="text-muted-foreground font-mono text-[10px] uppercase tracking-[0.28em]">
            Technical Arsenal
          </span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.05, ease: CRAFT_EASE }}
          className="text-fluid-h2 font-display font-bold tracking-tight"
        >
          A multi-disciplinary{" "}
          <br className="hidden sm:block" />
          <span className="text-muted-foreground">
            toolkit for modern engineering.
          </span>
        </motion.h2>
      </div>

      {/* 12-Column Asymmetric Bento Grid: 7+5 on Row 1, 5+7 on Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {cards.map((card, i) => (
          <motion.article
            key={card.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{
              duration: 0.5,
              delay: i * 0.07,
              ease: CRAFT_EASE,
            }}
            className={cn(
              "group relative rounded-3xl p-5 sm:p-6 flex flex-col justify-between overflow-hidden",
              "bg-foreground/[0.02] dark:bg-white/[0.02] hover:bg-foreground/[0.03] dark:hover:bg-white/[0.035]",
              "border border-foreground/[0.08] dark:border-white/[0.08] transition-colors duration-300",
              card.span
            )}
          >
            {/* Subtle Top-Edge Radial Gradient Highlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.06),transparent_65%)] opacity-75 group-hover:opacity-100 transition-opacity duration-500"
            />

            {/* Interactive Faux UI Visual Stage */}
            <div className="relative z-10 mb-5">{card.stage}</div>

            {/* Tight Left-Aligned Copy + Ultra-Minimal Skill Pills */}
            <div className="relative z-10 text-left flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-display font-bold tracking-tight text-foreground mb-1.5">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xl">
                  {card.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 mt-4">
                {card.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] bg-foreground/[0.04] dark:bg-white/[0.04] border border-foreground/[0.08] dark:border-white/[0.08] text-muted-foreground dark:text-zinc-400 rounded-full px-2.5 py-0.5"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </Section>
  );
}
