import { useId } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type KnowledgeCategory =
  | "All"
  | "Frontend"
  | "Networking"
  | "Systems"
  | "AI"
  | "Tutorials";

export interface NetworkSignalArcProps {
  activeCategory?: string;
  className?: string;
}

interface DomainNode {
  id: string;
  category: Exclude<KnowledgeCategory, "All">;
  label: string;
  x: number;
  y: number;
  routePath: string;
  packetDuration: string;
  packetBegin: string;
  /** Whether a packet runs along this route in the default 'All' overview state */
  activeInAll: boolean;
}

const CORE_POS = { x: 340, y: 150 };

const DOMAIN_NODES: DomainNode[] = [
  {
    id: "ui-dom",
    category: "Frontend",
    label: "UI-DOM",
    x: 156,
    y: 86,
    routePath: "M 70 86 H 156 L 236 86 L 276 126 H 316 L 340 150",
    packetDuration: "5.8s",
    packetBegin: "0s",
    activeInAll: true,
  },
  {
    id: "net-l3",
    category: "Networking",
    label: "NET-L3",
    x: 148,
    y: 214,
    routePath: "M 64 214 H 148 L 228 214 L 270 172 H 318 L 340 150",
    packetDuration: "6.4s",
    packetBegin: "1.6s",
    activeInAll: true,
  },
  {
    id: "sys-os",
    category: "Systems",
    label: "SYS-OS",
    x: 340,
    y: 54,
    routePath: "M 340 14 V 54 V 150",
    packetDuration: "4.6s",
    packetBegin: "2.8s",
    activeInAll: false,
  },
  {
    id: "ai-llm",
    category: "AI",
    label: "AI-LLM",
    x: 524,
    y: 88,
    routePath: "M 340 150 L 366 124 H 430 L 466 88 H 524 H 604",
    packetDuration: "6.0s",
    packetBegin: "0.9s",
    activeInAll: true,
  },
  {
    id: "kb-docs",
    category: "Tutorials",
    label: "KB-DOCS",
    x: 518,
    y: 214,
    routePath: "M 340 150 L 368 178 H 432 L 468 214 H 518 H 598",
    packetDuration: "5.6s",
    packetBegin: "2.2s",
    activeInAll: false,
  },
];

// Subtle architectural passive fabric traces connecting peripheral waypoints
const PASSIVE_FABRIC_PATHS = [
  "M 156 102 V 144 L 148 152 V 198",
  "M 236 86 L 266 54 H 324",
  "M 356 54 H 416 L 450 88",
  "M 524 104 V 146 L 518 152 V 198",
  "M 340 166 V 242 L 366 268 H 462",
  "M 228 214 L 258 244 H 340",
];

const WAYPOINT_PINS: [number, number][] = [
  [236, 86],
  [276, 126],
  [228, 214],
  [270, 172],
  [430, 124],
  [466, 88],
  [432, 178],
  [468, 214],
];

const KNOWN_DOMAINS = new Set<string>(DOMAIN_NODES.map((n) => n.category));

