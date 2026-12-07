import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Github, ExternalLink, Star, Code, Terminal } from "lucide-react";

export interface Project {
  title: string;
  description: string;
  techStack: string[];
  type: string;
  codeUrl: string;
  liveUrl: string;
  image: string;
}

export interface ProjectCardProps {
  project: Project;
}

interface GitHubMetadata {
  stars: number;
  description: string;
  language: string;
}

type PreviewVariant = "fullstack" | "webapp" | "terminal" | "dataviz" | "canvas" | "uikit";

function getPreviewVariant(project: Project): PreviewVariant {
  const title = project.title.toLowerCase();
  const stack = project.techStack.join(" ").toLowerCase();

  if (title.includes("portfolio") || title.includes("systems")) return "terminal";
  if (stack.includes("node.js") || stack.includes("mongodb")) return "fullstack";
  if (title.includes("dashboard") || title.includes("visualization") || stack.includes("d3")) {
    return "dataviz";
  }
  if (stack.includes("canvas") || title.includes("creative coding")) return "canvas";
  if (project.type === "github") return "webapp";
  return "uikit";
}

function getHostnameLabel(url: string, fallback: string): string {
  try {
    const normalized = url.startsWith("http") ? url : `https://${url}`;
    return new URL(normalized).hostname.replace(/^www\./, "");
  } catch {
    return fallback;
  }
}

