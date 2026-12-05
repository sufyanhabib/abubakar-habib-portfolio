import { portfolioData } from "@/data/portfolio";
import { SHINOBI_IMAGES } from "@/constants/assetRegistry";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { Suspense, lazy } from "react";

const LazyLocationCard = lazy(() =>
  import("@/components/LocationCard").then((m) => ({ default: m.LocationCard }))
);

export function About() {
  const { about } = portfolioData;
  const storyBlocks = about.story.split("\n\n").filter(Boolean);
  const labels = ["01. The Foundation", "02. The Practical Path", "03. The Transition", "04. Current Focus"];

  return (
    <section
      id="about"
      data-section-id="about"
      className="relative bg-background pt-32 pb-24 border-y border-foreground/5 scroll-mt-24"
    >
      <div className="container-responsive space-y-24 lg:space-y-32 relative z-10">
        {/* Top Section: Narrative Storytelling */}
        <div className="space-y-16">
          <div className="space-y-4 max-w-3xl">
            <div className="flex items-center gap-4">
              <div className="h-[1px] w-12 bg-primary/40" />
              <span className="text-xs font-mono uppercase tracking-[0.3em] text-muted-foreground font-semibold">
                The Narrative
              </span>
            </div>
            <h2 className="text-fluid-h2 font-display font-bold tracking-tight">
              Bridging the gap between <br className="hidden sm:block" />
              <span className="text-muted-foreground">systems and interfaces.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-7 space-y-10">
              {storyBlocks.map((block, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="relative pl-6 sm:pl-8 border-l-2 border-primary/20 hover:border-primary/60 transition-colors duration-300"
                >
                  <div
                    aria-hidden="true"
                    className="absolute -left-[1px] top-[3px] -translate-x-1/2 w-2.5 h-2.5 bg-background border-2 border-primary rotate-45 ring-2 ring-background z-10"
                  />
                  <span className="block text-xs font-mono uppercase tracking-[0.2em] text-primary mb-2 font-semibold">
                    {labels[i] || `0${i + 1}. Chapter`}
                  </span>
                  <p className="text-base sm:text-lg leading-relaxed text-muted-foreground font-light">
                    {block}
                  </p>
                </motion.div>
              ))}

              {/* Archived Shinobi Dossier Link Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.25 }}
                className="pt-4"
              >
                <Link
                  to="/dossier"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative block p-6 sm:p-8 rounded-2xl bg-foreground/[0.02] hover:bg-foreground/[0.04] border border-dashed border-foreground/15 hover:border-foreground/35 transition-all duration-500 overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-[0.06] group-hover:opacity-[0.11] transition-opacity duration-500"
                  >
                    <img
                      src={SHINOBI_IMAGES.ornaments.ornament5}
                      className="absolute -right-6 -bottom-10 w-52 grayscale rotate-6 group-hover:rotate-3 transition-transform duration-700"
                      alt=""
                    />
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-4 sm:gap-6">
                    <div className="space-y-2 min-w-0">
                      <div className="flex items-center gap-2.5 text-[10px] font-mono uppercase tracking-[0.28em] text-muted-foreground">
                        <span className="h-2 w-2 rounded-full bg-muted-foreground/70 group-hover:bg-foreground transition-colors" />
                        <span>Classified Directive</span>
                      </div>
                      <h4 className="text-xl sm:text-2xl font-display font-black uppercase italic -skew-x-6 tracking-tight text-foreground">
                        Archived Shinobi Dossier
                      </h4>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="hidden sm:block text-right">
                        <span className="block text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
                          Status
                        </span>
                        <span className="block text-xs font-mono font-semibold tracking-wider text-foreground">
                          ACTIVE_LINK
                        </span>
                      </div>
                      <div className="h-12 w-12 rounded-2xl bg-foreground text-background flex items-center justify-center shrink-0 shadow-[0_0_24px_rgba(255,255,255,0.16)] dark:shadow-[0_0_24px_rgba(255,255,255,0.22)] transition-transform duration-300 group-hover:scale-105 group-hover:-translate-y-0.5">
                        <ExternalLink className="w-5 h-5 stroke-[2.2]" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            </div>

            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="p-6 sm:p-8 rounded-3xl bg-foreground/[0.02] border border-foreground/10 space-y-6"
              >
                <div className="pb-6 border-b border-foreground/10">
                  <h4 className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground mb-2">
                    Current base
                  </h4>
                  <p className="text-xl font-display font-bold text-foreground">
                    {portfolioData.identity.location}
                  </p>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed font-light">
                    Operating from India, bringing systems-thinking and networking fundamentals to
                    modern web interfaces.
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-[0.25em] text-muted-foreground mb-2">
                    Academic path
                  </h4>
                  <p className="text-xl font-display font-bold text-foreground">
                    MCA, Bihar University
                  </p>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed font-light">
                    Master of Computer Applications, focused on computer networks, operating
                    systems, and software engineering.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Bottom Section: Interactive Location Experience */}
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <div className="h-[1px] w-12 bg-primary/40" />
                <span className="text-xs font-mono uppercase tracking-[0.3em] text-muted-foreground font-semibold">
                  Location map
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
                Location &amp; distance
              </h3>
            </div>
            <p className="text-sm text-muted-foreground max-w-md font-light">
              See where I&apos;m based and calculate the approximate distance to your location.
            </p>
          </div>
          <Suspense
            fallback={
              <div className="h-[400px] rounded-3xl bg-foreground/[0.02] border border-foreground/10 flex items-center justify-center text-muted-foreground font-mono text-xs">
                Loading interactive map...
              </div>
            }
          >
            <LazyLocationCard />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
