"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Network, Activity, Grid, Sparkles, SlidersHorizontal, Zap } from "lucide-react";

export type DitherAlgorithm = "bayer" | "floyd-steinberg";
export type DitherPreset = "network-mesh" | "signal-wave" | "matrix-grid";
export type DitherDensity = "low" | "med" | "high";

export interface DitherVectorCanvasProps {
  /** Base dot size in CSS pixels (default: 3.0) */
  dotSize?: number;
  /** Initial center-to-center spacing in CSS pixels (default: 18) */
  dotSpacing?: number;
  /** Dithering quantization algorithm */
  ditherAlgorithm?: DitherAlgorithm;
  /** Visual preset */
  preset?: DitherPreset;
  /** Primary dot color override */
  primaryColor?: string;
  /** Accent dot color override */
  accentColor?: string;
  /** Canvas background fill (default: "transparent") */
  backgroundColor?: string;
  /** Optional custom SVG or image URL to sample */
  imageSrc?: string;
  /** Cursor magnetic repulsion radius in CSS pixels (default: 170) */
  repulsionRadius?: number;
  /** Maximum cursor displacement force in CSS pixels (default: 28) */
  repulsionStrength?: number;
  /** Show interactive floating toolbar */
  showControls?: boolean;
  /** Optional extra Tailwind classes for the wrapper */
  className?: string;
}

interface DotNode {
  col: number;
  row: number;
  nx: number;
  ny: number;
  originX: number;
  originY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  jitterX: number;
  jitterY: number;
  baseWeight: number;
  bayerThreshold: number;
  floydWeight: number;
  isHub: boolean;
  phase: number;
}

interface PulseShockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  intensity: number;
}

// Ordered 4x4 Bayer Matrix normalized 0..1
const BAYER_4X4: readonly number[][] = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
];

const DENSITY_SPACING: Record<DitherDensity, number> = {
  low: 28,
  med: 18,
  high: 11,
};

const DENSITY_LABELS: Record<DitherDensity, string> = {
  low: "Low",
  med: "Med",
  high: "High",
};

const PRESET_META: Record<
  DitherPreset,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  "network-mesh": { label: "Network Mesh", icon: Network },
  "signal-wave": { label: "Signal Wave", icon: Activity },
  "matrix-grid": { label: "Matrix Grid", icon: Grid },
};

// Distributed network hub centers in normalized coordinates (0..1)
const NETWORK_HUBS: readonly [number, number, number][] = [
  [0.14, 0.24, 0.22],
  [0.32, 0.52, 0.25],
  [0.18, 0.78, 0.21],
  [0.52, 0.22, 0.23],
  [0.54, 0.72, 0.24],
  [0.74, 0.34, 0.26],
  [0.84, 0.68, 0.23],
  [0.88, 0.22, 0.20],
];

function computePresetField(
  nx: number,
  ny: number,
  preset: DitherPreset
): { weight: number; isHub: boolean } {
  if (preset === "network-mesh") {
    let maxHub = 0;
    let isHub = false;
    for (let i = 0; i < NETWORK_HUBS.length; i++) {
      const [hx, hy, hr] = NETWORK_HUBS[i];
      const d = Math.hypot((nx - hx) * 1.35, ny - hy);
      if (d < hr) {
        const falloff = 1 - d / hr;
        const val = Math.pow(falloff, 1.15);
        if (val > maxHub) maxHub = val;
        if (d < hr * 0.42 || Math.abs(d - hr * 0.72) < 0.028) {
          isHub = true;
        }
      }
    }
    const bridges =
      Math.abs(Math.sin(nx * 14 + ny * 9)) * Math.abs(Math.cos(nx * 9 - ny * 12));
    const weight = Math.max(0.32, Math.min(1, 0.34 + maxHub * 0.66 + bridges * 0.25));
    return { weight, isHub: isHub || weight > 0.72 };
  }

  if (preset === "signal-wave") {
    const wave1 = Math.sin(ny * 22 + Math.sin(nx * 8) * 2.2);
    const wave2 = Math.cos(nx * 14 - ny * 12);
    const band = (wave1 + wave2 * 0.5 + 1.5) / 3;
    const weight = Math.max(0.28, Math.min(1, 0.28 + band * 0.72));
    return { weight, isHub: band > 0.62 };
  }

  // "matrix-grid": Crisp architectural grid with vertical data columns
  const colCell = Math.floor(nx * 24);
  const rowCell = Math.floor(ny * 16);
  const isMajorCol = colCell % 3 === 0;
  const isMajorRow = rowCell % 4 === 0;
  const isIntersection = isMajorCol && isMajorRow;
  const weight = isIntersection ? 1.0 : isMajorCol || isMajorRow ? 0.78 : 0.42;
  return { weight, isHub: isIntersection || isMajorCol };
}

