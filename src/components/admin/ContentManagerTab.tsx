import React, { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  ExternalLink,
  FileCode2,
  FileText,
  FolderKanban,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BLUEPRINT_LIMITS, type ContentStatus } from "@/firebase";
import {
  type CmsArticleRecord,
  type CmsProjectRecord,
  slugifyContentId,
  usePortfolioContent,
} from "@/hooks/usePortfolioContent";

type ManagerSubTab = "projects" | "articles";

interface ProjectFormState {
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

interface ArticleFormState {
  editingId?: string;
  editingSource?: "firestore" | "static";
  title: string;
  slug: string;
  slugTouched: boolean;
  category: string;
  summary: string;
  content: string;
  tagsText: string;
  readTime: string;
  status: ContentStatus;
}

const ARTICLE_CATEGORIES = ["Frontend", "Networking", "Systems", "AI", "Tutorials"];

function createEmptyProjectForm(nextOrder: number): ProjectFormState {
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

function createEmptyArticleForm(): ArticleFormState {
  return {
    title: "",
    slug: "",
    slugTouched: false,
    category: "Tutorials",
    summary: "",
    content: "",
    tagsText: "",
    readTime: "6 min read",
    status: "published",
  };
}

function parseCommaList(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function ContentManagerTab() {
  const {
    projects,
    cmsArticles,
    loadingProjects,
    loadingArticles,
    saving,
    deletingId,
    contentError,
    clearContentError,
    saveProject,
    deleteProject,
    saveArticle,
    deleteArticle,
  } = usePortfolioContent({ includeDrafts: true });

  const [subTab, setSubTab] = useState<ManagerSubTab>("projects");
  const [projectForm, setProjectForm] = useState<ProjectFormState | null>(null);
  const [articleForm, setArticleForm] = useState<ArticleFormState | null>(null);
  const [pendingDeleteProjectId, setPendingDeleteProjectId] = useState<string | null>(null);
  const [pendingDeleteArticleId, setPendingDeleteArticleId] = useState<string | null>(null);
  const [formValidationError, setFormValidationError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const editorTopRef = useRef<HTMLDivElement | null>(null);

  const nextProjectOrder = useMemo(() => {
    if (projects.length === 0) return 0;
    return Math.max(...projects.map((p) => p.order)) + 1;
  }, [projects]);

  const scrollToEditor = () => {
    window.requestAnimationFrame(() => {
      editorTopRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  };

  // --- Project Handlers ---
  const openNewProject = () => {
    clearContentError();
    setFormValidationError(null);
    setSuccessNotice(null);
    setProjectForm(createEmptyProjectForm(nextProjectOrder));
    scrollToEditor();
  };

  const openEditProject = (project: CmsProjectRecord) => {
    clearContentError();
    setFormValidationError(null);
    setSuccessNotice(null);
    setProjectForm({
      editingId: project.id,
      editingSource: project.source,
      title: project.title,
      slug: project.slug,
      slugTouched: true,
      description: project.description,
      techStackText: project.techStack.join(", "),
      liveUrl: project.liveUrl || "",
      githubUrl: project.githubUrl || project.codeUrl || "",
      featured: project.featured,
      status: project.status,
      order: String(project.order),
    });
    scrollToEditor();
  };

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm) return;

    setFormValidationError(null);
    setSuccessNotice(null);
    clearContentError();

    const parsedOrder = Number.parseInt(projectForm.order, 10);
    const order = Number.isNaN(parsedOrder) ? 0 : parsedOrder;
    const normalizedSlug = slugifyContentId(projectForm.slug || projectForm.title);

    if (projectForm.title.trim().length < BLUEPRINT_LIMITS.project.titleMin) {
      setFormValidationError(
        `Project title must be at least ${BLUEPRINT_LIMITS.project.titleMin} characters.`
      );
      return;
    }
    if (!normalizedSlug || !BLUEPRINT_LIMITS.id.pattern.test(normalizedSlug)) {
      setFormValidationError(
        "Slug must contain only letters, numbers, hyphens, or underscores."
      );
      return;
    }
    if (projectForm.description.trim().length < BLUEPRINT_LIMITS.project.descriptionMin) {
      setFormValidationError(
        `Description must be at least ${BLUEPRINT_LIMITS.project.descriptionMin} characters.`
      );
      return;
    }

    const result = await saveProject({
      id: projectForm.editingId,
      title: projectForm.title,
      slug: normalizedSlug,
      description: projectForm.description,
      techStack: parseCommaList(projectForm.techStackText),
      liveUrl: projectForm.liveUrl,
      githubUrl: projectForm.githubUrl,
      featured: projectForm.featured,
      status: projectForm.status,
      order,
    });

    if (!result.ok) {
      if (result.error) setFormValidationError(result.error);
      return;
    }

    const savedTitle = projectForm.title.trim();
    setProjectForm(null);
    setSuccessNotice(`Saved project "${savedTitle}" to Firestore.`);
  };

  const handleDeleteProject = async (project: CmsProjectRecord) => {
    setFormValidationError(null);
    setSuccessNotice(null);
    clearContentError();

    const result = await deleteProject(project.id);
    if (result.ok) {
      setPendingDeleteProjectId(null);
      if (projectForm?.editingId === project.id) {
        setProjectForm(null);
      }
      setSuccessNotice(`Deleted Firestore project "${project.title}".`);
    }
  };

  // --- Article Handlers ---
  const openNewArticle = () => {
    clearContentError();
    setFormValidationError(null);
    setSuccessNotice(null);
    setArticleForm(createEmptyArticleForm());
    scrollToEditor();
  };

  const openEditArticle = (article: CmsArticleRecord) => {
    clearContentError();
    setFormValidationError(null);
    setSuccessNotice(null);
    setArticleForm({
      editingId: article.id,
      editingSource: article.source,
      title: article.title,
      slug: article.slug,
      slugTouched: true,
      category: article.category,
      summary: article.summary,
      content: article.content,
      tagsText: article.tags.join(", "),
      readTime: article.readTime,
      status: article.status,
    });
    scrollToEditor();
  };

  const handleArticleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!articleForm) return;

    setFormValidationError(null);
    setSuccessNotice(null);
    clearContentError();

    const normalizedSlug = slugifyContentId(articleForm.slug || articleForm.title);

    if (articleForm.title.trim().length < BLUEPRINT_LIMITS.article.titleMin) {
      setFormValidationError(
        `Article title must be at least ${BLUEPRINT_LIMITS.article.titleMin} characters.`
      );
      return;
    }
    if (!normalizedSlug || !BLUEPRINT_LIMITS.id.pattern.test(normalizedSlug)) {
      setFormValidationError(
        "Slug must contain only letters, numbers, hyphens, or underscores."
      );
      return;
    }
    if (articleForm.category.trim().length < BLUEPRINT_LIMITS.article.categoryMin) {
      setFormValidationError(
        `Category must be at least ${BLUEPRINT_LIMITS.article.categoryMin} characters.`
      );
      return;
    }
    if (articleForm.summary.trim().length < BLUEPRINT_LIMITS.article.summaryMin) {
      setFormValidationError(
        `Summary must be at least ${BLUEPRINT_LIMITS.article.summaryMin} characters.`
      );
      return;
    }
    if (articleForm.content.trim().length < BLUEPRINT_LIMITS.article.contentMin) {
      setFormValidationError(
        `Content must be at least ${BLUEPRINT_LIMITS.article.contentMin} characters.`
      );
      return;
    }

    const result = await saveArticle({
      id: articleForm.editingId,
      title: articleForm.title,
      slug: normalizedSlug,
      category: articleForm.category,
      summary: articleForm.summary,
      content: articleForm.content,
      tags: parseCommaList(articleForm.tagsText),
      readTime: articleForm.readTime,
      status: articleForm.status,
    });

    if (!result.ok) {
      if (result.error) setFormValidationError(result.error);
      return;
    }

    const savedTitle = articleForm.title.trim();
    setArticleForm(null);
    setSuccessNotice(`Saved article "${savedTitle}" to Firestore.`);
  };

  const handleDeleteArticle = async (article: CmsArticleRecord) => {
    setFormValidationError(null);
    setSuccessNotice(null);
    clearContentError();

    const result = await deleteArticle(article.id);
    if (result.ok) {
      setPendingDeleteArticleId(null);
      if (articleForm?.editingId === article.id) {
        setArticleForm(null);
      }
      setSuccessNotice(`Deleted Firestore article "${article.title}".`);
    }
  };

  return (
    <section className="space-y-6" ref={editorTopRef}>
      {/* Sub-Tabs & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center p-1 rounded-2xl bg-secondary/20 border border-border/50 self-start">
          <button
            type="button"
            onClick={() => {
              setSubTab("projects");
              setFormValidationError(null);
              setSuccessNotice(null);
            }}
            className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider transition-colors ${
              subTab === "projects"
                ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <FolderKanban className="h-3.5 w-3.5" />
            Projects
            <span className="opacity-75">({projects.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab("articles");
              setFormValidationError(null);
              setSuccessNotice(null);
            }}
            className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider transition-colors ${
              subTab === "articles"
                ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Articles
            <span className="opacity-75">({cmsArticles.length})</span>
          </button>
        </div>

        {subTab === "projects" ? (
          <Button
            type="button"
            size="sm"
            onClick={openNewProject}
            className="cursor-pointer rounded-xl px-4 h-10 text-xs font-mono uppercase tracking-wider gap-2 self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            onClick={openNewArticle}
            className="cursor-pointer rounded-xl px-4 h-10 text-xs font-mono uppercase tracking-wider gap-2 self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            New Article
          </Button>
        )}
      </div>

      {/* Localized Error Banner */}
      {(contentError || formValidationError) && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 text-xs text-destructive bg-destructive/10 border border-destructive/25 rounded-2xl px-4 py-3.5"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {formValidationError || contentError?.message}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {contentError?.retryAction && (
              <button
                type="button"
                onClick={contentError.retryAction}
                className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono border border-destructive/30 hover:bg-destructive/15 transition-colors"
              >
                <RotateCcw className="h-3 w-3" />
                Retry
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setFormValidationError(null);
                clearContentError();
              }}
              className="cursor-pointer p-1 rounded-md hover:bg-destructive/15 transition-colors"
              aria-label="Dismiss error"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Localized Success Notice */}
      {successNotice && (
        <div className="flex items-center justify-between gap-3 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 rounded-2xl px-4 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{successNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessNotice(null)}
            className="cursor-pointer p-1 rounded-md hover:bg-emerald-500/15 transition-colors shrink-0"
            aria-label="Dismiss notice"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* ================================================================= */}
      {/* PROJECTS SUB-TAB                                                  */}
      {/* ================================================================= */}
      {subTab === "projects" && (
        <div className="space-y-6">
          {/* Project Editor Form */}
          {projectForm && (
            <form
              onSubmit={handleProjectSubmit}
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
                  onClick={() => {
                    setProjectForm(null);
                    setFormValidationError(null);
                  }}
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
                    onClick={() => {
                      setProjectForm(null);
                      setFormValidationError(null);
                    }}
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
                        onClick={() => openEditProject(project)}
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
                              onClick={() => void handleDeleteProject(project)}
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
      )}

      {/* ================================================================= */}
      {/* ARTICLES SUB-TAB                                                  */}
      {/* ================================================================= */}
      {subTab === "articles" && (
        <div className="space-y-6">
          {/* Article Editor Form */}
          {articleForm && (
            <form
              onSubmit={handleArticleSubmit}
              noValidate
              className="rounded-3xl bg-secondary/20 border border-border/60 p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-start justify-between gap-4 border-b border-border/40 pb-4">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-primary">
                    {articleForm.editingId ? "Edit Article" : "Create Article"}
                  </p>
                  <h2 className="text-xl font-display font-bold tracking-tight mt-1">
                    {articleForm.editingId
                      ? articleForm.title || "Untitled Article"
                      : "New Article / Tutorial"}
                  </h2>
                  {articleForm.editingSource === "static" && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Saving creates a live Firestore override for this built-in tutorial.
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setArticleForm(null);
                    setFormValidationError(null);
                  }}
                  className="cursor-pointer p-2 rounded-xl border border-border/50 text-muted-foreground hover:text-foreground hover:border-border transition-colors"
                  aria-label="Close article editor"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label
                    htmlFor="cms-article-title"
                    className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
                  >
                    Title
                  </label>
                  <input
                    id="cms-article-title"
                    type="text"
                    required
                    minLength={BLUEPRINT_LIMITS.article.titleMin}
                    maxLength={BLUEPRINT_LIMITS.article.titleMax}
                    value={articleForm.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setArticleForm((prev) =>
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
                    placeholder="e.g. VLAN Trunking & 802.1Q Deep Dive"
                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="cms-article-slug"
                      className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
                    >
                      Slug
                    </label>
                    <span className="text-[10px] font-mono text-muted-foreground truncate max-w-[60%]">
                      /articles/{slugifyContentId(articleForm.slug || articleForm.title) || "slug"}
                    </span>
                  </div>
                  <input
                    id="cms-article-slug"
                    type="text"
                    required
                    maxLength={BLUEPRINT_LIMITS.id.maxLength}
                    value={articleForm.slug}
                    onChange={(e) =>
                      setArticleForm((prev) =>
                        prev
                          ? {
                              ...prev,
                              slug: e.target.value,
                              slugTouched: true,
                            }
                          : null
                      )
                    }
                    placeholder="vlan-trunking-8021q-deep-dive"
                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="space-y-2">
                  <label
                    htmlFor="cms-article-category"
                    className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
                  >
                    Category
                  </label>
                  <input
                    id="cms-article-category"
                    type="text"
                    list="cms-article-category-list"
                    required
                    minLength={BLUEPRINT_LIMITS.article.categoryMin}
                    maxLength={BLUEPRINT_LIMITS.article.categoryMax}
                    value={articleForm.category}
                    onChange={(e) =>
                      setArticleForm((prev) =>
                        prev ? { ...prev, category: e.target.value } : null
                      )
                    }
                    placeholder="Networking"
                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                  <datalist id="cms-article-category-list">
                    {ARTICLE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="cms-article-readtime"
                    className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
                  >
                    Read Time
                  </label>
                  <input
                    id="cms-article-readtime"
                    type="text"
                    required
                    minLength={BLUEPRINT_LIMITS.article.readTimeMin}
                    maxLength={BLUEPRINT_LIMITS.article.readTimeMax}
                    value={articleForm.readTime}
                    onChange={(e) =>
                      setArticleForm((prev) =>
                        prev ? { ...prev, readTime: e.target.value } : null
                      )
                    }
                    placeholder="8 min read"
                    className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="cms-article-status"
                    className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
                  >
                    Status
                  </label>
                  <select
                    id="cms-article-status"
                    value={articleForm.status}
                    onChange={(e) =>
                      setArticleForm((prev) =>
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
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="cms-article-tags"
                  className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
                >
                  Tags (comma-separated)
                </label>
                <input
                  id="cms-article-tags"
                  type="text"
                  value={articleForm.tagsText}
                  onChange={(e) =>
                    setArticleForm((prev) =>
                      prev ? { ...prev, tagsText: e.target.value } : null
                    )
                  }
                  placeholder="CCNA, Networking, Switching, VLAN"
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="cms-article-summary"
                    className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
                  >
                    Summary
                  </label>
                  <span className="text-[10px] font-mono text-muted-foreground">
                    {articleForm.summary.trim().length} /{" "}
                    {BLUEPRINT_LIMITS.article.summaryMax}
                  </span>
                </div>
                <textarea
                  id="cms-article-summary"
                  rows={2}
                  required
                  minLength={BLUEPRINT_LIMITS.article.summaryMin}
                  maxLength={BLUEPRINT_LIMITS.article.summaryMax}
                  value={articleForm.summary}
                  onChange={(e) =>
                    setArticleForm((prev) =>
                      prev ? { ...prev, summary: e.target.value } : null
                    )
                  }
                  placeholder="Short excerpt displayed on the Articles card and hero header..."
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
                />
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="cms-article-content"
                    className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground"
                  >
                    Content (Markdown / Text)
                  </label>
                  <span className="text-[10px] font-mono text-muted-foreground">
                    Supports ## Headings, - Bullets, ```code```, &gt; Quotes ·{" "}
                    {articleForm.content.trim().length} /{" "}
                    {BLUEPRINT_LIMITS.article.contentMax}
                  </span>
                </div>
                <textarea
                  id="cms-article-content"
                  rows={12}
                  required
                  minLength={BLUEPRINT_LIMITS.article.contentMin}
                  maxLength={BLUEPRINT_LIMITS.article.contentMax}
                  value={articleForm.content}
                  onChange={(e) =>
                    setArticleForm((prev) =>
                      prev ? { ...prev, content: e.target.value } : null
                    )
                  }
                  placeholder={`## Introduction\nWrite your tutorial sections using clean Markdown...\n\n- Key concept one\n- Key concept two\n\n\`\`\`bash\nshow ip interface brief\n\`\`\``}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/40 resize-y"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border/40">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setArticleForm(null);
                    setFormValidationError(null);
                  }}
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
                  {saving ? "Saving..." : "Save Article"}
                </Button>
              </div>
            </form>
          )}

          {/* Articles List */}
          {loadingArticles ? (
            <div className="rounded-2xl border border-border/50 bg-secondary/10 py-14 flex flex-col items-center justify-center gap-3 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <p className="text-xs font-mono uppercase tracking-widest">
                Loading articles...
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {cmsArticles.map((article) => {
                const isConfirming = pendingDeleteArticleId === article.id;
                const isDeleting = deletingId === article.id;

                return (
                  <article
                    key={`${article.source}-${article.id}`}
                    className="rounded-2xl bg-secondary/20 border border-border/50 hover:border-border transition-colors p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-display font-semibold text-foreground truncate">
                          {article.title}
                        </h3>

                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-wider border ${
                            article.status === "published"
                              ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                              : "text-amber-400 border-amber-500/30 bg-amber-500/10"
                          }`}
                        >
                          {article.status === "published" ? "Live" : "Draft"}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-wider border ${
                            article.source === "firestore"
                              ? "text-sky-400 border-sky-500/30 bg-sky-500/10"
                              : "text-muted-foreground border-border bg-secondary/50"
                          }`}
                        >
                          {article.source === "firestore" ? (
                            <Database className="h-2.5 w-2.5" />
                          ) : (
                            <FileCode2 className="h-2.5 w-2.5" />
                          )}
                          {article.source === "firestore" ? "Firestore" : "Static"}
                        </span>

                        <span className="text-[10px] font-mono uppercase tracking-wider text-primary/80">
                          {article.category}
                        </span>
                      </div>

                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {article.summary}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-muted-foreground">
                        <span>/articles/{article.slug}</span>
                        <span className="opacity-40">·</span>
                        <span>{article.readTime}</span>
                        {article.tags.length > 0 && (
                          <>
                            <span className="opacity-40">·</span>
                            <span className="truncate">
                              {article.tags.map((t) => `#${t}`).join(" ")}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {article.status === "published" && (
                        <Link
                          to={`/articles/${encodeURIComponent(article.slug)}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border border-border/60 bg-background/60 text-muted-foreground hover:text-foreground hover:border-border transition-colors"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          View
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => openEditArticle(article)}
                        className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border border-border/60 bg-background/60 text-foreground hover:border-primary/50 hover:text-primary transition-colors"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>

                      {article.source === "firestore" ? (
                        isConfirming ? (
                          <div className="inline-flex items-center gap-2 bg-destructive/10 border border-destructive/30 rounded-lg px-2.5 py-1">
                            <span className="text-[11px] font-mono text-destructive">
                              Delete?
                            </span>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => void handleDeleteArticle(article)}
                              className="cursor-pointer px-2 py-0.5 rounded bg-destructive text-destructive-foreground text-[11px] font-mono font-semibold hover:opacity-90 disabled:opacity-50"
                            >
                              {isDeleting ? "..." : "Confirm"}
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => setPendingDeleteArticleId(null)}
                              className="cursor-pointer px-2 py-0.5 rounded text-[11px] font-mono text-muted-foreground hover:text-foreground"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => setPendingDeleteArticleId(article.id)}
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
      )}
    </section>
  );
}
