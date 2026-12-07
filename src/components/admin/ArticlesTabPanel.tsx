import React from "react";
import { Link } from "react-router-dom";
import {
  Database,
  ExternalLink,
  FileCode2,
  Loader2,
  Pencil,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BLUEPRINT_LIMITS, type ContentStatus } from "@/firebase";
import { type CmsArticleRecord, slugifyContentId } from "@/hooks/usePortfolioContent";

const ARTICLE_CATEGORIES = ["Frontend", "Networking", "Systems", "AI", "Tutorials"];

export interface ArticleFormState {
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

export function createEmptyArticleForm(): ArticleFormState {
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

interface ArticlesTabPanelProps {
  cmsArticles: CmsArticleRecord[];
  loadingArticles: boolean;
  saving: boolean;
  deletingId: string | null;
  articleForm: ArticleFormState | null;
  setArticleForm: React.Dispatch<React.SetStateAction<ArticleFormState | null>>;
  pendingDeleteArticleId: string | null;
  setPendingDeleteArticleId: React.Dispatch<React.SetStateAction<string | null>>;
  onSubmit: (e: React.FormEvent) => void;
  onEdit: (article: CmsArticleRecord) => void;
  onDelete: (article: CmsArticleRecord) => void;
  onCloseForm: () => void;
}

export function ArticlesTabPanel({
  cmsArticles,
  loadingArticles,
  saving,
  deletingId,
  articleForm,
  setArticleForm,
  pendingDeleteArticleId,
  setPendingDeleteArticleId,
  onSubmit,
  onEdit,
  onDelete,
  onCloseForm,
}: ArticlesTabPanelProps) {
  return (
    <div className="space-y-6">
      {/* Article Editor Form */}
      {articleForm && (
        <form
          onSubmit={onSubmit}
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
              onClick={onCloseForm}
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
                    onClick={() => onEdit(article)}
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
                          onClick={() => onDelete(article)}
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
                      title="Static default from tutorialsData.ts — click Edit to override in Firestore"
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