export function DitherVectorCanvas({
  dotSize = 3.0,
  dotSpacing = 18,
  ditherAlgorithm = "bayer",
  preset: initialPreset = "network-mesh",
  primaryColor,
  accentColor,
  backgroundColor = "transparent",
  imageSrc,
  repulsionRadius = 170,
  repulsionStrength = 28,
  showControls = true,
  className = "",
}: DitherVectorCanvasProps) {
  const initialDensity: DitherDensity =
    dotSpacing <= 13 ? "high" : dotSpacing >= 24 ? "low" : "med";

  const [preset, setPreset] = useState<DitherPreset>(initialPreset);
  const [algorithm, setAlgorithm] = useState<DitherAlgorithm>(ditherAlgorithm);
  const [density, setDensity] = useState<DitherDensity>(initialDensity);
  const [isDark, setIsDark] = useState<boolean>(true);

  // Instantaneous refs synced with React state for the 60fps loop
  const presetRef = useRef<DitherPreset>(initialPreset);
  const algorithmRef = useRef<DitherAlgorithm>(ditherAlgorithm);
  const densityRef = useRef<DitherDensity>(initialDensity);
  const isDarkRef = useRef<boolean>(true);
  const pulsesRef = useRef<PulseShockwave[]>([]);

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nodesRef = useRef<DotNode[]>([]);
  const gridMetaRef = useRef<{ cols: number; rows: number; spacing: number }>({
    cols: 0,
    rows: 0,
    spacing: 18,
  });
  const sizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 0,
    height: 0,
    dpr: 1,
  });
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const ensureLoopRunningRef = useRef<(() => void) | null>(null);

  // Keep refs synchronized with state
  presetRef.current = preset;
  algorithmRef.current = algorithm;
  densityRef.current = density;
  isDarkRef.current = isDark;

  // Detect theme class on document.documentElement
  useEffect(() => {
    if (typeof window === "undefined") return;
    const root = document.documentElement;
    const syncTheme = () => {
      const dark = root.classList.contains("dark");
      setIsDark(dark);
      isDarkRef.current = dark;
      ensureLoopRunningRef.current?.();
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  // Spawn an immediately visible expanding radial shockwave ring
  const firePulse = useCallback((originX?: number, originY?: number) => {
    const width = sizeRef.current.width || window.innerWidth;
    const height = sizeRef.current.height || window.innerHeight;
    const x = originX ?? width * 0.5;
    const y = originY ?? height * 0.5;
    const maxRadius = Math.hypot(width, height) * 0.85;

    pulsesRef.current.push({
      x,
      y,
      radius: 8,
      maxRadius,
      intensity: 1.0,
    });
    ensureLoopRunningRef.current?.();
  }, []);

  // Rebuild grid nodes and compute Bayer 4x4 & Floyd-Steinberg weights.
  // When preservePhysics is true and grid dimensions haven't changed, node positions & velocities stay intact.
  const rebuildGrid = useCallback((options?: { preservePhysics?: boolean; onlyIfResized?: boolean }) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const hostEl = wrapperRef.current?.parentElement ?? canvas.parentElement;
    const parentRect = hostEl?.getBoundingClientRect();
    const width = Math.max(
      1,
      parentRect && parentRect.width > 0
        ? Math.floor(parentRect.width)
        : Math.floor(window.innerWidth)
    );
    const height = Math.max(
      1,
      parentRect && parentRect.height > 0
        ? Math.floor(parentRect.height)
        : Math.floor(window.innerHeight)
    );
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.floor(width * dpr);
    const pixelHeight = Math.floor(height * dpr);

    const dimensionsChanged =
      canvas.width !== pixelWidth ||
      canvas.height !== pixelHeight ||
      sizeRef.current.width !== width ||
      sizeRef.current.height !== height ||
      sizeRef.current.dpr !== dpr;

    if (options?.onlyIfResized && !dimensionsChanged && nodesRef.current.length > 0) {
      return;
    }

    if (dimensionsChanged) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
      }
      sizeRef.current = { width, height, dpr };
    }

    const activePreset = presetRef.current;
    const activeDensity = densityRef.current;
    const spacing = DENSITY_SPACING[activeDensity];

    const cols = Math.max(8, Math.floor(width / spacing));
    const rows = Math.max(8, Math.floor(height / spacing));
    const offsetX = (width - (cols - 1) * spacing) * 0.5;
    const offsetY = (height - (rows - 1) * spacing) * 0.5;

    const rawWeights = new Float32Array(cols * rows);
    const hubFlags = new Uint8Array(cols * rows);

    const img = loadedImageRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d");
      if (octx) {
        octx.drawImage(img, 0, 0, cols, rows);
        const data = octx.getImageData(0, 0, cols, rows).data;
        for (let i = 0; i < cols * rows; i++) {
          const idx = i * 4;
          const alpha = data[idx + 3] / 255;
          const luma =
            (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
          rawWeights[i] = Math.max(0.28, luma * alpha);
          hubFlags[i] = rawWeights[i] > 0.65 ? 1 : 0;
        }
      }
    } else {
      for (let r = 0; r < rows; r++) {
        const ny = rows > 1 ? r / (rows - 1) : 0.5;
        for (let c = 0; c < cols; c++) {
          const nx = cols > 1 ? c / (cols - 1) : 0.5;
          const sample = computePresetField(nx, ny, activePreset);
          const idx = r * cols + c;
          rawWeights[idx] = sample.weight;
          hubFlags[idx] = sample.isHub ? 1 : 0;
        }
      }
    }

    // Compute Floyd-Steinberg error-diffusion stipple weights
    const floydWeights = new Float32Array(rawWeights);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const oldVal = floydWeights[i];
        const newVal = oldVal >= 0.5 ? 1.0 : 0.35;
        floydWeights[i] = newVal;
        const err = oldVal - newVal;
        if (c + 1 < cols) floydWeights[i + 1] += (err * 7) / 16;
        if (r + 1 < rows) {
          if (c - 1 >= 0) floydWeights[(r + 1) * cols + (c - 1)] += (err * 3) / 16;
          floydWeights[(r + 1) * cols + c] += (err * 5) / 16;
          if (c + 1 < cols) floydWeights[(r + 1) * cols + (c + 1)] += (err * 1) / 16;
        }
      }
    }

    const prevNodes = nodesRef.current;
    const canReusePhysics =
      Boolean(options?.preservePhysics) &&
      !dimensionsChanged &&
      prevNodes.length === cols * rows &&
      gridMetaRef.current.cols === cols &&
      gridMetaRef.current.rows === rows &&
      gridMetaRef.current.spacing === spacing;

    if (canReusePhysics) {
      for (let i = 0; i < prevNodes.length; i++) {
        prevNodes[i].baseWeight = rawWeights[i];
        prevNodes[i].floydWeight = Math.max(0.32, Math.min(1, floydWeights[i]));
        prevNodes[i].isHub = hubFlags[i] === 1;
      }
      return;
    }

    const nextNodes: DotNode[] = new Array(cols * rows);
    for (let r = 0; r < rows; r++) {
      const ny = rows > 1 ? r / (rows - 1) : 0.5;
      for (let c = 0; c < cols; c++) {
        const nx = cols > 1 ? c / (cols - 1) : 0.5;
        const i = r * cols + c;
        const ox = offsetX + c * spacing;
        const oy = offsetY + r * spacing;

        // Deterministic organic stipple jitter for Floyd-Steinberg mode
        const seed = (c * 73856093) ^ (r * 19349663);
        const jx = (((seed & 0xff) / 255) - 0.5) * spacing * 0.36;
        const jy = ((((seed >> 8) & 0xff) / 255) - 0.5) * spacing * 0.36;

        nextNodes[i] = {
          col: c,
          row: r,
          nx,
          ny,
          originX: ox,
          originY: oy,
          x: ox,
          y: oy,
          vx: 0,
          vy: 0,
          jitterX: jx,
          jitterY: jy,
          baseWeight: rawWeights[i],
          bayerThreshold: BAYER_4X4[r % 4][c % 4],
          floydWeight: Math.max(0.32, Math.min(1, floydWeights[i])),
          isHub: hubFlags[i] === 1,
          phase: (c * 0.37 + r * 0.53) % (Math.PI * 2),
        };
      }
    }

    gridMetaRef.current = { cols, rows, spacing };
    nodesRef.current = nextNodes;
  }, []);

  // Load optional custom image
  useEffect(() => {
    if (!imageSrc) {
      loadedImageRef.current = null;
      rebuildGrid({ preservePhysics: true });
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      loadedImageRef.current = img;
      rebuildGrid({ preservePhysics: true });
    };
    img.onerror = () => {
      loadedImageRef.current = null;
      rebuildGrid({ preservePhysics: true });
    };
    img.src = imageSrc;
  }, [imageSrc, rebuildGrid]);

  // Resize listener + ResizeObserver on parent container for tall mobile viewports
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => {
      rebuildGrid({ onlyIfResized: true });
      ensureLoopRunningRef.current?.();
    };

    rebuildGrid({ onlyIfResized: true });
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("orientationchange", handleResize, { passive: true });

    let ro: ResizeObserver | null = null;
    const wrapperEl = wrapperRef.current;
    const parentEl = wrapperEl?.parentElement ?? canvas.parentElement;

    if (typeof ResizeObserver !== "undefined" && (wrapperEl || parentEl)) {
      ro = new ResizeObserver(() => {
        handleResize();
      });
      if (parentEl) ro.observe(parentEl);
      if (wrapperEl && wrapperEl !== parentEl) ro.observe(wrapperEl);
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
      if (ro) ro.disconnect();
    };
  }, [rebuildGrid]);

  // Attach mousemove & click to window so repulsion works over the 3D globe and Hero text
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleMouseMove = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        pointerRef.current.x = e.clientX - rect.left;
        pointerRef.current.y = e.clientY - rect.top;
        pointerRef.current.active = true;
        ensureLoopRunningRef.current?.();
      } else {
        pointerRef.current.active = false;
      }
    };

    const handleMouseLeave = () => {
      pointerRef.current.active = false;
    };

    const handleMouseDown = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        firePulse(e.clientX - rect.left, e.clientY - rect.top);
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [firePulse]);

  // Continuous 60fps Canvas 2D rendering loop (pauses cleanly when off-screen or tab hidden)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId: number | null = null;
    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let elapsedSec = 0;
    let lastFrameTime = performance.now();

    const checkRectVisibility = () => {
      const target = wrapperRef.current?.parentElement ?? wrapperRef.current ?? canvas;
      const rect = target.getBoundingClientRect();
      return rect.bottom > -120 && rect.top < window.innerHeight + 120;
    };

    const drawFrame = (now: number) => {
      const expectedDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (
        nodesRef.current.length === 0 ||
        sizeRef.current.width === 0 ||
        sizeRef.current.height === 0 ||
        sizeRef.current.dpr !== expectedDpr ||
        canvas.width !== Math.floor(sizeRef.current.width * expectedDpr) ||
        canvas.height !== Math.floor(sizeRef.current.height * expectedDpr)
      ) {
        rebuildGrid();
      }

      const rawDtMs = now - lastFrameTime;
      lastFrameTime = now;
      const clampedDtMs = rawDtMs > 0 ? Math.min(rawDtMs, 50) : 16.667;
      const dtFactor = Math.min(2, Math.max(0.25, clampedDtMs / 16.667));
      const damping = Math.pow(0.78, dtFactor);
      elapsedSec += clampedDtMs * 0.001;

      const { width, height, dpr } = sizeRef.current;
      if (width > 0 && height > 0) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        if (backgroundColor && backgroundColor !== "transparent") {
          ctx.fillStyle = backgroundColor;
          ctx.fillRect(0, 0, width, height);
        }

        const t = elapsedSec;
        const dark = isDarkRef.current;
        const currentPreset = presetRef.current;
        const currentAlgo = algorithmRef.current;
        const nodes = nodesRef.current;
        const { cols, spacing } = gridMetaRef.current;
        const pointer = pointerRef.current;
        const pulses = pulsesRef.current;
        const radiusSq = repulsionRadius * repulsionRadius;

        // Emerald/green color harmony matching Hero accent
        const baseColor =
          primaryColor ||
          (dark ? "rgba(148, 163, 184, 0.32)" : "rgba(15, 23, 42, 0.34)");
        const accentFill =
          accentColor ||
          (dark ? "rgba(52, 211, 153, 0.45)" : "rgba(5, 150, 105, 0.55)");
        const hotFill = dark
          ? "rgba(110, 231, 183, 0.92)"
          : "rgba(4, 120, 87, 0.92)";

        // Update active expanding shockwave rings
        for (let p = pulses.length - 1; p >= 0; p--) {
          const sw = pulses[p];
          sw.radius += 16 * dtFactor;
          sw.intensity = Math.max(0, 1 - sw.radius / sw.maxRadius);

          // Draw subtle emerald shockwave ring
          ctx.save();
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
          ctx.strokeStyle = dark
            ? `rgba(52, 211, 153, ${(sw.intensity * 0.48).toFixed(3)})`
            : `rgba(5, 150, 105, ${(sw.intensity * 0.42).toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();

          if (sw.radius >= sw.maxRadius) {
            pulses.splice(p, 1);
          }
        }

        const activeHubNodes: DotNode[] = [];

        // Update node physics & render dots
        for (let i = 0; i < nodes.length; i++) {
          const node = nodes[i];
          const targetOriginX =
            currentAlgo === "floyd-steinberg"
              ? node.originX + node.jitterX
              : node.originX;
          const targetOriginY =
            currentAlgo === "floyd-steinberg"
              ? node.originY + node.jitterY
              : node.originY;

          // Cursor magnetic repulsion
          let cursorBoost = 0;
          if (pointer.active) {
            const dx = node.x - pointer.x;
            const dy = node.y - pointer.y;
            const dSq = dx * dx + dy * dy;
            if (dSq < radiusSq && dSq > 0.01) {
              const dist = Math.sqrt(dSq);
              cursorBoost = 1 - dist / repulsionRadius;
              const push = cursorBoost * repulsionStrength * 0.25 * dtFactor;
              node.vx += (dx / dist) * push;
              node.vy += (dy / dist) * push;
            }
          }

          // Radial pulse shockwave displacement
          let pulseBoost = 0;
          for (let p = 0; p < pulses.length; p++) {
            const sw = pulses[p];
            const dx = targetOriginX - sw.x;
            const dy = targetOriginY - sw.y;
            const dist = Math.hypot(dx, dy);
            const band = Math.abs(dist - sw.radius);
            if (band < 65 && dist > 0.1) {
              const factor = (1 - band / 65) * sw.intensity;
              pulseBoost = Math.max(pulseBoost, factor);
              node.vx += (dx / dist) * factor * 9.5 * dtFactor;
              node.vy += (dy / dist) * factor * 9.5 * dtFactor;
            }
          }

          // Spring return physics
          node.vx = (node.vx + (targetOriginX - node.x) * 0.14 * dtFactor) * damping;
          node.vy = (node.vy + (targetOriginY - node.y) * 0.14 * dtFactor) * damping;
          node.x += node.vx * dtFactor;
          node.y += node.vy * dtFactor;

          // Dramatically different preset animations
          let dynamicWeight = node.baseWeight;
          let highlight = false;

          if (currentPreset === "network-mesh") {
            const breath = Math.sin(t * 2.2 + node.phase) * 0.15;
            dynamicWeight = node.baseWeight + breath;
            highlight = node.isHub;
            if (highlight && (node.col + node.row) % 2 === 0) {
              activeHubNodes.push(node);
            }
          } else if (currentPreset === "signal-wave") {
            // Sweeping horizontal sine-wave interference bands across viewport
            const waveY =
              Math.sin(node.ny * 14 - t * 3.8 + Math.sin(node.nx * 7 + t * 1.6) * 2.0);
            const harmonic = Math.cos(node.nx * 10 - t * 2.4) * 0.4;
            const waveVal = (waveY + harmonic + 1.4) / 2.8;
            dynamicWeight = 0.25 + waveVal * 0.85;
            highlight = waveY > 0.42;
          } else {
            // "matrix-grid": Crisp architectural grid with vertical falling data-pulse highlights
            const colSpeed = 1.6 + (node.col % 5) * 0.45;
            const colOffset = (node.col * 0.29) % 1;
            const dropHead = (t * colSpeed * 0.28 + colOffset) % 1.25;
            const distFromDrop = dropHead - node.ny;
            const isDataDrop = distFromDrop >= 0 && distFromDrop < 0.24;
            const dropIntensity = isDataDrop ? 1 - distFromDrop / 0.24 : 0;

            dynamicWeight = Math.max(node.baseWeight * 0.65, dropIntensity * 1.15);
            highlight = isDataDrop || (node.col % 4 === 0 && node.row % 4 === 0);
          }

          // Apply Dither Algorithm quantization (Bayer 4x4 squares vs Floyd-Steinberg organic circles)
          const totalEnergy = Math.min(
            1.4,
            dynamicWeight + cursorBoost * 0.75 + pulseBoost * 0.9
          );

          const passesBayer = totalEnergy >= node.bayerThreshold * 0.75;
          const sizeMultiplier =
            currentAlgo === "bayer"
              ? passesBayer
                ? 0.78 + totalEnergy * 0.58
                : 0.48
              : 0.55 + node.floydWeight * totalEnergy * 0.72;

          // Keep dot diameter between 2px and 4.5px (expanding further on pulse/cursor)
          const radius = Math.max(
            1.15,
            Math.min(3.4, (dotSize * 0.55) * sizeMultiplier + cursorBoost * 1.3 + pulseBoost * 1.6)
          );

          if (pulseBoost > 0.35 || cursorBoost > 0.45) {
            ctx.fillStyle = hotFill;
          } else if (highlight || (passesBayer && node.isHub)) {
            ctx.fillStyle = accentFill;
          } else {
            ctx.fillStyle = baseColor;
          }

          if (currentAlgo === "bayer") {
            // Ordered Bayer 4x4: Sharp crisp squares
            const side = radius * 1.95;
            ctx.fillRect(node.x - side * 0.5, node.y - side * 0.5, side, side);
          } else {
            // Floyd-Steinberg: Organic circular stipples
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
            ctx.fill();
          }

          // For Matrix Grid, draw subtle architectural grid hairlines at major intersections
          if (
            currentPreset === "matrix-grid" &&
            node.col % 4 === 0 &&
            node.row % 4 === 0 &&
            cols > 0
          ) {
            ctx.strokeStyle = dark
              ? "rgba(52, 211, 153, 0.14)"
              : "rgba(5, 150, 105, 0.14)";
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(node.x - spacing * 0.7, node.y);
            ctx.lineTo(node.x + spacing * 0.7, node.y);
            ctx.moveTo(node.x, node.y - spacing * 0.7);
            ctx.lineTo(node.x, node.y + spacing * 0.7);
            ctx.stroke();
          }
        }

        // For Network Mesh, draw visible constellation lines connecting nearby glowing hub nodes
        if (currentPreset === "network-mesh" && activeHubNodes.length > 1) {
          const maxLinkDist = spacing * 3.1;
          const maxLinkDistSq = maxLinkDist * maxLinkDist;
          ctx.strokeStyle = dark
            ? "rgba(52, 211, 153, 0.22)"
            : "rgba(5, 150, 105, 0.22)";
          ctx.lineWidth = 1;
          ctx.beginPath();

          const limit = Math.min(activeHubNodes.length, 160);
          for (let i = 0; i < limit; i++) {
            const a = activeHubNodes[i];
            let links = 0;
            for (let j = i + 1; j < limit && links < 3; j++) {
              const b = activeHubNodes[j];
              const dx = a.x - b.x;
              const dy = a.y - b.y;
              const dSq = dx * dx + dy * dy;
              if (dSq < maxLinkDistSq) {
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                links++;
              }
            }
          }
          ctx.stroke();
        }
      }
    };

    const renderLoop = (now: number) => {
      if (!isInViewport || !isTabVisible) {
        rafId = null;
        return;
      }
      drawFrame(now);
      rafId = requestAnimationFrame(renderLoop);
    };

    const syncLoop = () => {
      if (isInViewport && isTabVisible) {
        if (rafId === null) {
          lastFrameTime = performance.now();
          rafId = requestAnimationFrame(renderLoop);
        }
      } else if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    ensureLoopRunningRef.current = () => {
      isTabVisible = !document.hidden;
      if (!isInViewport && checkRectVisibility()) {
        isInViewport = true;
      }
      syncLoop();
    };

    const observeTarget = wrapperRef.current?.parentElement ?? wrapperRef.current ?? canvas;
    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const latest = entries[entries.length - 1];
              if (!latest) return;
              isInViewport = latest.isIntersecting || checkRectVisibility();
              syncLoop();
            },
            { threshold: 0, rootMargin: "120px 0px" }
          )
        : null;
    intersectionObserver?.observe(observeTarget);

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        isInViewport = checkRectVisibility();
      }
      syncLoop();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Draw initial frame immediately and start smooth loop
    isInViewport = checkRectVisibility();
    drawFrame(lastFrameTime);
    syncLoop();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ensureLoopRunningRef.current = null;
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [
    dotSize,
    backgroundColor,
    primaryColor,
    accentColor,
    repulsionRadius,
    repulsionStrength,
    rebuildGrid,
  ]);

  const handleSelectPreset = (nextPreset: DitherPreset) => {
    presetRef.current = nextPreset;
    setPreset(nextPreset);
    rebuildGrid({ preservePhysics: true });
    firePulse();
  };

  const handleToggleAlgorithm = () => {
    const nextAlgo: DitherAlgorithm =
      algorithmRef.current === "bayer" ? "floyd-steinberg" : "bayer";
    algorithmRef.current = nextAlgo;
    setAlgorithm(nextAlgo);
    firePulse();
  };

  const handleCycleDensity = () => {
    const order: DitherDensity[] = ["med", "high", "low"];
    const nextDensity =
      order[(order.indexOf(densityRef.current) + 1) % order.length];
    densityRef.current = nextDensity;
    setDensity(nextDensity);
    rebuildGrid();
    firePulse();
  };

  const handlePulseClick = () => {
    firePulse();
  };

  return (
    <>
      <div
        ref={wrapperRef}
        className={`absolute inset-0 w-full h-full z-[5] overflow-hidden select-none pointer-events-none ${className}`}
      >
        <canvas
          ref={canvasRef}
          aria-label="Interactive dot-matrix dither network visualization"
          role="img"
          className="block w-full h-full pointer-events-none"
        />
      </div>

      <AnimatePresence initial={false}>
        {showControls && (
          <motion.div
            key="dither-canvas-toolbar"
            role="toolbar"
            aria-label="Dither matrix visual presets"
            onMouseDown={(e) => e.stopPropagation()}
            initial={{ opacity: 0, x: 10, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 10, scale: 0.96 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="pointer-events-auto absolute bottom-16 sm:bottom-20 right-16 sm:right-[4.5rem] z-20 flex flex-nowrap items-center gap-1.5 p-1.5 max-w-[calc(100vw-5.25rem)] overflow-x-auto rounded-2xl bg-card/95 backdrop-blur-2xl border border-border shadow-2xl select-none"
          >
            {(Object.keys(PRESET_META) as DitherPreset[]).map((presetKey) => {
              const item = PRESET_META[presetKey];
              const Icon = item.icon;
              const isSelected = preset === presetKey;

              return (
                <button
                  key={presetKey}
                  type="button"
                  onClick={() => handleSelectPreset(presetKey)}
                  aria-pressed={isSelected}
                  className={`cursor-pointer min-h-[34px] px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isSelected
                      ? "bg-primary text-primary-foreground shadow-md shadow-primary/25 font-semibold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div className="h-4 w-px bg-border/70 mx-0.5 hidden sm:block" aria-hidden="true" />

            {/* Dither Algorithm Switcher */}
            <button
              type="button"
              onClick={handleToggleAlgorithm}
              aria-label={`Dither algorithm: ${algorithm}. Click to switch.`}
              title="Switch Dither Algorithm (Bayer 4x4 / Floyd-Steinberg)"
              className="cursor-pointer min-h-[34px] px-2.5 py-1.5 rounded-xl text-[11px] font-mono text-foreground/90 hover:text-foreground hover:bg-muted/60 bg-muted/40 border border-border/70 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Sparkles className="w-3 h-3 text-primary" aria-hidden="true" />
              <span>{algorithm === "bayer" ? "Bayer 4×4" : "Floyd-Steinberg"}</span>
            </button>

            {/* Live Dot Density Switcher */}
            <button
              type="button"
              onClick={handleCycleDensity}
              aria-label={`Dot density: ${DENSITY_LABELS[density]}. Click to cycle density.`}
              title="Cycle Dot Density (Low: 28px / Med: 18px / High: 11px)"
              className="cursor-pointer min-h-[34px] px-2.5 py-1.5 rounded-xl text-[11px] font-mono tabular-nums text-foreground/90 hover:text-foreground hover:bg-muted/60 bg-muted/40 border border-border/70 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <SlidersHorizontal className="w-3 h-3 text-primary" aria-hidden="true" />
              <span>Density: {DENSITY_LABELS[density]}</span>
            </button>

            {/* Radial Shockwave Pulse Button */}
            <button
              type="button"
              onClick={handlePulseClick}
              aria-label="Fire radial shockwave pulse across the dot matrix"
              title="Fire Radial Shockwave Pulse"
              className="cursor-pointer min-h-[34px] px-2.5 py-1.5 rounded-xl text-[11px] font-mono text-primary hover:bg-primary/20 bg-primary/10 border border-primary/40 flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Zap className="w-3 h-3" aria-hidden="true" />
              <span>Pulse</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default DitherVectorCanvas;
