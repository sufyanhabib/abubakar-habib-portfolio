import React, { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  FolderKanban,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BLUEPRINT_LIMITS } from "@/firebase";
import {
  type CmsArticleRecord,
  type CmsProjectRecord,
  slugifyContentId,
  usePortfolioContent,
} from "@/hooks/usePortfolioContent";
import {
  createEmptyProjectForm,
  type ProjectFormState,
  ProjectsTabPanel,
} from "@/components/admin/ProjectsTabPanel";
import {
  type ArticleFormState,
  ArticlesTabPanel,
  createEmptyArticleForm,
} from "@/components/admin/ArticlesTabPanel";

type ManagerSubTab = "projects" | "articles";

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

      {/* Sub-Tab Panels */}
      {subTab === "projects" ? (
        <ProjectsTabPanel
          projects={projects}
          loadingProjects={loadingProjects}
          saving={saving}
          deletingId={deletingId}
          projectForm={projectForm}
          setProjectForm={setProjectForm}
          pendingDeleteProjectId={pendingDeleteProjectId}
          setPendingDeleteProjectId={setPendingDeleteProjectId}
          onSubmit={handleProjectSubmit}
          onEdit={openEditProject}
          onDelete={(project) => void handleDeleteProject(project)}
          onCloseForm={() => {
            setProjectForm(null);
            setFormValidationError(null);
          }}
        />
      ) : (
        <ArticlesTabPanel
          cmsArticles={cmsArticles}
          loadingArticles={loadingArticles}
          saving={saving}
          deletingId={deletingId}
          articleForm={articleForm}
          setArticleForm={setArticleForm}
          pendingDeleteArticleId={pendingDeleteArticleId}
          setPendingDeleteArticleId={setPendingDeleteArticleId}
          onSubmit={handleArticleSubmit}
          onEdit={openEditArticle}
          onDelete={(article) => void handleDeleteArticle(article)}
          onCloseForm={() => {
            setArticleForm(null);
            setFormValidationError(null);
          }}
        />
      )}
    </section>
  );
}
