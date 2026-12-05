import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Github, Linkedin, Mail, Codepen, ArrowRight, SlidersHorizontal, X } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { useRef, useState, Suspense, lazy } from "react";
import { useSound } from "@/components/SoundProvider";
import { DitherVectorCanvas } from "@/components/DitherVectorCanvas";
import { TonalWaveDivider } from "@/components/ui/TonalWaveDivider";

const LazyHeroGlobe = lazy(() => import("@/components/HeroGlobe").then(m => ({ default: m.HeroGlobe })));

export function Hero() {
  const { identity } = portfolioData;
  const containerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { playClick } = useSound();
  const [isControlsOpen, setIsControlsOpen] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Parallax offsets for background elements
  const y1 = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);
  const contentScale = useTransform(scrollYProgress, [0, 0.4], [1, 0.98]);

  return (
    <section
      id="hero"
      data-section-id="hero"
      ref={containerRef}
      className="relative min-h-screen flex items-center pt-24 pb-12 px-6 md:px-12 lg:px-24 overflow-hidden overflow-x-clip bg-background transition-colors duration-700"
    >
      {/* Dynamic Atmospheric Background */}
      <div className="absolute inset-0 z-0 text-foreground pointer-events-none">
        {/* Atmospheric Blobs */}
        <motion.div
          style={{ y: shouldReduceMotion ? 0 : y1 }}
          className="absolute top-[-15%] right-[-10%] w-[65%] h-[65%] rounded-full bg-indigo-900/20 dark:bg-indigo-900/20 blur-[150px]"
        />
        <motion.div
          style={{ y: shouldReduceMotion ? 0 : y2 }}
          className="absolute bottom-[-15%] left-[-10%] w-[55%] h-[55%] rounded-full bg-blue-900/15 dark:bg-blue-900/15 blur-[130px]"
        />
        <div className="absolute top-[25%] left-[35%] w-[35%] h-[35%] rounded-full bg-blue-500/20 blur-[120px] animate-pulse" />

        {/* Animated Horizontal Scanner Lines */}
        <div className="absolute inset-0 overflow-hidden opacity-20">
          <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent animate-[move_8s_linear_infinite]" />
          <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent animate-[move_12s_linear_infinite_2s]" />
        </div>

        {/* Subtle Grain Texture */}
        <div
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.04]"
          style={{
            backgroundImage: "url('https://www.transparenttextures.com/patterns/carbon-fibre.png')",
          }}
        />
      </div>

      {/* Interactive Dot-Matrix Dither Vector Engine with collapsible controls positioned cleanly above the bottom wave */}
      <DitherVectorCanvas
        dotSize={3.0}
        dotSpacing={18}
        ditherAlgorithm="bayer"
        preset="network-mesh"
        showControls={isControlsOpen}
        className="absolute inset-0 w-full h-full z-auto pointer-events-none [&>div:has(button)]:!top-auto [&>div:has(button)]:!bottom-16 sm:[&>div:has(button)]:!bottom-20 [&>div:has(button)]:!right-16 sm:[&>div:has(button)]:!right-[4.5rem] [&>div:has(button)]:!left-auto [&>div:has(button)]:!translate-x-0 [&>div:has(button)]:!z-20 [&>div:has(button)]:!max-w-[calc(100vw-5.25rem)] [&>div:has(button)]:overflow-x-auto [&>div:has(button)]:whitespace-nowrap"
      />

      {/* Collapsible Canvas Controls Toggle Pill (sits above TonalWaveDivider) */}
      <div className="absolute bottom-16 sm:bottom-20 right-4 sm:right-6 z-20 flex items-center">
        <AnimatePresence mode="wait" initial={false}>
          {!isControlsOpen ? (
            <motion.button
              key="canvas-pill-collapsed"
              type="button"
              onClick={() => {
                playClick();
                setIsControlsOpen(true);
              }}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              aria-expanded={false}
              aria-label="Open canvas controls"
              className="group cursor-pointer inline-flex items-center gap-2 h-9 px-3.5 rounded-full bg-background/80 dark:bg-[#0c1017]/80 backdrop-blur-md border border-foreground/15 dark:border-slate-700/60 text-xs font-mono font-medium text-foreground/85 dark:text-slate-200 shadow-lg shadow-black/25 hover:border-emerald-500/50 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-300 transition-all duration-200"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400 transition-transform duration-200 group-hover:rotate-12" />
              <span>Canvas</span>
            </motion.button>
          ) : (
            <motion.button
              key="canvas-pill-close"
              type="button"
              onClick={() => {
                playClick();
                setIsControlsOpen(false);
              }}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              aria-expanded={true}
              aria-label="Close canvas controls"
              title="Close canvas controls"
              className="cursor-pointer inline-flex items-center justify-center h-9 w-9 rounded-full bg-background/85 dark:bg-[#0c1017]/85 backdrop-blur-md border border-foreground/15 dark:border-slate-700/60 text-muted-foreground hover:border-emerald-500/50 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-300 shadow-lg shadow-black/25 transition-all duration-200"
            >
              <X className="h-4 w-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Subtle Left-Side Radial Vignette behind Hero Typography (keeps 3D globe & right-side dots bright) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[6] bg-[radial-gradient(ellipse_62%_78%_at_24%_50%,hsl(var(--background)/0.92)_0%,hsl(var(--background)/0.72)_45%,transparent_80%)]"
      />

      {/* Layered Tonal Wave Transition into Main Content */}
      <TonalWaveDivider
        variant="hero"
        className="absolute -bottom-[1px] left-0 right-0 z-[7]"
      />

      <div className="relative z-10 container-responsive grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-8 lg:py-0">
        <motion.div
          style={{
            opacity: shouldReduceMotion ? 1 : contentOpacity,
            scale: shouldReduceMotion ? 1 : contentScale,
          }}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="relative isolate text-center lg:text-left order-2 lg:order-1"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-background/75 backdrop-blur-md border border-foreground/20 shadow-md mb-6 md:mb-8"
          >
            <span className="h-2 w-2 rounded-full bg-muted-foreground animate-pulse" />
            <span className="text-[11px] sm:text-xs font-mono font-medium uppercase tracking-[0.25em] text-foreground">
              Available for new opportunities
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-fluid-h1 font-display font-bold tracking-tighter mb-6 md:mb-8 drop-shadow-[0_4px_20px_hsl(var(--background))]"
          >
            <span className="text-tricolor animate-gradient-x inline-block">
              {identity.name}
            </span>
          </motion.h1>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-lg sm:text-xl md:text-2xl font-display font-semibold text-foreground/95 mb-4 max-w-xl mx-auto lg:mx-0 leading-relaxed drop-shadow-[0_2px_12px_hsl(var(--background))]"
          >
            {identity.title}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="text-base md:text-lg text-foreground/85 dark:text-slate-200/95 max-w-lg mx-auto lg:mx-0 mb-12 leading-relaxed font-normal drop-shadow-[0_2px_12px_hsl(var(--background))]"
          >
            {identity.valueProp}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 sm:gap-5 mb-12 md:mb-16"
          >
            <Button size="xl" className="w-full sm:w-auto rounded-full px-10 bg-primary text-primary-foreground hover:opacity-90 transition-all duration-300 shadow-xl shadow-primary/20" asChild>
              <a href="#projects">
                View projects <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
            <Button size="xl" variant="outline" className="w-full sm:w-auto rounded-full px-10 bg-background/80 backdrop-blur-md border-foreground/30 text-foreground hover:bg-background/95 transition-all duration-300 shadow-md" asChild>
              <a href="#contact">Contact me</a>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex items-center justify-center lg:justify-start gap-5 mb-12"
          >
            {[
              { icon: Github, href: identity.github, label: "GitHub" },
              { icon: Linkedin, href: identity.linkedin, label: "LinkedIn" },
              { icon: Codepen, href: identity.codepen, label: "CodePen" },
              { icon: Mail, href: `mailto:${identity.email}`, label: "Email" },
            ].map((social) => {
              const isPlaceholder = !social.href || social.href === "#";
              return (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target={isPlaceholder ? undefined : "_blank"}
                  rel={isPlaceholder ? undefined : "noopener noreferrer"}
                  aria-label={social.label}
                  aria-disabled={isPlaceholder ? true : undefined}
                  onClick={isPlaceholder ? (e) => e.preventDefault() : undefined}
                  whileHover={{ y: -4 }}
                  className="group relative flex items-center justify-center w-12 h-12 rounded-full bg-background/80 backdrop-blur-md border border-foreground/20 hover:border-primary/60 hover:bg-primary/10 shadow-md transition-all duration-500"
                >
                  <social.icon className="h-5 w-5 text-foreground/80 group-hover:text-primary transition-colors duration-300" />

                  {/* Premium Glow Effect */}
                  <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                  {/* Tooltip-like label */}
                  <span className="absolute -top-10 scale-0 group-hover:scale-100 transition-all duration-300 bg-foreground text-background text-[10px] font-mono px-2 py-1 rounded uppercase tracking-widest pointer-events-none">
                    {social.label}
                  </span>
                </motion.a>
              );
            })}
          </motion.div>
        </motion.div>

        {/* Hero Visual Element */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative px-4 sm:px-8 lg:px-0 flex justify-center lg:justify-end order-1 lg:order-2 mb-8 lg:mb-0"
        >
          <div className="relative w-full max-w-[240px] sm:max-w-[320px] md:max-w-lg aspect-square group lg:-mt-20">
            {/* Background Abstract Waves */}
            <div className="absolute inset-0 z-0 overflow-visible pointer-events-none">
              <svg viewBox="0 0 400 400" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] opacity-20 dark:opacity-30">
                <motion.path
                  d="M0,200 Q100,100 200,200 T400,200"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  className="text-primary"
                  animate={{ d: ["M0,200 Q100,150 200,200 T400,200", "M0,200 Q100,250 200,200 T400,200", "M0,200 Q100,150 200,200 T400,200"] }}
                  transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.path
                  d="M0,220 Q100,120 200,220 T400,220"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  className="text-primary/50"
                  animate={{ d: ["M0,220 Q100,170 200,220 T400,220", "M0,220 Q100,270 200,220 T400,220", "M0,220 Q100,170 200,220 T400,220"] }}
                  transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                />
              </svg>
            </div>

            {/* Premium Circular Frame */}
            <div className="relative z-10 w-full h-full rounded-full overflow-hidden border-4 border-primary/20 shadow-2xl shadow-primary/10 bg-muted/30 backdrop-blur-sm">
              <Suspense fallback={<div className="w-full h-full bg-muted/20 animate-pulse" />}>
                <LazyHeroGlobe />
              </Suspense>
            </div>

            {/* Floating Interactive Badges */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
              whileTap={{ scale: 0.95 }}
              onClick={() => playClick()}
              className="absolute top-10 -left-4 md:-left-8 bg-background/85 backdrop-blur-md border-2 border-orange-500/40 px-4 py-2 rounded-full shadow-lg z-20 flex items-center gap-2 cursor-pointer select-none"
            >
              <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
              <span className="text-[11px] md:text-xs font-mono font-bold tracking-wider uppercase text-orange-500">
                Frontend
              </span>
            </motion.div>

            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
              whileTap={{ scale: 0.95 }}
              onClick={() => playClick()}
              className="absolute bottom-8 sm:bottom-12 md:bottom-20 -right-2 sm:-right-4 md:-right-8 bg-background/85 backdrop-blur-md border-2 border-emerald-500/40 px-4 py-2 rounded-full shadow-lg z-20 flex items-center gap-2 cursor-pointer select-none"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] md:text-xs font-mono font-bold tracking-wider uppercase text-emerald-500">
                Network
              </span>
            </motion.div>

            <motion.div
              animate={{ x: [0, 8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
              whileTap={{ scale: 0.95 }}
              onClick={() => playClick()}
              className="absolute top-[35%] sm:top-[40%] md:top-1/2 -right-4 sm:-right-8 md:-right-12 bg-background/85 backdrop-blur-md border-2 border-primary/40 px-4 py-2 rounded-full shadow-lg z-20 flex items-center gap-2 cursor-pointer select-none"
            >
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span className="text-[11px] md:text-xs font-mono font-bold tracking-wider uppercase text-foreground">
                AI Engineer
              </span>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
