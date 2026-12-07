import React, { useEffect, useRef, memo } from "react";
import { useReducedMotion } from "motion/react";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface GlobePoint extends Vec3 {
  color: string;
  size: number;
}

interface GlobeArc {
  points: Vec3[];
  color: string;
  speed: number;
  progress: number;
}

const HUBS: readonly [number, number][] = [
  [28.61, 77.2],   // New Delhi
  [19.07, 72.87],  // Mumbai
  [37.77, -122.4], // San Francisco
  [40.71, -74.0],  // New York
  [51.5, -0.12],   // London
  [35.67, 139.65], // Tokyo
  [1.35, 103.81],  // Singapore
  [-33.86, 151.2], // Sydney
  [25.2, 55.27],   // Dubai
  [52.52, 13.4],   // Berlin
  [-23.55, -46.6], // Sao Paulo
  [31.23, 121.47], // Shanghai
];

const POINT_COLORS = ["#00ff9f", "#00d2ff", "#ff9933", "#ffffff"] as const;
const ARC_COLORS = ["#ff9933", "#00ff9f", "#00d2ff", "#ffffff"] as const;

function latLngToVec3(lat: number, lng: number, radius: number): Vec3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return {
    x: -radius * Math.sin(phi) * Math.cos(theta),
    y: radius * Math.cos(phi),
    z: radius * Math.sin(phi) * Math.sin(theta),
  };
}

function createSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const HeroGlobeFallback: React.FC = memo(function HeroGlobeFallback() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const reducedMotionRef = useRef(Boolean(shouldReduceMotion));
  const syncLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    reducedMotionRef.current = Boolean(shouldReduceMotion);
    syncLoopRef.current?.();
  }, [shouldReduceMotion]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const GLOBE_RADIUS = 78;
    const CAMERA_Z = 240;
    const FOV_SCALE = 1 / Math.tan((45 * Math.PI) / 360); // Matches PerspectiveCamera(45)

    // Precompute deterministic surface nodes matching HeroGlobe palette
    const rand = createSeededRandom(42019);
    const pointCount = 720;
    const points: GlobePoint[] = new Array(pointCount);
    for (let i = 0; i < pointCount; i++) {
      const phi = Math.acos(2 * rand() - 1);
      const theta = rand() * Math.PI * 2;
      const r = GLOBE_RADIUS + 1.2;
      points[i] = {
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta),
        z: r * Math.cos(phi),
        color: POINT_COLORS[Math.floor(rand() * POINT_COLORS.length)],
        size: 1.05 + rand() * 0.65,
      };
    }

    // Precompute 14 parabolic 3D network arcs between major hubs
    const arcs: GlobeArc[] = [];
    for (let i = 0; i < 14; i++) {
      const hubA = HUBS[i % HUBS.length];
      const hubB = HUBS[(i + 3 + Math.floor(rand() * 5)) % HUBS.length];
      const start = latLngToVec3(hubA[0], hubA[1], GLOBE_RADIUS + 1);
      const end = latLngToVec3(hubB[0], hubB[1], GLOBE_RADIUS + 1);

      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const dz = end.z - start.z;
      const dist = Math.hypot(dx, dy, dz);
      const altitude = GLOBE_RADIUS + Math.min(dist * 0.45, 38);

      const midRaw = {
        x: (start.x + end.x) * 0.5,
        y: (start.y + end.y) * 0.5,
        z: (start.z + end.z) * 0.5,
      };
      const midLen = Math.hypot(midRaw.x, midRaw.y, midRaw.z) || 1;
      const mid = {
        x: (midRaw.x / midLen) * altitude,
        y: (midRaw.y / midLen) * altitude,
        z: (midRaw.z / midLen) * altitude,
      };

      const steps = 28;
      const curvePoints: Vec3[] = new Array(steps + 1);
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const inv = 1 - t;
        curvePoints[s] = {
          x: inv * inv * start.x + 2 * inv * t * mid.x + t * t * end.x,
          y: inv * inv * start.y + 2 * inv * t * mid.y + t * t * end.y,
          z: inv * inv * start.z + 2 * inv * t * mid.z + t * t * end.z,
        };
      }

      arcs.push({
        points: curvePoints,
        color: ARC_COLORS[i % ARC_COLORS.length],
        speed: 0.005 + rand() * 0.007,
        progress: rand(),
      });
    }

    // Precompute latitude & longitude graticule lines
    const latLines: Vec3[][] = [];
    const latRings = 7;
    for (let i = 1; i < latRings; i++) {
      const phi = (i / latRings) * Math.PI;
      const y = (GLOBE_RADIUS + 0.5) * Math.cos(phi);
      const ringR = (GLOBE_RADIUS + 0.5) * Math.sin(phi);
      const ring: Vec3[] = [];
      for (let s = 0; s <= 48; s++) {
        const theta = (s / 48) * Math.PI * 2;
        ring.push({ x: ringR * Math.cos(theta), y, z: ringR * Math.sin(theta) });
      }
      latLines.push(ring);
    }

    const lngLines: Vec3[][] = [];
    const lngCount = 12;
    for (let i = 0; i < lngCount; i++) {
      const theta = (i / lngCount) * Math.PI;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const meridian: Vec3[] = [];
      for (let s = 0; s <= 48; s++) {
        const phi = (s / 48) * Math.PI * 2;
        const r = GLOBE_RADIUS + 0.5;
        meridian.push({
          x: r * Math.sin(phi) * cosT,
          y: r * Math.cos(phi),
          z: r * Math.sin(phi) * sinT,
        });
      }
      lngLines.push(meridian);
    }

    // Precompute tilted orbital ring matching HeroGlobe
    const ringRadius = GLOBE_RADIUS * 1.255;
    const ringTiltX = Math.PI / 2.8;
    const ringTiltY = Math.PI / 6;
    const cosRX = Math.cos(ringTiltX);
    const sinRX = Math.sin(ringTiltX);
    const cosRY = Math.cos(ringTiltY);
    const sinRY = Math.sin(ringTiltY);
    const orbitalRing: Vec3[] = [];
    for (let s = 0; s <= 72; s++) {
      const a = (s / 72) * Math.PI * 2;
      const x0 = ringRadius * Math.cos(a);
      const y0 = ringRadius * Math.sin(a);
      // Apply local X then Y rotation
      const y1 = y0 * cosRX;
      const z1 = y0 * sinRX;
      const x2 = x0 * cosRY + z1 * sinRY;
      const z2 = -x0 * sinRY + z1 * cosRY;
      orbitalRing.push({ x: x2, y: y1, z: z2 });
    }

    // Sizing
    let width = 400;
    let height = 400;
    let dpr = 1;

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width || container.clientWidth || 400));
      height = Math.max(1, Math.round(rect.height || container.clientHeight || 400));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = "100%";
      canvas.style.height = "100%";
    };
    syncSize();

    // Orientation & drag state
    let rotX = 0.25;
    let rotY = 0.8;
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let velocityX = 0;
    let velocityY = 0;

    let animId: number | null = null;
    let isDisposed = false;
    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let lastTime = performance.now();

    const drawFrame = () => {
      if (isDisposed) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const halfH = Math.min(width, height) * 0.5;
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);

      const rotate = (p: Vec3): Vec3 => {
        // Rotate around Y then X
        const x1 = p.x * cosY + p.z * sinY;
        const z1 = -p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;
        return { x: x1, y: y2, z: z2 };
      };

      const project = (p: Vec3) => {
        const denom = Math.max(20, CAMERA_Z - p.z);
        const scale = (FOV_SCALE * halfH) / denom;
        return {
          sx: cx + p.x * scale,
          sy: cy - p.y * scale,
          scale,
          z: p.z,
        };
      };

      // Projected screen radius of core sphere
      const sphereScreenR =
        (GLOBE_RADIUS * FOV_SCALE * halfH) / Math.sqrt(CAMERA_Z * CAMERA_Z - GLOBE_RADIUS * GLOBE_RADIUS);

      // 1. Back half of tilted cyan orbital ring
      ctx.save();
      ctx.strokeStyle = "rgba(0, 210, 255, 0.22)";
      ctx.lineWidth = Math.max(1, sphereScreenR * 0.01);
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < orbitalRing.length; i++) {
        const rp = rotate(orbitalRing[i]);
        if (rp.z <= 0) {
          const pr = project(rp);
          if (!started) {
            ctx.moveTo(pr.sx, pr.sy);
            started = true;
          } else {
            ctx.lineTo(pr.sx, pr.sy);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
      ctx.restore();

      // 2. Outer atmospheric emerald halo
      const haloGrad = ctx.createRadialGradient(
        cx,
        cy,
        sphereScreenR * 0.85,
        cx,
        cy,
        sphereScreenR * 1.18
      );
      haloGrad.addColorStop(0, "rgba(0, 255, 159, 0.14)");
      haloGrad.addColorStop(0.55, "rgba(0, 255, 159, 0.05)");
      haloGrad.addColorStop(1, "rgba(0, 255, 159, 0)");
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, sphereScreenR * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // 3. Dark polished obsidian core sphere with dual emerald + cyan directional glow
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, sphereScreenR, 0, Math.PI * 2);
      ctx.clip();

      // Obsidian base
      const coreGrad = ctx.createRadialGradient(
        cx - sphereScreenR * 0.15,
        cy - sphereScreenR * 0.15,
        sphereScreenR * 0.1,
        cx,
        cy,
        sphereScreenR * 1.05
      );
      coreGrad.addColorStop(0, "#0b1a1c");
      coreGrad.addColorStop(0.65, "#050912");
      coreGrad.addColorStop(1, "#020409");
      ctx.fillStyle = coreGrad;
      ctx.fillRect(cx - sphereScreenR, cy - sphereScreenR, sphereScreenR * 2, sphereScreenR * 2);

      // Upper-right bright emerald directional highlight (dirLight1 at 120, 80, 100)
      const emeraldLight = ctx.createRadialGradient(
        cx + sphereScreenR * 0.34,
        cy - sphereScreenR * 0.26,
        sphereScreenR * 0.04,
        cx + sphereScreenR * 0.32,
        cy - sphereScreenR * 0.24,
        sphereScreenR * 0.72
      );
      emeraldLight.addColorStop(0, "rgba(0, 255, 145, 0.78)");
      emeraldLight.addColorStop(0.38, "rgba(0, 224, 128, 0.36)");
      emeraldLight.addColorStop(0.75, "rgba(0, 180, 110, 0.09)");
      emeraldLight.addColorStop(1, "rgba(0, 255, 159, 0)");
      ctx.fillStyle = emeraldLight;
      ctx.fillRect(cx - sphereScreenR, cy - sphereScreenR, sphereScreenR * 2, sphereScreenR * 2);

      // Lower-left teal/cyan directional highlight (dirLight2 at -100, -60, 80)
      const cyanLight = ctx.createRadialGradient(
        cx - sphereScreenR * 0.34,
        cy + sphereScreenR * 0.32,
        sphereScreenR * 0.03,
        cx - sphereScreenR * 0.32,
        cy + sphereScreenR * 0.3,
        sphereScreenR * 0.68
      );
      cyanLight.addColorStop(0, "rgba(0, 226, 200, 0.62)");
      cyanLight.addColorStop(0.42, "rgba(0, 198, 218, 0.26)");
      cyanLight.addColorStop(0.78, "rgba(0, 160, 190, 0.06)");
      cyanLight.addColorStop(1, "rgba(0, 210, 255, 0)");
      ctx.fillStyle = cyanLight;
      ctx.fillRect(cx - sphereScreenR, cy - sphereScreenR, sphereScreenR * 2, sphereScreenR * 2);

      // 4. Emerald latitude-longitude graticule wireframe (front hemisphere)
      ctx.strokeStyle = "rgba(0, 255, 159, 0.14)";
      ctx.lineWidth = 0.85;
      const drawWireCurve = (curve: Vec3[]) => {
        ctx.beginPath();
        let active = false;
        for (let i = 0; i < curve.length; i++) {
          const rp = rotate(curve[i]);
          if (rp.z > -10) {
            const pr = project(rp);
            if (!active) {
              ctx.moveTo(pr.sx, pr.sy);
              active = true;
            } else {
              ctx.lineTo(pr.sx, pr.sy);
            }
          } else {
            active = false;
          }
        }
        ctx.stroke();
      };
      for (let i = 0; i < latLines.length; i++) drawWireCurve(latLines[i]);
      for (let i = 0; i < lngLines.length; i++) drawWireCurve(lngLines[i]);

      ctx.restore();

      // Subtle rim specular outline on the sphere
      ctx.strokeStyle = "rgba(0, 255, 159, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, sphereScreenR, 0, Math.PI * 2);
      ctx.stroke();

      // 5. 3D surface network nodes (additive blend, depth faded)
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const nodeScale = Math.max(0.7, sphereScreenR / 145);
      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        const rp = rotate(pt);
        if (rp.z < -8) continue;
        const depthAlpha = Math.min(0.88, Math.max(0.12, (rp.z + 18) / (GLOBE_RADIUS + 18)));
        const pr = project(rp);
        ctx.globalAlpha = depthAlpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pr.sx, pr.sy, pt.size * nodeScale, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Parabolic 3D network arcs + traveling pulse particles
      for (let i = 0; i < arcs.length; i++) {
        const arc = arcs[i];
        const pts = arc.points;
        ctx.strokeStyle = arc.color;
        ctx.lineWidth = Math.max(0.9, 1.15 * nodeScale);
        ctx.globalAlpha = 0.48;
        ctx.beginPath();
        let active = false;
        for (let s = 0; s < pts.length; s++) {
          const rp = rotate(pts[s]);
          // Show arc segment if it's in front of sphere or arching outside sphere silhouette
          const pr = project(rp);
          const distFromCenter = Math.hypot(pr.sx - cx, pr.sy - cy);
          if (rp.z >= -8 || distFromCenter > sphereScreenR * 0.98) {
            if (!active) {
              ctx.moveTo(pr.sx, pr.sy);
              active = true;
            } else {
              ctx.lineTo(pr.sx, pr.sy);
            }
          } else {
            active = false;
          }
        }
        ctx.stroke();

        // Traveling pulse particle along the arc
        const exactIdx = arc.progress * (pts.length - 1);
        const idx0 = Math.floor(exactIdx);
        const idx1 = Math.min(pts.length - 1, idx0 + 1);
        const frac = exactIdx - idx0;
        const p0 = pts[idx0];
        const p1 = pts[idx1];
        const pulseWorld: Vec3 = {
          x: p0.x + (p1.x - p0.x) * frac,
          y: p0.y + (p1.y - p0.y) * frac,
          z: p0.z + (p1.z - p0.z) * frac,
        };
        const rp = rotate(pulseWorld);
        const pr = project(rp);
        const distFromCenter = Math.hypot(pr.sx - cx, pr.sy - cy);
        if (rp.z >= -8 || distFromCenter > sphereScreenR * 0.98) {
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = arc.color;
          ctx.beginPath();
          ctx.arc(pr.sx, pr.sy, 2.2 * nodeScale, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // 7. Front half of tilted cyan orbital ring
      ctx.save();
      ctx.strokeStyle = "rgba(0, 210, 255, 0.3)";
      ctx.lineWidth = Math.max(1.1, sphereScreenR * 0.011);
      ctx.beginPath();
      started = false;
      for (let i = 0; i < orbitalRing.length; i++) {
        const rp = rotate(orbitalRing[i]);
        if (rp.z >= 0) {
          const pr = project(rp);
          if (!started) {
            ctx.moveTo(pr.sx, pr.sy);
            started = true;
          } else {
            ctx.lineTo(pr.sx, pr.sy);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
      ctx.restore();
    };

    const tick = (now: number) => {
      if (isDisposed || !isInViewport || !isTabVisible) {
        animId = null;
        return;
      }

      const rawDt = (now - lastTime) / 16.667;
      lastTime = now;
      const dtFactor = Math.min(2.5, Math.max(0.25, Number.isFinite(rawDt) ? rawDt : 1));
      const reduceMotion = reducedMotionRef.current;

      if (!isDragging) {
        if (!reduceMotion) {
          rotY += (0.0035 + velocityX) * dtFactor;
          rotX += velocityY * dtFactor;
        } else {
          rotY += velocityX * dtFactor;
          rotX += velocityY * dtFactor;
        }
        const damp = Math.pow(0.94, dtFactor);
        velocityX *= damp;
        velocityY *= damp;
        if (Math.abs(velocityX) < 0.00005) velocityX = 0;
        if (Math.abs(velocityY) < 0.00005) velocityY = 0;
      }

      if (!reduceMotion) {
        for (let i = 0; i < arcs.length; i++) {
          arcs[i].progress = (arcs[i].progress + arcs[i].speed * dtFactor) % 1;
        }
      }

      drawFrame();

      if (reduceMotion && !isDragging && velocityX === 0 && velocityY === 0) {
        animId = null;
        return;
      }

      animId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (isDisposed) return;
      if (isInViewport && isTabVisible) {
        if (reducedMotionRef.current && !isDragging && velocityX === 0 && velocityY === 0) {
          if (animId !== null) {
            cancelAnimationFrame(animId);
            animId = null;
          }
          drawFrame();
          return;
        }
        if (animId === null) {
          lastTime = performance.now();
          animId = requestAnimationFrame(tick);
        }
      } else if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    syncLoopRef.current = syncLoop;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      velocityX = 0;
      velocityY = 0;
      syncLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      velocityX = dx * 0.005;
      velocityY = dy * 0.005;
      rotY += velocityX;
      rotX += velocityY;
      prevX = e.clientX;
      prevY = e.clientY;
      if (reducedMotionRef.current) {
        drawFrame();
      }
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const handleResize = () => {
      syncSize();
      drawFrame();
    };
    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);
    window.addEventListener("resize", handleResize, { passive: true });

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              if (
                !entry.isIntersecting &&
                entry.boundingClientRect.width === 0 &&
                entry.boundingClientRect.height === 0
              ) {
                return;
              }
              isInViewport = entry.isIntersecting;
              syncLoop();
            },
            { threshold: 0 }
          )
        : null;
    intersectionObserver?.observe(container);

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    drawFrame();
    syncLoop();

    return () => {
      isDisposed = true;
      syncLoopRef.current = null;
      if (animId !== null) cancelAnimationFrame(animId);
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibility);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center bg-[#020203] overflow-hidden select-none cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D network globe"
    >
      {/* Ambient Lighting Layers */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,255,159,0.1),transparent_70%)] pointer-events-none z-10" />
      <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-primary/10 to-transparent blur-3xl pointer-events-none z-10" />

      {/* 3D-Projected 2D Canvas Globe */}
      <canvas ref={canvasRef} className="relative z-0 block w-full h-full touch-none" />

      {/* Subtle Scanline Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] z-20" />
    </div>
  );
});

export default HeroGlobeFallback;
