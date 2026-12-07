import React from "react";
import {
  Database,
  FileCode2,
  Loader2,
  Pencil,
  Save,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BLUEPRINT_LIMITS, type ContentStatus } from "@/firebase";
import { type CmsProjectRecord, slugifyContentId } from "@/hooks/usePortfolioContent";

export interface ProjectFormState {
  editingId?: string;
  editingSource?: "firestore" | "static";
  title: string;
  slug: string;
  slugTouched: boolean;
  description: string;
  techStackText: string;
  liveUrl: string;
  githubUrl: string;
  featured: boolean;
  status: ContentStatus;
  order: string;
}

export function createEmptyProjectForm(nextOrder: number): ProjectFormState {
  return {
    title: "",
    slug: "",
    slugTouched: false,
    description: "",
    techStackText: "",
    liveUrl: "",
    githubUrl: "",
    featured: false,
    status: "published",
    order: String(nextOrder),
  };
}

interface ProjectsTabPanelProps {
  projects: CmsProjectRecord[];
  loadingProjects: boolean;
  saving: boolean;
  deletingId: string | null;
  projectForm: ProjectFormState | null;
  setProjectForm: React.Dispatch<React.SetStateAction<ProjectFormState | null>>;
  pendingDeleteProjectId: string | null;
  setPendingDeleteProjectId: React.Dispatch<React.SetStateAction<string | null>>;
  onSubmit: (e: React.FormEvent) => void;
  onEdit: (project: CmsProjectRecord) => void;
  onDelete: (project: CmsProjectRecord) => void;
  onCloseForm: () => void;
}

