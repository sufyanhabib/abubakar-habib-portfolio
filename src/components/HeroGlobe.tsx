import React, { useEffect, useRef, useState, memo } from "react";
import * as THREE from "three";
import { useReducedMotion } from "motion/react";
import { HeroGlobeFallback } from "./HeroGlobeFallback";

const _pulsePos = new THREE.Vector3();

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? "");
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function createGlobeRenderer(): THREE.WebGLRenderer | null {
  if (typeof document === "undefined" || typeof WebGL2RenderingContext === "undefined") {
    return null;
  }

  const attempts: Array<{
    antialias: boolean;
    powerPreference: WebGLPowerPreference;
  }> = [
    { antialias: true, powerPreference: "high-performance" },
    { antialias: false, powerPreference: "default" },
  ];

  for (const attempt of attempts) {
    const canvas = document.createElement("canvas");
    let context: WebGL2RenderingContext | null = null;

    try {
      context = canvas.getContext("webgl2", {
        alpha: true,
        depth: true,
        stencil: false,
        antialias: attempt.antialias,
        premultipliedAlpha: true,
        preserveDrawingBuffer: false,
        powerPreference: attempt.powerPreference,
        failIfMajorPerformanceCaveat: false,
      });
    } catch {
      context = null;
    }

    if (!context || context.isContextLost()) {
      continue;
    }

    try {
      return new THREE.WebGLRenderer({
        canvas,
        context,
        alpha: true,
        antialias: attempt.antialias,
        powerPreference: attempt.powerPreference,
        failIfMajorPerformanceCaveat: false,
      });
    } catch {
      // Release unused context before trying the next fallback configuration
      try {
        context.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {
        // Ignore cleanup errors
      }
    }
  }

  return null;
}

export const HeroGlobe = memo(function HeroGlobe() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const [hasWebGL, setHasWebGL] = useState(true);
  const shouldReduceMotion = useReducedMotion();
  const reducedMotionRef = useRef(Boolean(shouldReduceMotion));
  const syncMotionRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    reducedMotionRef.current = Boolean(shouldReduceMotion);
    syncMotionRef.current?.();
  }, [shouldReduceMotion]);

  useEffect(() => {
    const container = containerRef.current;
    const canvasMount = canvasMountRef.current;
    if (!container || !canvasMount) return;

    // Create a fresh WebGLRenderer with its own dedicated canvas element so
    // React StrictMode double-mount never collides with a disposed canvas context.
    const renderer = createGlobeRenderer();
    if (!renderer) {
      setHasWebGL(false);
      return;
    }

    const gl = renderer.getContext();
    const isSoftwareGl = detectSoftwareWebGL(gl);
    const canvas = renderer.domElement;
    canvas.className = "block w-full h-full touch-none";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.setAttribute("aria-label", "Interactive 3D network globe");

    // Mount cleanly inside the dedicated container
    canvasMount.replaceChildren(canvas);

    // Dimensions with safe fallback if layout hasn't settled on first tick
    const getDimensions = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width || container.clientWidth || 400));
      const h = Math.max(1, Math.round(rect.height || container.clientHeight || 400));
      return { width: w, height: h };
    };

    const { width: initialWidth, height: initialHeight } = getDimensions();

    // Scene, Camera, Renderer setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, initialWidth / initialHeight, 0.1, 1000);
    camera.position.z = 240;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initialWidth, initialHeight, false);

    // Outer tilt group for smooth pointer-hover parallax; inner globe group for spin & drag
    const tiltGroup = new THREE.Group();
    scene.add(tiltGroup);

    const globeGroup = new THREE.Group();
    tiltGroup.add(globeGroup);

    const GLOBE_RADIUS = 78;

    // 1. Core Sphere (Dark polished obsidian core)
    const sphereGeometry = new THREE.SphereGeometry(GLOBE_RADIUS, 56, 56);
    const sphereMaterial = new THREE.MeshPhongMaterial({
      color: 0x050811,
      emissive: 0x02050b,
      specular: 0x00ff9f,
      shininess: 22,
      transparent: true,
      opacity: 0.96,
    });
    const coreSphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    globeGroup.add(coreSphere);

    // 2. Graticule / Wireframe Latitude-Longitude Grid
    const wireGeometry = new THREE.SphereGeometry(GLOBE_RADIUS + 0.5, 24, 16);
    const wireMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ff9f,
      wireframe: true,
      transparent: true,
      opacity: 0.09,
    });
    const wireSphere = new THREE.Mesh(wireGeometry, wireMaterial);
    globeGroup.add(wireSphere);

    // 3. Continents Point Cloud / Network Nodes
    const pointCount = 900;
    const pointPositions = new Float32Array(pointCount * 3);
    const pointColors = new Float32Array(pointCount * 3);

    const colorPalette = [
      new THREE.Color(0x00ff9f), // Emerald green
      new THREE.Color(0x00d2ff), // Cyan
      new THREE.Color(0xff9933), // Saffron
      new THREE.Color(0xffffff), // White
    ];

    for (let i = 0; i < pointCount; i++) {
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;
      const radius = GLOBE_RADIUS + 1.2;

      pointPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pointPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pointPositions[i * 3 + 2] = radius * Math.cos(phi);

      const col = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      pointColors[i * 3] = col.r;
      pointColors[i * 3 + 1] = col.g;
      pointColors[i * 3 + 2] = col.b;
    }

    const pointsGeometry = new THREE.BufferGeometry();
    pointsGeometry.setAttribute("position", new THREE.BufferAttribute(pointPositions, 3));
    pointsGeometry.setAttribute("color", new THREE.BufferAttribute(pointColors, 3));

    const pointsMaterial = new THREE.PointsMaterial({
      size: 1.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const pointsMesh = new THREE.Points(pointsGeometry, pointsMaterial);
    globeGroup.add(pointsMesh);

    // 4. Smooth Parabolic 3D Network Arcs & Crisp Data-Packet Pulses
    const arcGroup = new THREE.Group();
    globeGroup.add(arcGroup);

    interface PacketData {
      core: THREE.Mesh;
      halo: THREE.Mesh;
      coreMat: THREE.MeshBasicMaterial;
      haloMat: THREE.MeshBasicMaterial;
      progress: number;
      speed: number;
    }

    interface ArcData {
      line: THREE.Line;
      curve: THREE.QuadraticBezierCurve3;
      packets: PacketData[];
    }

    const arcs: ArcData[] = [];
    const arcColors = [0xff9933, 0x00ff9f, 0x00d2ff, 0xffffff];

    // Shared packet geometries for low draw overhead & crisp spherical dots
    const packetCoreGeo = new THREE.SphereGeometry(1.15, 10, 10);
    const packetHaloGeo = new THREE.SphereGeometry(2.3, 10, 10);

    const getSphereCoord = (lat: number, lng: number, r: number) => {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lng + 180) * (Math.PI / 180);
      return new THREE.Vector3(
        -r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
      );
    };

    const hubs = [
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

    for (let i = 0; i < 14; i++) {
      const hubA = hubs[i % hubs.length];
      const hubB = hubs[(i + 3 + Math.floor(Math.random() * 5)) % hubs.length];

      const start = getSphereCoord(hubA[0], hubA[1], GLOBE_RADIUS + 1);
      const end = getSphereCoord(hubB[0], hubB[1], GLOBE_RADIUS + 1);

      const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
      const distance = start.distanceTo(end);
      const altitude = GLOBE_RADIUS + Math.min(distance * 0.45, 39);
      mid.normalize().multiplyScalar(altitude);

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      // Higher segment count (64) for smoother curved orbital arcs
      const points = curve.getPoints(64);
      const arcGeometry = new THREE.BufferGeometry().setFromPoints(points);

      const arcColor = arcColors[i % arcColors.length];
      const arcMat = new THREE.LineBasicMaterial({
        color: arcColor,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const line = new THREE.Line(arcGeometry, arcMat);
      arcGroup.add(line);

      // Staggered speeds & dual light-packet dots on alternating long arcs
      const baseSpeed = 0.0042 + ((i * 0.00137) % 0.0052) + Math.random() * 0.0015;
      const packetCount = i % 2 === 0 ? 2 : 1;
      const packets: PacketData[] = [];

      for (let p = 0; p < packetCount; p++) {
        const coreMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const haloMat = new THREE.MeshBasicMaterial({
          color: arcColor,
          transparent: true,
          opacity: 0.42,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });

        const core = new THREE.Mesh(packetCoreGeo, coreMat);
        const halo = new THREE.Mesh(packetHaloGeo, haloMat);
        const initialProgress = (Math.random() + p * 0.5) % 1;
        curve.getPointAt(initialProgress, _pulsePos);
        core.position.copy(_pulsePos);
        halo.position.copy(_pulsePos);

        arcGroup.add(halo);
        arcGroup.add(core);

        packets.push({
          core,
          halo,
          coreMat,
          haloMat,
          progress: initialProgress,
          speed: baseSpeed * (p === 0 ? 1 : 0.88),
        });
      }

      arcs.push({
        line,
        curve,
        packets,
      });
    }

    // 5. Fresnel Atmospheric Rim & Outer Glow Halo (emerald/cyan silhouette depth)
    const fresnelRimGeo = new THREE.SphereGeometry(GLOBE_RADIUS + 0.9, 48, 48);
    const fresnelRimMat = new THREE.ShaderMaterial({
      uniforms: {
        uColorEmerald: { value: new THREE.Color(0x00ff9f) },
        uColorCyan: { value: new THREE.Color(0x00d2ff) },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorEmerald;
        uniform vec3 uColorCyan;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec3 n = normalize(vNormal);
          vec3 v = normalize(vViewPosition);
          float fresnel = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.3);
          float blend = smoothstep(-0.65, 0.7, -n.x * 0.55 - n.y * 0.45);
          vec3 rimColor = mix(uColorEmerald, uColorCyan, blend);
          gl_FragColor = vec4(rimColor, fresnel * 0.46);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide,
    });
    const fresnelRim = new THREE.Mesh(fresnelRimGeo, fresnelRimMat);
    scene.add(fresnelRim);

    const atmosphereGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.17, 40, 40);
    const atmosphereMat = new THREE.ShaderMaterial({
      uniforms: {
        uColorEmerald: { value: new THREE.Color(0x00ff9f) },
        uColorCyan: { value: new THREE.Color(0x00d2ff) },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorEmerald;
        uniform vec3 uColorCyan;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec3 n = normalize(vNormal);
          vec3 v = normalize(vViewPosition);
          // BackSide facing peaks smoothly around the sphere horizon and fades to 0 at outer boundary
          float facing = clamp(dot(-n, v), 0.0, 1.0);
          float aura = pow(facing, 3.2) * 0.28;
          float blend = smoothstep(-0.6, 0.7, n.x * 0.55 + n.y * 0.45);
          vec3 haloColor = mix(uColorEmerald, uColorCyan, blend);
          gl_FragColor = vec4(haloColor, aura);
        }
      `,
      transparent: true,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const atmosphere = new THREE.Mesh(atmosphereGeo, atmosphereMat);
    scene.add(atmosphere);

    // 6. Orbital Ring
    const ringGeo = new THREE.RingGeometry(GLOBE_RADIUS * 1.25, GLOBE_RADIUS * 1.26, 72);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x00d2ff,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const orbitalRing = new THREE.Mesh(ringGeo, ringMat);
    orbitalRing.rotation.x = Math.PI / 2.8;
    orbitalRing.rotation.y = Math.PI / 6;
    globeGroup.add(orbitalRing);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x00ff9f, 1.4);
    dirLight1.position.set(120, 80, 100);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x00d2ff, 1.2);
    dirLight2.position.set(-100, -60, 80);
    scene.add(dirLight2);

    // Initial orientation
    const BASE_ROT_X = 0.25;
    globeGroup.rotation.x = BASE_ROT_X;
    globeGroup.rotation.y = 0.8;

    // Pre-warm shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Animation & Visibility State (default visible on mount for immediate above-the-fold render)
    let animId: number | null = null;
    let timerId: number | null = null;
    let isDisposed = false;
    let isInViewport = true;
    let isTabVisible = !document.hidden;
    let isContextLost = false;
    let lastFrameTime = performance.now();

    // Interactive Drag Rotation + Gentle Pointer Hover Tilt with smooth damping
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let dragVelX = 0;
    let dragVelY = 0;
    let targetHoverTiltX = 0;
    let targetHoverTiltY = 0;
    let currentHoverTiltX = 0;
    let currentHoverTiltY = 0;

    const cancelScheduledFrame = () => {
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    };

    const renderSingleFrame = () => {
      if (isDisposed || isContextLost) return;
      renderer.render(scene, camera);
    };

    const scheduleAfterDraw = (cb: () => void) => {
      if (isDisposed || isContextLost) return;
      const ctx = renderer.getContext();
      if (typeof WebGL2RenderingContext !== "undefined" && ctx instanceof WebGL2RenderingContext) {
        const sync = ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0);
        ctx.flush();
        const poll = () => {
          if (isDisposed || isContextLost) {
            if (sync) ctx.deleteSync(sync);
            return;
          }
          const status = sync ? ctx.getSyncParameter(sync, ctx.SYNC_STATUS) : ctx.SIGNALED;
          if (status === ctx.UNSIGNALED) {
            timerId = window.setTimeout(poll, 5);
          } else {
            if (sync) ctx.deleteSync(sync);
            timerId = window.setTimeout(cb, 80);
          }
        };
        timerId = window.setTimeout(poll, 5);
      } else {
        timerId = window.setTimeout(cb, 80);
      }
    };

    const stepAndRender = (now: number) => {
      if (isDisposed || !isInViewport || !isTabVisible || isContextLost) {
        cancelScheduledFrame();
        return;
      }

      const rawDtMs = now - lastFrameTime;
      lastFrameTime = now;
      const dtSec = Math.min(0.05, Math.max(0.004, Number.isFinite(rawDtMs) ? rawDtMs * 0.001 : 0.01667));
      const dtFactor = dtSec * 60;
      const reduceMotion = reducedMotionRef.current;

      // Smooth pointer-hover tilt via frame-rate independent exponential damping (lerp)
      const hoverTargetX = reduceMotion ? 0 : targetHoverTiltX;
      const hoverTargetY = reduceMotion ? 0 : targetHoverTiltY;
      currentHoverTiltX = THREE.MathUtils.damp(currentHoverTiltX, hoverTargetX, 5.2, dtSec);
      currentHoverTiltY = THREE.MathUtils.damp(currentHoverTiltY, hoverTargetY, 5.2, dtSec);
      tiltGroup.rotation.x = currentHoverTiltX;
      tiltGroup.rotation.y = currentHoverTiltY;

      if (!isDragging) {
        // Smoothly damp drag inertia back to steady auto-rotation
        const baseSpin = reduceMotion ? 0 : 0.0035;
        globeGroup.rotation.y += (baseSpin + dragVelX) * dtFactor;
        globeGroup.rotation.x = THREE.MathUtils.clamp(
          globeGroup.rotation.x + dragVelY * dtFactor,
          -0.95,
          1.15
        );

        dragVelX = THREE.MathUtils.damp(dragVelX, 0, 4.2, dtSec);
        dragVelY = THREE.MathUtils.damp(dragVelY, 0, 4.2, dtSec);
        if (Math.abs(dragVelX) < 0.00004) dragVelX = 0;
        if (Math.abs(dragVelY) < 0.00004) dragVelY = 0;

        // Gently ease extreme manual X tilt back toward comfortable viewing band
        if (!reduceMotion && Math.abs(dragVelY) < 0.0004) {
          const restingX = THREE.MathUtils.clamp(globeGroup.rotation.x, -0.35, 0.55);
          if (Math.abs(globeGroup.rotation.x - restingX) > 0.001) {
            globeGroup.rotation.x = THREE.MathUtils.damp(globeGroup.rotation.x, restingX, 1.4, dtSec);
          }
        }
      }

      if (!reduceMotion) {
        for (const arc of arcs) {
          for (const pkt of arc.packets) {
            pkt.progress = (pkt.progress + pkt.speed * dtFactor) % 1;
            arc.curve.getPointAt(pkt.progress, _pulsePos);
            pkt.core.position.copy(_pulsePos);
            pkt.halo.position.copy(_pulsePos);

            // Smooth fade-in/out at hubs with crisp peak luminance mid-arc
            const flightEnvelope = Math.sin(pkt.progress * Math.PI);
            const scale = 0.72 + flightEnvelope * 0.45;
            pkt.core.scale.setScalar(scale);
            pkt.halo.scale.setScalar(scale * 1.12);
            pkt.coreMat.opacity = 0.25 + flightEnvelope * 0.75;
            pkt.haloMat.opacity = 0.08 + flightEnvelope * 0.38;
          }
        }
      }

      renderer.render(scene, camera);

      // Under prefers-reduced-motion, render statically once drag inertia settles
      const hoverSettled =
        Math.abs(currentHoverTiltX) < 0.0005 && Math.abs(currentHoverTiltY) < 0.0005;
      if (reduceMotion && !isDragging && dragVelX === 0 && dragVelY === 0 && hoverSettled) {
        cancelScheduledFrame();
        return;
      }

      if (isSoftwareGl) {
        animId = null;
        scheduleAfterDraw(() => {
          if (!isDisposed && isInViewport && isTabVisible && !isContextLost) {
            stepAndRender(performance.now());
          }
        });
      } else {
        animId = requestAnimationFrame(stepAndRender);
      }
    };

    const syncLoop = () => {
      if (isDisposed) return;
      if (isInViewport && isTabVisible && !isContextLost) {
        if (reducedMotionRef.current && !isDragging && dragVelX === 0 && dragVelY === 0) {
          cancelScheduledFrame();
          renderSingleFrame();
          return;
        }
        if (animId === null && timerId === null) {
          lastFrameTime = performance.now();
          animId = requestAnimationFrame(stepAndRender);
        }
      } else {
        cancelScheduledFrame();
      }
    };

    syncMotionRef.current = syncLoop;

    const onContainerPointerMove = (e: PointerEvent) => {
      if (isDragging || reducedMotionRef.current) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetHoverTiltY = THREE.MathUtils.clamp(nx, -1, 1) * 0.16;
      targetHoverTiltX = THREE.MathUtils.clamp(ny, -1, 1) * 0.12;
    };

    const onContainerPointerLeave = () => {
      targetHoverTiltX = 0;
      targetHoverTiltY = 0;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      dragVelX = 0;
      dragVelY = 0;
      targetHoverTiltX = 0;
      targetHoverTiltY = 0;
      syncLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevX;
      const deltaY = e.clientY - prevY;

      // Smoothly blend pointer velocity for tactile inertia on release
      dragVelX = THREE.MathUtils.lerp(dragVelX, deltaX * 0.0055, 0.55);
      dragVelY = THREE.MathUtils.lerp(dragVelY, deltaY * 0.0055, 0.55);

      globeGroup.rotation.y += deltaX * 0.0052;
      globeGroup.rotation.x = THREE.MathUtils.clamp(
        globeGroup.rotation.x + deltaY * 0.0052,
        -0.95,
        1.15
      );

      prevX = e.clientX;
      prevY = e.clientY;

      if (reducedMotionRef.current) {
        renderSingleFrame();
      }
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      isContextLost = true;
      cancelScheduledFrame();
    };

    const onContextRestored = () => {
      isContextLost = false;
      renderSingleFrame();
      syncLoop();
    };

    container.addEventListener("pointermove", onContainerPointerMove, { passive: true });
    container.addEventListener("pointerleave", onContainerPointerLeave, { passive: true });
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // Resize handling
    const applyResize = () => {
      if (isDisposed || isContextLost) return;
      const { width: w, height: h } = getDimensions();
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h, false);
        renderSingleFrame();
      }
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            applyResize();
          })
        : null;
    resizeObserver?.observe(container);
    window.addEventListener("resize", applyResize, { passive: true });

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              // Ignore transient 0x0 layout rects during initial mount/animation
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

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Render initial 3D frame immediately and start loop if motion is enabled
    renderSingleFrame();
    syncLoop();

    // Cleanup
    return () => {
      isDisposed = true;
      syncMotionRef.current = null;
      cancelScheduledFrame();
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", applyResize);

      container.removeEventListener("pointermove", onContainerPointerMove);
      container.removeEventListener("pointerleave", onContainerPointerLeave);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);

      sphereGeometry.dispose();
      sphereMaterial.dispose();
      wireGeometry.dispose();
      wireMaterial.dispose();
      pointsGeometry.dispose();
      pointsMaterial.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      fresnelRimGeo.dispose();
      fresnelRimMat.dispose();
      atmosphereGeo.dispose();
      atmosphereMat.dispose();
      packetCoreGeo.dispose();
      packetHaloGeo.dispose();

      for (const arc of arcs) {
        arc.line.geometry.dispose();
        (arc.line.material as THREE.Material).dispose();
        for (const pkt of arc.packets) {
          pkt.coreMat.dispose();
          pkt.haloMat.dispose();
        }
      }

      renderer.dispose();
      if (canvas.parentNode === canvasMount) {
        canvasMount.removeChild(canvas);
      }
    };
  }, []);

  if (!hasWebGL) {
    return <HeroGlobeFallback />;
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center bg-[#020203] overflow-hidden select-none cursor-grab active:cursor-grabbing"
    >
      {/* Ambient Lighting Layers */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,255,159,0.1),transparent_70%)] pointer-events-none z-10" />
      <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-primary/10 to-transparent blur-3xl pointer-events-none z-10" />

      {/* Isolated 3D WebGL Mount Container */}
      <div ref={canvasMountRef} className="relative z-0 w-full h-full" />

      {/* Subtle Scanline Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] z-20" />
    </div>
  );
});

export default HeroGlobe;
