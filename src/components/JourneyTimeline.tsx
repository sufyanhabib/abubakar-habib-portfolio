import { motion } from "motion/react";
import { useRef, useEffect, useState, memo } from "react";
import { portfolioData } from "@/data/portfolio";
import {
  Briefcase,
  MapPin,
  Calendar,
  HelpCircle,
  ArrowUpRight,
} from "lucide-react";

const SVG_WIDTH = 300;

function buildWavePath(w: number, h: number): string {
  const cx = w * 0.5;
  const leftX = w * 0.24;
  const rightX = w * 0.76;
  return [
    `M ${cx} 0`,
    `C ${cx} ${(h * 0.08).toFixed(1)}, ${rightX} ${(h * 0.14).toFixed(1)}, ${rightX} ${(h * 0.22).toFixed(1)}`,
    `C ${rightX} ${(h * 0.3).toFixed(1)}, ${leftX} ${(h * 0.36).toFixed(1)}, ${leftX} ${(h * 0.44).toFixed(1)}`,
    `C ${leftX} ${(h * 0.52).toFixed(1)}, ${rightX} ${(h * 0.58).toFixed(1)}, ${rightX} ${(h * 0.67).toFixed(1)}`,
    `C ${rightX} ${(h * 0.76).toFixed(1)}, ${leftX} ${(h * 0.82).toFixed(1)}, ${leftX} ${(h * 0.89).toFixed(1)}`,
    `C ${leftX} ${(h * 0.95).toFixed(1)}, ${cx} ${(h * 0.97).toFixed(1)}, ${cx} ${h.toFixed(1)}`,
  ].join(" ");
}

