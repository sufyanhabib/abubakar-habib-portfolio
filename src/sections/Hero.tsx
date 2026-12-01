import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Github, Linkedin, Mail, Codepen, ArrowRight, Download } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { useRef, Suspense, lazy } from "react";
import { useSound } from "@/components/SoundProvider";
import { DitherVectorCanvas } from "@/components/DitherVectorCanvas";

const LazyHeroGlobe = lazy(() => import("@/components/HeroGlobe").then(m => ({ default: m.HeroGlobe })));

export function Hero() {
  const { identity } = portfolioData;
  const containerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { playClick } = useSound();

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
      className="relative min-h-screen flex items-center pt-24 pb-12 px-6 md:px-12 lg:px-24 overflow-hidden bg-background transition-colors duration-700"
    >
      {/* Premium Background System */}
      <div className="absolute inset-0 z-0 text-foreground pointer-events-none">
        {/* Layered Radial Glows - Dark Mode */}
        <motion.div 
          style={{ y: shouldReduceMotion ? 0 : y1 }}
          className="absolute top-[-10%] right-[-5%] w-[70%] h-[70%] rounded-full bg-indigo-900/20 dark:bg-indigo-900/20 bg-blue-100/40 blur-[120px] mix-blend-multiply dark:mix-blend-screen opacity-0 dark:opacity-100" 
        />
        <motion.div 
          style={{ y: shouldReduceMotion ? 0 : y2 }}
          className="absolute bottom-[-10%] left-[-5%] w-[60%] h-[60%] rounded-full bg-blue-900/15 dark:bg-blue-900/15 bg-sky-100/30 blur-[100px] mix-blend-multiply dark:mix-blend-screen opacity-0 dark:opacity-100" 
        />

        {/* Layered Shapes - Light Mode */}
        <div className="absolute inset-0 opacity-100 dark:opacity-100 md:dark:opacity-0 transition-opacity duration-700">
          <div className="absolute top-0 right-0 w-full h-full overflow-hidden">
            {/* The Dynamic Base Layer */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#020617] via-[hsl(200,70%,78%)]/10 to-[#020617] md:bg-gradient-to-br md:from-[hsl(200,70%,78%)]/30 md:via-white md:to-white" />
            
            {/* The Technical Grid - Visible in Dark Mode */}
            <div className="absolute inset-0 dossier-grid opacity-20 dark:opacity-30 pointer-events-none" />
            <div className="absolute inset-0 dossier-grid-dense opacity-10 dark:opacity-20 pointer-events-none" />
            
            {/* Cyberpunk Accents - Radiant Glows */}
            <div className="absolute top-1/4 -right-1/4 w-[600px] h-[600px] bg-primary/20 blur-[140px] rounded-full mix-blend-screen opacity-0 dark:opacity-40 animate-pulse pointer-events-none" />
            <div className="absolute bottom-0 -left-1/4 w-[500px] h-[500px] bg-blue-500/20 blur-[120px] rounded-full mix-blend-screen opacity-0 dark:opacity-30 animate-pulse delay-700 pointer-events-none" />
            
            {/* Horizontal "Scanner" Lines */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent blur-sm animate-[move_5s_linear_infinite]" style={{ top: '20%' }} />
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent blur-sm animate-[move_8s_linear_infinite_reverse]" style={{ top: '60%' }} />
          </div>
          <motion.div 
            animate={{ 
              scale: [1, 1.05, 1],
              rotate: [0, 1, 0]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute top-[-20%] right-[-10%] w-[80%] h-[80%] rounded-[40%_60%_70%_30%/40%_50%_60%_50%] bg-sky-100/20 blur-3xl" 
          />
        </div>
        
        {/* Subtle Texture Overlay */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />

        {/* Organic Layered Divider */}
        <div className="absolute bottom-0 left-0 right-0 h-[25vh] z-0 pointer-events-none">
          <svg 
            viewBox="0 0 1440 320" 
            className="absolute bottom-0 w-full h-full"
            preserveAspectRatio="none"
          >
            <motion.path 
              style={{ y: shouldReduceMotion ? 0 : useTransform(scrollYProgress, [0, 1], [0, 40]) }}
              className="fill-background/40 dark:fill-[#0d0d12]"
              d="M0,160L48,176C96,192,192,224,288,224C384,224,480,192,576,165.3C672,139,768,117,864,128C960,139,1056,181,1152,197.3C1248,213,1344,203,1392,197.3L1440,192L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
            ></motion.path>
          </svg>
        </div>
      </div>

      {/* Interactive Dot-Matrix Dither Vector Engine mounted directly at z-[5] with no CSS mask */}
      <DitherVectorCanvas
        dotSize={3.0}
        dotSpacing={18}
        ditherAlgorithm="bayer"
        preset="network-mesh"
        showControls={true}
        className="absolute inset-0 w-full h-full z-[5] pointer-events-none"
      />

      {/* Subtle Left-Side Radial Vignette behind Hero Typography (keeps 3D globe & right-side dots bright) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[6] bg-[radial-gradient(ellipse_62%_78%_at_24%_50%,hsl(var(--background)/0.92)_0%,hsl(var(--background)/0.72)_45%,transparent_80%)]"
      />

      <div className="relative z-10 container-responsive grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-8 lg:py-0">
        <motion.div
          style={{ 
            opacity: shouldReduceMotion ? 1 : contentOpacity,
            scale: shouldReduceMotion ? 1 : contentScale
          }}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="relative isolate text-center lg:text-left order-2 lg:order-1"
        >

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
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="text-primary font-mono font-semibold text-[10px] md:text-xs tracking-[0.28em] uppercase mb-10 flex items-center justify-center lg:justify-start gap-3"
          >
            <span className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-background/85 backdrop-blur-md border border-primary/30 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              Available for new opportunities
            </span>
          </motion.p>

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
                View Projects <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
            <Button size="xl" variant="outline" className="w-full sm:w-auto rounded-full px-10 bg-background/80 backdrop-blur-md border-foreground/30 text-foreground hover:bg-background/95 transition-all duration-300 shadow-md" asChild>
              <a href="#contact">Contact Me</a>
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
              { icon: Mail, href: `mailto:${identity.email}`, label: "Email" }
            ].map((social) => (
              <motion.a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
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
            ))}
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
            {/* Background Abstract Waves (Inspired by Josh but techy) */}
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

            {/* Floating Labels (Pills) */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
              whileTap={{ scale: 0.95 }}
              onClick={() => playClick()}
              className="absolute top-10 -left-4 md:-left-8 bg-background/90 backdrop-blur-md border-2 border-orange-500/50 px-4 py-2 rounded-full shadow-xl z-20 flex items-center gap-2 cursor-pointer select-none group/tag"
            >
              <div className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-pulse group-hover/tag:scale-125 transition-transform" />
              <span className="text-[10px] md:text-xs font-mono font-bold uppercase tracking-widest text-orange-500">Frontend</span>
            </motion.div>

             <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
              whileTap={{ scale: 0.95 }}
              onClick={() => playClick()}
              className="absolute bottom-8 sm:bottom-12 md:bottom-20 -right-2 sm:-right-4 md:-right-8 bg-background/90 backdrop-blur-md border-2 border-dashed border-green-500/50 px-4 py-2 rounded-full shadow-xl z-20 flex items-center gap-2 cursor-pointer select-none group/tag"
            >
              <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse group-hover/tag:scale-125 transition-transform" />
              <span className="text-[10px] md:text-xs font-mono font-bold uppercase tracking-widest text-green-500">Network</span>
            </motion.div>

            <motion.div 
              animate={{ x: [0, 8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
              whileTap={{ scale: 0.95 }}
              onClick={() => playClick()}
              className="absolute top-[35%] sm:top-[40%] md:top-1/2 -right-4 sm:-right-8 md:-right-12 bg-background/90 backdrop-blur-md border-2 border-dotted border-primary/50 px-4 py-2 rounded-full shadow-xl z-20 flex items-center gap-2 cursor-pointer select-none group/tag"
            >
              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse group-hover/tag:scale-125 transition-transform" />
              <span className="text-[10px] md:text-xs font-mono font-bold uppercase tracking-widest text-primary">AI Engineer</span>
            </motion.div>
          </div>
        </motion.div>
      </div>

    </section>
  );
}