function DomainGlyph({
  node,
  highlighted,
  dimmed,
  glowFilterId,
}: {
  node: DomainNode;
  highlighted: boolean;
  dimmed: boolean;
  glowFilterId: string;
}) {
  const accent = highlighted ? "#34d399" : "#10b981";
  const frameStroke = highlighted ? "#10b981" : dimmed ? "#334155" : "#10b981";
  const frameOpacity = highlighted ? 0.95 : dimmed ? 0.5 : 0.52;
  const glyphOpacity = highlighted ? 0.98 : dimmed ? 0.45 : 0.78;

  return (
    <g
      transform={`translate(${node.x}, ${node.y})`}
      className={cn(
        "transition-all duration-300",
        dimmed ? "opacity-35" : "opacity-100"
      )}
    >
      {/* Subtle emerald halo ring when this category is actively selected */}
      <circle
        r="21"
        fill="none"
        stroke="#10b981"
        strokeWidth="1"
        filter={highlighted ? `url(#${glowFilterId})` : undefined}
        className={cn(
          "transition-all duration-300",
          highlighted ? "opacity-45" : "opacity-0"
        )}
      />

      {/* UI-DOM (Frontend): component brackets < / > */}
      {node.category === "Frontend" && (
        <>
          <rect
            x="-15"
            y="-13"
            width="30"
            height="26"
            rx="5"
            className="fill-background/95 dark:fill-[#0a0a0c] transition-all duration-300"
            stroke={frameStroke}
            strokeOpacity={frameOpacity}
            strokeWidth={highlighted ? "1.35" : "1"}
          />
          <path
            d="M -5 -4 L -9 0 L -5 4 M 5 -4 L 9 0 L 5 4 M 1.5 -5 L -1.5 5"
            stroke={accent}
            strokeOpacity={glyphOpacity}
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {/* NET-L3 (Networking): router reticle node */}
      {node.category === "Networking" && (
        <>
          <circle
            r="15"
            className="fill-background/95 dark:fill-[#0a0a0c] transition-all duration-300"
            stroke={frameStroke}
            strokeOpacity={frameOpacity}
            strokeWidth={highlighted ? "1.35" : "1"}
          />
          <circle
            r="9.5"
            fill="none"
            stroke={accent}
            strokeOpacity={highlighted ? 0.45 : 0.25}
            strokeWidth="1"
          />
          <path
            d="M -6 0 H 6 M 0 -6 V 6"
            stroke={accent}
            strokeOpacity={glyphOpacity}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <circle cx="0" cy="0" r="2" fill={accent} fillOpacity={glyphOpacity} />
        </>
      )}

      {/* SYS-OS (Systems): terminal / kernel >_ glyph */}
      {node.category === "Systems" && (
        <>
          <rect
            x="-15"
            y="-12"
            width="30"
            height="24"
            rx="4"
            className="fill-background/95 dark:fill-[#0a0a0c] transition-all duration-300"
            stroke={frameStroke}
            strokeOpacity={frameOpacity}
            strokeWidth={highlighted ? "1.35" : "1"}
          />
          <line
            x1="-15"
            y1="-6"
            x2="15"
            y2="-6"
            stroke={frameStroke}
            strokeOpacity={frameOpacity * 0.65}
            strokeWidth="0.9"
          />
          <path
            d="M -8 0 L -4 3 L -8 6 M -1 6 H 6"
            stroke={accent}
            strokeOpacity={glyphOpacity}
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {/* AI-LLM (AI): neural / spark hexagon node */}
      {node.category === "AI" && (
        <>
          <polygon
            points="0,-16 14,-8 14,8 0,16 -14,8 -14,-8"
            className="fill-background/95 dark:fill-[#0a0a0c] transition-all duration-300"
            stroke={frameStroke}
            strokeOpacity={frameOpacity}
            strokeWidth={highlighted ? "1.35" : "1"}
          />
          {/* Subtle 4-point spark / neural core */}
          <path
            d="M 0 -7 Q 0.8 -0.8 7 0 Q 0.8 0.8 0 7 Q -0.8 0.8 -7 0 Q -0.8 -0.8 0 -7 Z"
            fill={accent}
            fillOpacity={highlighted ? 0.3 : 0.16}
            stroke={accent}
            strokeOpacity={glyphOpacity}
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <circle cx="0" cy="0" r="1.6" fill={accent} fillOpacity={glyphOpacity} />
        </>
      )}

      {/* KB-DOCS (Tutorials): open book / guide glyph */}
      {node.category === "Tutorials" && (
        <>
          <rect
            x="-15"
            y="-13"
            width="30"
            height="26"
            rx="5"
            className="fill-background/95 dark:fill-[#0a0a0c] transition-all duration-300"
            stroke={frameStroke}
            strokeOpacity={frameOpacity}
            strokeWidth={highlighted ? "1.35" : "1"}
          />
          <path
            d="M 0 -5 V 6 M 0 -5 C -3 -7 -7 -7 -9 -5 V 5 C -7 3.5 -3 3.5 0 6 M 0 -5 C 3 -7 7 -7 9 -5 V 5 C 7 3.5 3 3.5 0 6"
            fill="none"
            stroke={accent}
            strokeOpacity={glyphOpacity}
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}

      {/* Schematic Node Identifier */}
      <text
        x="0"
        y="26"
        textAnchor="middle"
        className={cn(
          "font-mono text-[8px] tracking-[0.16em] transition-all duration-300",
          highlighted
            ? "fill-emerald-600 dark:fill-emerald-400 font-semibold"
            : "fill-slate-500/75 dark:fill-slate-400/55"
        )}
      >
        {node.label}
      </text>
    </g>
  );
}

export function NetworkSignalArc({
  activeCategory = "All",
  className,
}: NetworkSignalArcProps) {
  const uid = useId().replace(/:/g, "");
  const shouldReduceMotion = useReducedMotion();

  const gridPatternId = `kb-grid-${uid}`;
  const fadeGradId = `kb-fade-grad-${uid}`;
  const fadeMaskId = `kb-fade-mask-${uid}`;
  const glowFilterId = `kb-glow-${uid}`;

  const focusedDomain = KNOWN_DOMAINS.has(activeCategory) ? activeCategory : null;

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      <svg
        viewBox="0 0 640 300"
        fill="none"
        focusable="false"
        className="w-full h-full"
      >
        <defs>
          {/* Minimal architectural micro-grid */}
          <pattern
            id={gridPatternId}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              className="stroke-slate-400/18 dark:stroke-slate-700/28"
              strokeWidth="0.75"
            />
            <circle
              cx="0"
              cy="0"
              r="0.85"
              className="fill-slate-400/25 dark:fill-slate-600/35"
            />
          </pattern>

          {/* Soft radial mask for seamless blending into #0a0a0c on all sides */}
          <radialGradient
            id={fadeGradId}
            cx="54%"
            cy="50%"
            rx="50%"
            ry="49%"
            fx="54%"
            fy="50%"
          >
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="52%" stopColor="#ffffff" stopOpacity="0.94" />
            <stop offset="78%" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>

          <mask id={fadeMaskId}>
            <rect width="640" height="300" fill={`url(#${fadeGradId})`} />
          </mask>

          {/* Subtle emerald glow filter for active routes, highlighted node halos, and packets */}
          <filter
            id={glowFilterId}
            x="-120%"
            y="-120%"
            width="340%"
            height="340%"
          >
            <feGaussianBlur stdDeviation="2.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g mask={`url(#${fadeMaskId})`}>
          {/* Architectural grid backdrop */}
          <rect width="640" height="300" fill={`url(#${gridPatternId})`} />

          {/* Passive secondary circuit fabric */}
          <g
            className={cn(
              "stroke-slate-400/35 dark:stroke-[#1e293b] transition-all duration-300",
              focusedDomain ? "opacity-40" : "opacity-100"
            )}
          >
            {PASSIVE_FABRIC_PATHS.map((d, idx) => (
              <path
                key={idx}
                d={d}
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* Category-connected domain routes through central CORE */}
          {DOMAIN_NODES.map((node) => {
            const pathId = `${uid}-route-${node.id}`;
            const highlighted = focusedDomain === node.category;
            const dimmed = focusedDomain !== null && !highlighted;
            const showPacket =
              !shouldReduceMotion &&
              (highlighted || (focusedDomain === null && node.activeInAll));

            return (
              <g
                key={node.id}
                className={cn(
                  "transition-all duration-300",
                  dimmed ? "opacity-35" : "opacity-100"
                )}
              >
                {/* Slate base schematic trace */}
                <path
                  d={node.routePath}
                  className="stroke-slate-400/40 dark:stroke-[#334155] transition-all duration-300"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Emerald active route highlight */}
                <path
                  id={pathId}
                  d={node.routePath}
                  stroke="#10b981"
                  strokeOpacity={highlighted ? 0.9 : dimmed ? 0.14 : 0.48}
                  strokeWidth={highlighted ? "1.6" : "1"}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter={highlighted ? `url(#${glowFilterId})` : undefined}
                  className="transition-all duration-300"
                />

                {/* Reduced-motion-safe glowing data packet traveling smoothly along path */}
                {showPacket && (
                  <g filter={`url(#${glowFilterId})`}>
                    <circle
                      r={highlighted ? "5" : "4.2"}
                      fill="#10b981"
                      fillOpacity={highlighted ? "0.34" : "0.22"}
                    >
                      <animateMotion
                        dur={highlighted ? "3.8s" : node.packetDuration}
                        begin={highlighted ? "0s" : node.packetBegin}
                        repeatCount="indefinite"
                      >
                        <mpath href={`#${pathId}`} />
                      </animateMotion>
                    </circle>
                    <circle
                      r="2"
                      fill="#34d399"
                      fillOpacity={highlighted ? "1" : "0.9"}
                    >
                      <animateMotion
                        dur={highlighted ? "3.8s" : node.packetDuration}
                        begin={highlighted ? "0s" : node.packetBegin}
                        repeatCount="indefinite"
                      >
                        <mpath href={`#${pathId}`} />
                      </animateMotion>
                    </circle>
                  </g>
                )}
              </g>
            );
          })}

          {/* Waypoint circuit pins */}
          {WAYPOINT_PINS.map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r="1.9"
              className={cn(
                "fill-slate-400/50 dark:fill-[#334155] transition-all duration-300",
                focusedDomain ? "opacity-45" : "opacity-100"
              )}
            />
          ))}

          {/* Central CORE Junction Hub */}
          <g transform={`translate(${CORE_POS.x}, ${CORE_POS.y})`}>
            <polygon
              points="0,-16 12,-12 16,0 12,12 0,16 -12,12 -16,0 -12,-12"
              className="fill-background/95 dark:fill-[#0a0a0c] transition-all duration-300"
              stroke="#10b981"
              strokeOpacity={focusedDomain ? 0.78 : 0.56}
              strokeWidth={focusedDomain ? "1.25" : "1"}
              filter={focusedDomain ? `url(#${glowFilterId})` : undefined}
            />
            <circle
              r="7"
              fill="none"
              stroke="#10b981"
              strokeOpacity={focusedDomain ? 0.5 : 0.3}
              strokeWidth="1"
            />
            <circle
              r="2.6"
              fill="#34d399"
              fillOpacity={focusedDomain ? 0.95 : 0.72}
            />
            <text
              x="0"
              y="27"
              textAnchor="middle"
              className="fill-slate-500/80 dark:fill-slate-400/60 font-mono text-[7.5px] tracking-[0.2em]"
            >
              CORE
            </text>
          </g>

          {/* 5 Knowledge Base Domain Nodes */}
          {DOMAIN_NODES.map((node) => {
            const highlighted = focusedDomain === node.category;
            const dimmed = focusedDomain !== null && !highlighted;
            return (
              <DomainGlyph
                key={node.id}
                node={node}
                highlighted={highlighted}
                dimmed={dimmed}
                glowFilterId={glowFilterId}
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
}