export const JourneyTimeline = memo(function JourneyTimeline() {
  const trackRef = useRef<HTMLDivElement>(null);
  const activePathRef = useRef<SVGPathElement>(null);
  const travelingDotRef = useRef<HTMLDivElement>(null);
  const mobileBarRef = useRef<HTMLDivElement>(null);
  const qBoxGlowRef = useRef<HTMLDivElement>(null);
  const pathLengthRef = useRef<number>(0);

  const [trackHeight, setTrackHeight] = useState<number>(1150);

  // Measure the exact pixel height of the timeline track so 1 SVG unit === 1 CSS pixel
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const measure = () => {
      const h = Math.max(400, Math.round(el.offsetHeight));
      setTrackHeight(h);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const wavePath = buildWavePath(SVG_WIDTH, trackHeight);

  // Direct, bulletproof 60fps scroll-driven animation (captures scroll on window, body, or any parent)
  useEffect(() => {
    let rafId = 0;
    let currentProgress = 0;
    let targetProgress = 0;
    let isRunning = false;

    const computeTargetProgress = (): number => {
      const trackEl = trackRef.current;
      if (!trackEl) return 0;

      const rect = trackEl.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;

      // Start drawing when the top of the timeline crosses 78% down the viewport;
      // Finish at 100% when the bottom of the timeline reaches 62% down the viewport.
      const startAnchor = vh * 0.78;
      const endAnchor = vh * 0.62;
      const totalSpan = Math.max(1, rect.height + (startAnchor - endAnchor));
      const raw = (startAnchor - rect.top) / totalSpan;
      return Math.max(0, Math.min(1, raw));
    };

    const applyProgressToDom = (p: number) => {
      const pathEl = activePathRef.current;
      const dotEl = travelingDotRef.current;
      const mobileBar = mobileBarRef.current;
      const qBox = qBoxGlowRef.current;

      if (pathEl) {
        const totalLen = pathLengthRef.current;
        if (totalLen > 0) {
          pathEl.style.strokeDasharray = `${totalLen}`;
          pathEl.style.strokeDashoffset = `${totalLen * (1 - p)}`;

          if (dotEl) {
            const pt = pathEl.getPointAtLength(p * totalLen);
            dotEl.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0) translate(-50%, -50%)`;
            dotEl.style.opacity = p > 0.005 ? "1" : "0";
          }
        }
      }

      if (mobileBar) {
        mobileBar.style.transform = `scaleY(${p})`;
      }

      if (qBox) {
        const reachedEnd = p >= 0.94;
        qBox.style.boxShadow = reachedEnd
          ? "0 0 38px rgba(19, 136, 8, 0.55)"
          : "0 0 22px rgba(19, 136, 8, 0.18)";
      }
    };

    const tick = () => {
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) < 0.0008) {
        currentProgress = targetProgress;
        applyProgressToDom(currentProgress);
        isRunning = false;
        return;
      }

      currentProgress += diff * 0.14;
      applyProgressToDom(currentProgress);
      rafId = requestAnimationFrame(tick);
    };

    const handleScroll = () => {
      targetProgress = computeTargetProgress();
      if (!isRunning) {
        isRunning = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    // Cache SVG path length whenever wavePath or trackHeight updates
    pathLengthRef.current = activePathRef.current?.getTotalLength() ?? 0;

    // Initialize immediately on mount and whenever trackHeight changes
    targetProgress = computeTargetProgress();
    currentProgress = targetProgress;
    applyProgressToDom(currentProgress);

    // Capture-phase scroll listener catches window, body, document, and iframe scroll containers
    window.addEventListener("scroll", handleScroll, { passive: true, capture: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll, { capture: true });
      window.removeEventListener("resize", handleScroll);
    };
  }, [trackHeight, wavePath]);

  // Milestones in chronological order (oldest to latest)
  const experienceData = portfolioData.experience || [];
  const milestones = [...experienceData]
    .reverse()
    .filter((m): m is (typeof experienceData)[number] => Boolean(m && m.role));

  const scrollToContact = () => {
    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="relative w-full max-w-7xl mx-auto py-4 px-4 sm:px-6 overflow-x-clip">
      {/* Scroll-Tracked Timeline Track (ends right at the top rim of the "What's next?" box) */}
      <div ref={trackRef} className="relative pt-4 pb-8">
        {/* Desktop Wavy Tricolor Path Overlay (Exact 1:1 Pixel SVG Synced with Scroll) */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 hidden lg:block pointer-events-none"
          style={{ width: `${SVG_WIDTH}px` }}
        >
          {/* Start Dot (Orange) */}
          <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#FF9933] shadow-[0_0_16px_#FF9933] z-20" />

          <svg
            width={SVG_WIDTH}
            height={trackHeight}
            viewBox={`0 0 ${SVG_WIDTH} ${trackHeight}`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block w-full h-full overflow-visible"
          >
            <defs>
              <linearGradient
                id="journeyGradient"
                x1="0"
                y1="0"
                x2="0"
                y2={trackHeight}
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#FF9933" />
                <stop offset="50%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#138808" />
              </linearGradient>
            </defs>

            {/* Subtle Base Guide Path */}
            <path
              d={wavePath}
              className="stroke-foreground/10 dark:stroke-white/10"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Scroll-Synced Glowing Tricolor Active Path */}
            <path
              ref={activePathRef}
              d={wavePath}
              stroke="url(#journeyGradient)"
              strokeWidth="4.5"
              strokeLinecap="round"
              className="drop-shadow-[0_0_10px_rgba(255,255,255,0.28)]"
            />
          </svg>

          {/* Traveling Glowing White Dot locked to the exact leading scroll pixel */}
          <div
            ref={travelingDotRef}
            style={{
              left: 0,
              top: 0,
              opacity: 0,
              transform: `translate3d(${SVG_WIDTH * 0.5}px, 0px, 0) translate(-50%, -50%)`,
            }}
            className="absolute w-4 h-4 rounded-full bg-white shadow-[0_0_18px_rgba(255,255,255,0.95),0_0_6px_rgba(255,255,255,1)] z-20 will-change-transform"
          />
        </div>

        {/* Mobile Scroll-Synced Vertical Tricolor Spine */}
        <div
          aria-hidden="true"
          className="lg:hidden absolute left-2 top-4 bottom-0 w-[3px] rounded-full bg-foreground/10 dark:bg-white/10 overflow-hidden"
        >
          <div
            ref={mobileBarRef}
            style={{ transform: "scaleY(0)" }}
            className="w-full h-full origin-top bg-gradient-to-b from-[#FF9933] via-white to-[#138808] shadow-[0_0_12px_rgba(255,255,255,0.5)] will-change-transform"
          />
        </div>

        {/* Alternating Milestones with Scroll-Triggered Reveal */}
        <div className="space-y-6 lg:space-y-0 relative z-10 pl-7 lg:pl-0">
          {milestones.map((milestone, i) => {
            const isLeft = i % 2 === 0;
            return (
              <div
                key={`${milestone.role}-${milestone.period}`}
                className={`relative flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-10 ${
                  isLeft ? "lg:flex-row" : "lg:flex-row-reverse"
                } ${i > 0 ? "lg:-mt-16" : ""}`}
              >
                {/* Mobile Node Marker on Left Spine */}
                <div
                  aria-hidden="true"
                  className="lg:hidden absolute -left-[25px] top-7 w-3 h-3 rounded-full bg-background border-2 border-[#FF9933] shadow-[0_0_8px_rgba(255,153,51,0.5)] z-20"
                />

                {/* Content Card */}
                <motion.div
                  initial={{ opacity: 0, y: 24, x: isLeft ? -24 : 24 }}
                  whileInView={{ opacity: 1, y: 0, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.6,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="w-full lg:w-[42%] group"
                >
                  <div className="relative bg-secondary/5 backdrop-blur-2xl border border-foreground/10 dark:border-white/10 rounded-[1.5rem] sm:rounded-[2rem] p-5 sm:p-6 lg:p-7 hover:bg-secondary/10 transition-all duration-500 shadow-2xl shadow-black/20 dark:shadow-black/30 overflow-hidden">
                    {/* Glass Highlight */}
                    <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-foreground/[0.03] dark:from-white/5 to-transparent pointer-events-none" />

                    <div className="flex items-center gap-2.5 text-[#FF9933] font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.35em] mb-3 font-medium">
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                      <span>{milestone.period}</span>
                    </div>

                    <h3 className="text-xl sm:text-2xl lg:text-3xl font-display font-semibold mb-2 group-hover:text-[#FF9933] transition-colors duration-300">
                      {milestone.role}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-muted-foreground mb-4 text-xs sm:text-sm">
                      <span className="flex items-center gap-1.5">
                        <Briefcase className="h-3.5 w-3.5 shrink-0" />
                        {milestone.company}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {milestone.location}
                      </span>
                    </div>

                    <p className="text-muted-foreground mb-4 sm:mb-5 leading-[1.6] font-normal text-sm sm:text-base">
                      {milestone.description}
                    </p>

                    <ul className="space-y-2.5">
                      {milestone.achievements.map((achievement, j) => (
                        <li
                          key={j}
                          className="flex items-start gap-3 text-xs sm:text-sm text-muted-foreground/90 leading-[1.6]"
                        >
                          <div className="h-1.5 w-1.5 rounded-full bg-[#FF9933] shadow-[0_0_10px_#FF9933] mt-2 shrink-0" />
                          <span>{achievement}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>

                {/* Spacer for the center wave on desktop */}
                <div className="hidden lg:block w-[16%]" />

                {/* Opposite side empty column for alternating layout */}
                <div className="hidden lg:block w-[42%]" />
              </div>
            );
          })}
        </div>
      </div>

      {/* "What's next?" CTA anchored seamlessly at the end of the scroll path */}
      <div className="flex flex-col items-center justify-center pt-1 pb-2 relative z-20">
        <motion.button
          type="button"
          onClick={scrollToContact}
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="group/qbox flex flex-col items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138808] rounded-3xl p-1"
          aria-label="What's next? Scroll to contact"
        >
          <div
            ref={qBoxGlowRef}
            className="relative w-16 h-16 sm:w-20 sm:h-20 bg-background border-2 border-[#138808] rounded-3xl flex items-center justify-center shadow-[0_0_22px_rgba(19,136,8,0.18)] group-hover/qbox:shadow-[0_0_40px_rgba(19,136,8,0.45)] active:scale-95 transition-all duration-500"
          >
            <HelpCircle className="h-8 w-8 sm:h-10 sm:w-10 text-[#138808]" />
            <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#138808] opacity-75" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#138808]" />
            </span>
          </div>
          <div className="mt-3 text-center">
            <p className="text-[11px] sm:text-[12px] font-mono uppercase tracking-[0.4em] text-[#138808] font-semibold">
              What&apos;s next?
            </p>
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground opacity-80 lg:opacity-0 lg:group-hover/qbox:opacity-100 transition-opacity mt-1">
              <span>Let&apos;s collaborate</span>
              <ArrowUpRight className="h-3 w-3" />
            </div>
          </div>
        </motion.button>
      </div>
    </div>
  );
});