function ProjectPreviewHeader({
  project,
  stars,
}: {
  project: Project;
  stars?: number;
}) {
  const variant = getPreviewVariant(project);
  const host = getHostnameLabel(
    project.liveUrl || project.codeUrl,
    project.type === "github" ? "github.com" : "codepen.io"
  );
  const primaryTech = project.techStack.slice(0, 2).join(" / ");

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-foreground/[0.07] dark:border-white/[0.07] bg-foreground/[0.015] dark:bg-[#09090b] select-none">
      {/* Subtle Architectural Dot Grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(rgba(15,23,42,0.12)_1px,transparent_1px)] dark:bg-[radial-gradient(rgba(255,255,255,0.09)_1px,transparent_1px)] [background-size:14px_14px] opacity-80"
      />

      {/* Quiet Emerald Radial Glow on Card Hover */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(52,211,153,0.10),transparent_65%)] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
      />

      {/* Top Metadata Strip (Unboxed Monochrome) */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-3.5 text-[10px] font-mono text-muted-foreground">
        <span className="truncate max-w-[60%] text-foreground/65">{host}</span>
        <div className="flex items-center gap-2 shrink-0">
          {project.type === "github" && typeof stars === "number" && stars > 0 && (
            <>
              <span className="inline-flex items-center gap-1 text-foreground/75 tabular-nums">
                <Star className="w-2.5 h-2.5 fill-current" />
                {stars}
              </span>
              <span aria-hidden="true" className="opacity-40">·</span>
            </>
          )}
          <span className="inline-flex items-center gap-1">
            {project.type === "github" ? (
              <Github className="w-3 h-3" />
            ) : (
              <Code className="w-3 h-3" />
            )}
            <span>{project.type === "github" ? "GitHub" : "CodePen"}</span>
          </span>
        </div>
      </div>

      {/* Tailored Monochrome UI Wireframe / Terminal Preview Stage */}
      <div className="relative z-10 px-4 pt-3 pb-4 h-[calc(100%-2.25rem)] flex items-center justify-center">
        {variant === "fullstack" && (
          <div className="w-full h-full rounded-xl border border-foreground/[0.09] dark:border-white/[0.09] bg-background/80 dark:bg-white/[0.02] p-3 flex flex-col justify-between transition-transform duration-500 group-hover:-translate-y-0.5">
            <div className="flex items-center justify-between border-b border-foreground/[0.06] dark:border-white/[0.06] pb-2">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-foreground/25 dark:bg-white/25" />
                <span className="w-1.5 h-1.5 rounded-full bg-foreground/15 dark:bg-white/15" />
                <span className="w-12 h-1.5 rounded-full bg-foreground/15 dark:bg-white/15 ml-1" />
              </div>
              <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400/90">
                API · 200
              </span>
            </div>
            <div className="grid grid-cols-12 gap-2.5 flex-1 pt-2.5">
              <div className="col-span-7 space-y-1.5">
                <div className="h-2.5 w-3/4 rounded bg-foreground/12 dark:bg-white/12" />
                <div className="h-2 w-full rounded bg-foreground/[0.06] dark:bg-white/[0.06]" />
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <div className="h-8 rounded-md border border-foreground/[0.07] dark:border-white/[0.07] bg-foreground/[0.03] dark:bg-white/[0.03]" />
                  <div className="h-8 rounded-md border border-foreground/[0.07] dark:border-white/[0.07] bg-foreground/[0.03] dark:bg-white/[0.03]" />
                </div>
              </div>
              <div className="col-span-5 rounded-lg border border-foreground/[0.07] dark:border-white/[0.07] bg-foreground/[0.02] dark:bg-white/[0.02] p-2 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="h-1.5 w-2/3 rounded bg-foreground/15 dark:bg-white/15" />
                  <div className="h-1.5 w-1/2 rounded bg-foreground/[0.08] dark:bg-white/[0.08]" />
                </div>
                <div className="h-3.5 w-full rounded bg-emerald-500/20 border border-emerald-500/30" />
              </div>
            </div>
          </div>
        )}

        {variant === "webapp" && (
          <div className="w-full h-full rounded-xl border border-foreground/[0.09] dark:border-white/[0.09] bg-background/80 dark:bg-white/[0.02] p-3 flex flex-col justify-between transition-transform duration-500 group-hover:-translate-y-0.5">
            <div className="flex items-center justify-between">
              <div className="h-2 w-10 rounded-full bg-foreground/20 dark:bg-white/20" />
              <div className="flex items-center gap-1.5">
                <div className="h-1.5 w-5 rounded-full bg-foreground/10 dark:bg-white/10" />
                <div className="h-1.5 w-5 rounded-full bg-foreground/10 dark:bg-white/10" />
                <div className="h-1.5 w-5 rounded-full bg-foreground/10 dark:bg-white/10" />
              </div>
            </div>
            <div className="my-auto py-2 space-y-1.5">
              <div className="h-3 w-3/5 rounded bg-foreground/15 dark:bg-white/15" />
              <div className="h-2 w-4/5 rounded bg-foreground/[0.07] dark:bg-white/[0.07]" />
              <div className="flex items-center gap-1.5 pt-1">
                <div className="h-4 w-14 rounded-md bg-foreground/15 dark:bg-white/15" />
                <div className="h-4 w-12 rounded-md border border-foreground/15 dark:border-white/15" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <div className="h-5 rounded border border-foreground/[0.07] dark:border-white/[0.07] bg-foreground/[0.025] dark:bg-white/[0.025]" />
              <div className="h-5 rounded border border-foreground/[0.07] dark:border-white/[0.07] bg-foreground/[0.025] dark:bg-white/[0.025]" />
              <div className="h-5 rounded border border-foreground/[0.07] dark:border-white/[0.07] bg-foreground/[0.025] dark:bg-white/[0.025]" />
            </div>
          </div>
        )}

        {variant === "terminal" && (
          <div className="w-full h-full rounded-xl border border-foreground/[0.09] dark:border-white/[0.09] bg-background/85 dark:bg-black/40 p-3 flex flex-col justify-between font-mono transition-transform duration-500 group-hover:-translate-y-0.5">
            <div className="flex items-center justify-between text-[9px] text-muted-foreground border-b border-foreground/[0.06] dark:border-white/[0.06] pb-1.5">
              <span className="inline-flex items-center gap-1.5 text-foreground/75">
                <Terminal className="w-3 h-3" />
                ~/habib-systems
              </span>
              <span className="text-emerald-600 dark:text-emerald-400">READY</span>
            </div>
            <div className="space-y-1.5 text-[10px] py-1">
              <div className="flex items-center gap-1.5 text-foreground/80">
                <span className="text-emerald-500">$</span>
                <span className="truncate">vite build --mode production</span>
              </div>
              <div className="flex items-center justify-between text-[9px] text-muted-foreground">
                <span>stack: {primaryTech}</span>
                <span className="tabular-nums text-foreground/70">60fps</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-1 flex-1 rounded-full bg-emerald-500/50" />
              <span className="h-1 w-8 rounded-full bg-foreground/15 dark:bg-white/15" />
            </div>
          </div>
        )}

        {variant === "dataviz" && (
          <div className="w-full h-full rounded-xl border border-foreground/[0.09] dark:border-white/[0.09] bg-background/80 dark:bg-white/[0.02] p-3 flex flex-col justify-between transition-transform duration-500 group-hover:-translate-y-0.5">
            <div className="flex items-center justify-between text-[9px] font-mono text-muted-foreground">
              <span>{primaryTech}</span>
              <span className="tabular-nums text-emerald-600 dark:text-emerald-400">SVG · 60Hz</span>
            </div>
            <svg viewBox="0 0 220 64" className="w-full h-14 overflow-visible" aria-hidden="true">
              <line x1="0" y1="54" x2="220" y2="54" className="stroke-foreground/10 dark:stroke-white/10" strokeWidth="1" />
              <line x1="0" y1="30" x2="220" y2="30" className="stroke-foreground/[0.06] dark:stroke-white/[0.06]" strokeWidth="1" strokeDasharray="2 3" />
              {[18, 42, 66, 90, 114, 138, 162, 186].map((x, idx) => {
                const heights = [18, 28, 22, 36, 30, 44, 38, 48];
                const h = heights[idx];
                return (
                  <rect
                    key={x}
                    x={x}
                    y={54 - h}
                    width="10"
                    height={h}
                    rx="2"
                    className={
                      idx === 7
                        ? "fill-emerald-500/60"
                        : "fill-foreground/12 dark:fill-white/12"
                    }
                  />
                );
              })}
              <path
                d="M 10 46 Q 48 34, 78 38 T 145 22 T 208 10"
                fill="none"
                className="stroke-foreground/65 dark:stroke-white/70"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}

        {variant === "canvas" && (
          <div className="w-full h-full rounded-xl border border-foreground/[0.09] dark:border-white/[0.09] bg-background/80 dark:bg-white/[0.02] p-3 flex flex-col justify-between transition-transform duration-500 group-hover:-translate-y-0.5">
            <div className="flex items-center justify-between text-[9px] font-mono text-muted-foreground">
              <span>Canvas 2D Field</span>
              <span className="text-emerald-600 dark:text-emerald-400">Procedural</span>
            </div>
            <svg viewBox="0 0 220 64" className="w-full h-14 overflow-visible" aria-hidden="true">
              <path
                d="M 4 36 C 36 8, 68 60, 108 32 C 148 4, 180 56, 216 26"
                fill="none"
                className="stroke-emerald-500/60"
                strokeWidth="1.5"
              />
              <path
                d="M 4 46 C 42 22, 74 58, 114 38 C 154 18, 186 52, 216 34"
                fill="none"
                className="stroke-foreground/25 dark:stroke-white/25"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              {[24, 56, 88, 120, 152, 184].map((x, idx) => (
                <circle
                  key={x}
                  cx={x}
                  cy={idx % 2 === 0 ? 28 : 38}
                  r="2.5"
                  className="fill-foreground/60 dark:fill-white/60"
                />
              ))}
            </svg>
          </div>
        )}

        {variant === "uikit" && (
          <div className="w-full h-full rounded-xl border border-foreground/[0.09] dark:border-white/[0.09] bg-background/80 dark:bg-white/[0.02] p-3 flex flex-col justify-between transition-transform duration-500 group-hover:-translate-y-0.5">
            <div className="flex items-center justify-between text-[9px] font-mono text-muted-foreground">
              <span>{primaryTech}</span>
              <span className="text-foreground/65">UI Study</span>
            </div>
            <div className="grid grid-cols-12 gap-2 flex-1 pt-2">
              <div className="col-span-5 rounded-lg border border-foreground/[0.09] dark:border-white/[0.09] bg-foreground/[0.03] dark:bg-white/[0.03] p-2 flex flex-col justify-between">
                <div className="h-2 w-2/3 rounded bg-foreground/20 dark:bg-white/20" />
                <div className="h-1.5 w-full rounded bg-foreground/10 dark:bg-white/10" />
              </div>
              <div className="col-span-7 flex flex-col gap-2">
                <div className="flex-1 rounded-lg border border-foreground/[0.08] dark:border-white/[0.08] bg-foreground/[0.02] dark:bg-white/[0.02] px-2 flex items-center justify-between">
                  <div className="h-1.5 w-12 rounded bg-foreground/15 dark:bg-white/15" />
                  <div className="h-2.5 w-6 rounded-full bg-emerald-500/35" />
                </div>
                <div className="grid grid-cols-2 gap-2 flex-1">
                  <div className="rounded-lg border border-foreground/[0.07] dark:border-white/[0.07] bg-foreground/[0.02] dark:bg-white/[0.02]" />
                  <div className="rounded-lg border border-foreground/[0.07] dark:border-white/[0.07] bg-foreground/[0.02] dark:bg-white/[0.02]" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export const ProjectCard: React.FC<ProjectCardProps> = React.memo(({ project }) => {
  const [githubData, setGithubData] = useState<GitHubMetadata | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (project.type !== "github") return;

    let cancelled = false;
    const GITHUB_CACHE_TTL_MS = 30 * 60 * 1000;

    const fetchRepoData = async () => {
      try {
        const parts = project.codeUrl.replace("https://github.com/", "").split("/");
        if (parts.length < 2) return;

        const [owner, repo] = parts;
        const cacheKey = `gh_repo_${owner}_${repo}`;

        try {
          const cachedRaw = sessionStorage.getItem(cacheKey);
          if (cachedRaw) {
            const cached = JSON.parse(cachedRaw) as {
              data: GitHubMetadata | null;
              timestamp: number;
            };
            if (Date.now() - cached.timestamp < GITHUB_CACHE_TTL_MS) {
              if (!cancelled && cached.data) {
                setGithubData(cached.data);
              }
              return;
            }
          }
        } catch {
          // Ignore storage access/parse errors
        }

        const response = await fetch(`https://api.github.com/repos/${owner}/${repo}`);
        if (!response.ok) {
          try {
            sessionStorage.setItem(
              cacheKey,
              JSON.stringify({ data: null, timestamp: Date.now() })
            );
          } catch {
            // Ignore storage write errors
          }
          return;
        }

        const data = await response.json();
        const metadata: GitHubMetadata = {
          stars: data.stargazers_count,
          description: data.description,
          language: data.language,
        };

        try {
          sessionStorage.setItem(
            cacheKey,
            JSON.stringify({ data: metadata, timestamp: Date.now() })
          );
        } catch {
          // Ignore storage write errors
        }

        if (!cancelled) {
          setGithubData(metadata);
        }
      } catch {
        // Silent fallback to local portfolio metadata
      }
    };

    fetchRepoData();
    return () => {
      cancelled = true;
    };
  }, [project.codeUrl, project.type]);

  const hasValidImage = Boolean(project.image && project.image.trim().length > 0 && !imgFailed);
  const liveHref = project.liveUrl
    ? project.liveUrl.startsWith("http")
      ? project.liveUrl
      : `https://${project.liveUrl}`
    : project.codeUrl;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <div className="group relative h-full flex flex-col rounded-2xl overflow-hidden bg-foreground/[0.02] dark:bg-white/[0.02] hover:bg-foreground/[0.03] dark:hover:bg-white/[0.035] border border-foreground/[0.08] dark:border-white/[0.08] transition-colors duration-300">
        {/* Top-Edge Hairline Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-foreground/15 dark:via-white/20 to-transparent"
        />

        {/* Real App Screenshot OR Minimal Monochrome Wireframe Preview */}
        {hasValidImage ? (
          <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-foreground/[0.07] dark:border-white/[0.07]">
            <img
              src={project.image}
              alt={project.title}
              onError={() => setImgFailed(true)}
              className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
              referrerPolicy="no-referrer"
              loading="lazy"
            />
          </div>
        ) : (
          <ProjectPreviewHeader project={project} stars={githubData?.stars} />
        )}

        {/* Card Content */}
        <div className="p-5 sm:p-6 flex flex-col flex-grow">
          {/* Quiet Unboxed Tech Stack Metadata */}
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-mono text-muted-foreground mb-2.5">
            {project.techStack.map((tag, idx) => (
              <React.Fragment key={tag}>
                {idx > 0 && (
                  <span aria-hidden="true" className="opacity-40">
                    ·
                  </span>
                )}
                <span>{tag}</span>
              </React.Fragment>
            ))}
          </div>

          <h3 className="text-lg sm:text-xl font-display font-semibold tracking-tight text-foreground mb-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
            {project.title}
          </h3>

          <p className="text-muted-foreground text-sm leading-[1.6] line-clamp-2 mb-6">
            {githubData?.description || project.description}
          </p>

          {/* Standardized Secondary / Primary Button Hierarchy Across Every Card */}
          <div className="mt-auto flex items-center gap-2.5 pt-4 border-t border-foreground/[0.06] dark:border-white/[0.06]">
            <a
              href={project.codeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 h-10 px-3.5 rounded-xl bg-foreground/[0.03] dark:bg-white/[0.03] hover:bg-foreground/[0.07] dark:hover:bg-white/[0.07] border border-foreground/[0.1] dark:border-white/[0.1] text-foreground text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {project.type === "github" ? (
                <Github className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Code className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>Source</span>
            </a>

            <a
              href={liveHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 h-10 px-3.5 rounded-xl bg-foreground text-background hover:bg-foreground/90 text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>{project.type === "github" ? "Live demo" : "Live pen"}</span>
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  );
});