export function ProjectsTabPanel({
  projects,
  loadingProjects,
  saving,
  deletingId,
  projectForm,
  setProjectForm,
  pendingDeleteProjectId,
  setPendingDeleteProjectId,
  onSubmit,
  onEdit,
  onDelete,
  onCloseForm,
}: ProjectsTabPanelProps) {
  return (
    <div className="space-y-6">
      {/* Project Editor Form */}
      {projectForm && (
        <form
          onSubmit={onSubmit}
          noValidate
          className="rounded-3xl bg-secondary/20 border border-border/60 p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-start justify-between gap-4 border-b border-border/40 pb-4">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-primary">
                {projectForm.editingId ? "Edit Project" : "Create Project"}
              </p>
              <h2 className="text-xl font-display font-bold tracking-tight mt-1">
                {projectForm.editingId
                  ? projectForm.title || "Untitled Project"
                  : "New Portfolio Project"}
              </h2>
              {projectForm.editingSource === "static" && (
                <p className="text-xs text-muted-foreground mt-1">
                  Saving creates a live Firestore override for this built-in project.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onCloseForm}
              className="cursor-pointer p-2 rounded-xl border border-border/50 text-muted-foreground hover:text-foreground hover:border-border transition-colors"
              aria-label="Close project editor"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label
                htmlFor="cms-project-title"
                className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
              >
                Title
              </label>
              <input
                id="cms-project-title"
                type="text"
                required
                minLength={BLUEPRINT_LIMITS.project.titleMin}
                maxLength={BLUEPRINT_LIMITS.project.titleMax}
                value={projectForm.title}
                onChange={(e) => {
                  const nextTitle = e.target.value;
                  setProjectForm((prev) =>
                    prev
                      ? {
                          ...prev,
                          title: nextTitle,
                          slug: prev.slugTouched
                            ? prev.slug
                            : slugifyContentId(nextTitle),
                        }
                      : null
                  );
                }}
                placeholder="e.g. Network Telemetry Visualizer"
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="cms-project-slug"
                className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
              >
                Slug
              </label>
              <input
                id="cms-project-slug"
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.id.maxLength}
                value={projectForm.slug}
                onChange={(e) =>
                  setProjectForm((prev) =>
                    prev
                      ? {
                          ...prev,
                          slug: e.target.value,
                          slugTouched: true,
                        }
                      : null
                  )
                }
                placeholder="network-telemetry-visualizer"
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="cms-project-description"
                className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
              >
                Description
              </label>
              <span className="text-[10px] font-mono text-muted-foreground">
                {projectForm.description.trim().length} /{" "}
                {BLUEPRINT_LIMITS.project.descriptionMax}
              </span>
            </div>
            <textarea
              id="cms-project-description"
              rows={3}
              required
              minLength={BLUEPRINT_LIMITS.project.descriptionMin}
              maxLength={BLUEPRINT_LIMITS.project.descriptionMax}
              value={projectForm.description}
              onChange={(e) =>
                setProjectForm((prev) =>
                  prev ? { ...prev, description: e.target.value } : null
                )
              }
              placeholder="Concise summary of what this project builds and solves..."
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label
                htmlFor="cms-project-tech"
                className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
              >
                Tech Stack (comma-separated)
              </label>
              <input
                id="cms-project-tech"
                type="text"
                value={projectForm.techStackText}
                onChange={(e) =>
                  setProjectForm((prev) =>
                    prev ? { ...prev, techStackText: e.target.value } : null
                  )
                }
                placeholder="React, TypeScript, Tailwind CSS, Firebase"
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="cms-project-status"
                  className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
                >
                  Status
                </label>
                <select
                  id="cms-project-status"
                  value={projectForm.status}
                  onChange={(e) =>
                    setProjectForm((prev) =>
                      prev
                        ? { ...prev, status: e.target.value as ContentStatus }
                        : null
                    )
                  }
                  className="w-full bg-background border border-border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="cms-project-order"
                  className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
                >
                  Order
                </label>
                <input
                  id="cms-project-order"
                  type="number"
                  min={BLUEPRINT_LIMITS.project.orderMin}
                  max={BLUEPRINT_LIMITS.project.orderMax}
                  value={projectForm.order}
                  onChange={(e) =>
                    setProjectForm((prev) =>
                      prev ? { ...prev, order: e.target.value } : null
                    )
                  }
                  className="w-full bg-background border border-border rounded-xl px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label
                htmlFor="cms-project-live-url"
                className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
              >
                Live URL (optional)
              </label>
              <input
                id="cms-project-live-url"
                type="url"
                maxLength={BLUEPRINT_LIMITS.project.urlMax}
                value={projectForm.liveUrl}
                onChange={(e) =>
                  setProjectForm((prev) =>
                    prev ? { ...prev, liveUrl: e.target.value } : null
                  )
                }
                placeholder="https://example.vercel.app"
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="cms-project-github-url"
                className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
              >
                GitHub / Source URL (optional)
              </label>
              <input
                id="cms-project-github-url"
                type="url"
                maxLength={BLUEPRINT_LIMITS.project.urlMax}
                value={projectForm.githubUrl}
                onChange={(e) =>
                  setProjectForm((prev) =>
                    prev ? { ...prev, githubUrl: e.target.value } : null
                  )
                }
                placeholder="https://github.com/sufyanhabib/repo"
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border/40">
            <label className="inline-flex items-center gap-2.5 text-xs font-mono text-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={projectForm.featured}
                onChange={(e) =>
                  setProjectForm((prev) =>
                    prev ? { ...prev, featured: e.target.checked } : null
                  )
                }
                className="h-4 w-4 rounded border-border accent-primary"
              />
              <span>Mark as Featured Project</span>
            </label>

            <div className="flex items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={onCloseForm}
                disabled={saving}
                className="cursor-pointer rounded-xl text-xs font-mono uppercase tracking-wider"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-xl px-5 text-xs font-mono uppercase tracking-wider gap-2"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                {saving ? "Saving..." : "Save Project"}
              </Button>
            </div>
          </div>
        </form>
      )}

      {/* Projects List */}
      {loadingProjects ? (
        <div className="rounded-2xl border border-border/50 bg-secondary/10 py-14 flex flex-col items-center justify-center gap-3 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <p className="text-xs font-mono uppercase tracking-widest">
            Loading projects...
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((project) => {
            const isConfirming = pendingDeleteProjectId === project.id;
            const isDeleting = deletingId === project.id;

            return (
              <article
                key={`${project.source}-${project.id}`}
                className="rounded-2xl bg-secondary/20 border border-border/50 hover:border-border transition-colors p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-display font-semibold text-foreground truncate">
                      {project.title}
                    </h3>

                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-wider border ${
                        project.status === "published"
                          ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                          : "text-amber-400 border-amber-500/30 bg-amber-500/10"
                      }`}
                    >
                      {project.status === "published" ? "Live" : "Draft"}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-wider border ${
                        project.source === "firestore"
                          ? "text-sky-400 border-sky-500/30 bg-sky-500/10"
                          : "text-muted-foreground border-border bg-secondary/50"
                      }`}
                    >
                      {project.source === "firestore" ? (
                        <Database className="h-2.5 w-2.5" />
                      ) : (
                        <FileCode2 className="h-2.5 w-2.5" />
                      )}
                      {project.source === "firestore" ? "Firestore" : "Static"}
                    </span>

                    {project.featured && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-wider text-primary border border-primary/25 bg-primary/10">
                        <Star className="h-2.5 w-2.5 fill-current" />
                        Featured
                      </span>
                    )}

                    <span className="text-[10px] font-mono text-muted-foreground">
                      #{project.order}
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-muted-foreground">
                    <span className="text-foreground/70">/{project.slug}</span>
                    {project.techStack.length > 0 && (
                      <>
                        <span className="opacity-40">·</span>
                        <span className="truncate">
                          {project.techStack.join(" · ")}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEdit(project)}
                    className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border border-border/60 bg-background/60 text-foreground hover:border-primary/50 hover:text-primary transition-colors"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>

                  {project.source === "firestore" ? (
                    isConfirming ? (
                      <div className="inline-flex items-center gap-2 bg-destructive/10 border border-destructive/30 rounded-lg px-2.5 py-1">
                        <span className="text-[11px] font-mono text-destructive">
                          Delete?
                        </span>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => onDelete(project)}
                          className="cursor-pointer px-2 py-0.5 rounded bg-destructive text-destructive-foreground text-[11px] font-mono font-semibold hover:opacity-90 disabled:opacity-50"
                        >
                          {isDeleting ? "..." : "Confirm"}
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => setPendingDeleteProjectId(null)}
                          className="cursor-pointer px-2 py-0.5 rounded text-[11px] font-mono text-muted-foreground hover:text-foreground"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => setPendingDeleteProjectId(project.id)}
                        className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono text-destructive/80 hover:text-destructive hover:bg-destructive/10 border border-transparent hover:border-destructive/25 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )
                  ) : (
                    <span
                      className="text-[11px] font-mono text-muted-foreground/70 px-2"
                      title="Static default from portfolio.ts — click Edit to override in Firestore"
                    >
                      Default
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
