"use client";

import React from "react";
import { ArrowRight, Terminal, Network } from "lucide-react";
import {
  DitherVectorCanvas,
  DitherAlgorithm,
  DitherPreset,
} from "./DitherVectorCanvas";

export interface HeroSectionProps {
  /** Optional custom SVG or PNG/JPG path to render as a dithered dot matrix */
  customImageSrc?: string;
  /** Initial preset when no customImageSrc is supplied */
  initialPreset?: DitherPreset;
  /** Initial dithering quantization algorithm */
  ditherAlgorithm?: DitherAlgorithm;
}

/**
 * Minimal HeroSection wrapper demonstrating how to layer DitherVectorCanvas
 * behind and alongside portfolio typography using radial CSS mask gradients
 * to preserve WCAG AA text legibility.
 */
export function HeroSection({
  customImageSrc,
  initialPreset = "network-mesh",
  ditherAlgorithm = "bayer",
}: HeroSectionProps) {
  return (
    <section
      aria-label="Developer Portfolio Hero"
      className="relative min-h-screen w-full flex items-center overflow-hidden bg-background text-foreground px-6 md:px-12 lg:px-24 py-24"
    >
      {/* 1. Interactive Dither Matrix Layer */}
      <DitherVectorCanvas
        dotSize={3.0}
        dotSpacing={18}
        preset={initialPreset}
        ditherAlgorithm={ditherAlgorithm}
        imageSrc={customImageSrc}
        showControls={true}
        className="absolute inset-0 w-full h-full z-[5] pointer-events-none"
      />

      {/* 2. Soft Readability Scrim Behind Left Typography Column */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-background via-background/80 to-transparent lg:w-3/5"
      />

      {/* 3. Foreground Portfolio Typography */}
      <div className="relative z-20 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-3 text-xs font-mono uppercase tracking-widest text-primary">
            <Network className="w-4 h-4" aria-hidden="true" />
            <span>Network Engineer</span>
            <span aria-hidden="true">·</span>
            <Terminal className="w-4 h-4" aria-hidden="true" />
            <span>React Frontend Developer</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-display font-bold tracking-tight text-foreground leading-[1.08]">
            Abubakar Habib
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed font-light">
            Engineering resilient network architectures and crafting 60fps interactive React
            interfaces—bridging packet-level systems engineering with modern web design.
          </p>

          <div className="pt-4 flex flex-wrap items-center gap-4">
            <a
              href="#projects"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold shadow-lg shadow-primary/20 hover:opacity-95 transition-opacity whitespace-nowrap"
            >
              <span>Explore Architecture</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border border-border bg-background/70 backdrop-blur-md text-sm font-medium text-foreground hover:bg-muted/50 transition-colors whitespace-nowrap"
            >
              <span>Get in Touch</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
