import { useState } from "react";
import { Section } from "@/components/Section";
import { ProjectCard } from "@/components/ProjectCard";
import { usePortfolioContent } from "@/hooks/usePortfolioContent";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const INITIAL_PROJECT_COUNT = 6;

export function Projects() {
  const [showAll, setShowAll] = useState(false);
  const { projects } = usePortfolioContent({
    includeDrafts: false,
    loadArticles: false,
  });

  const totalCount = projects.length;
  const visibleProjects = showAll
    ? projects
    : projects.slice(0, INITIAL_PROJECT_COUNT);

  return (
    <Section
      id="projects"
      title="Featured projects"
      subtitle="A curated selection of web applications, UI studies, and creative experiments from GitHub and CodePen."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
        {visibleProjects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>

      {totalCount > INITIAL_PROJECT_COUNT && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            aria-expanded={showAll}
            className="cursor-pointer inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-foreground/[0.03] dark:bg-white/[0.03] hover:bg-foreground/[0.07] dark:hover:bg-white/[0.07] border border-foreground/[0.1] dark:border-white/[0.1] hover:border-foreground/20 dark:hover:border-white/20 text-xs sm:text-sm font-medium text-foreground transition-all duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <span>
              {showAll
                ? "Show fewer projects"
                : `Show all projects (${totalCount})`}
            </span>
            <ChevronDown
              className={cn(
                "w-4 h-4 text-muted-foreground transition-transform duration-200",
                showAll && "rotate-180"
              )}
              aria-hidden="true"
            />
          </button>
        </div>
      )}
    </Section>
  );
}
