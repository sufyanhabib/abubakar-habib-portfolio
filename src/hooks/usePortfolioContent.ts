import { useCallback, useEffect, useMemo, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { portfolioData } from "@/data/portfolio";
import type { Project as StaticProjectCardItem } from "@/components/ProjectCard";
import type { Article, ArticleSection, ContentBlock } from "@/types/tutorial";
import { useFirebase } from "@/components/FirebaseProvider";
import {
  BLUEPRINT_LIMITS,
  BOOTSTRAP_ADMIN_EMAIL,
  type ContentStatus,
  db,
  handleFirestoreError,
  OperationType,
} from "@/firebase";
import {
  getFriendlyFirebaseError,
  isStructuredFirestoreError,
} from "@/lib/firebaseErrors";

let cachedStaticTutorials: Article[] | null = null;
let staticTutorialsPromise: Promise<Article[]> | null = null;

async function loadStaticTutorials(): Promise<Article[]> {
  if (cachedStaticTutorials) return cachedStaticTutorials;
  if (!staticTutorialsPromise) {
    staticTutorialsPromise = import("@/data/tutorialsData").then((mod) => {
      cachedStaticTutorials = mod.tutorialsData;
      return mod.tutorialsData;
    });
  }
  return staticTutorialsPromise;
}

export interface CmsProjectRecord {
  id: string;
  title: string;
  slug: string;
  description: string;
  techStack: string[];
  liveUrl: string;
  githubUrl: string;
  featured: boolean;
  status: ContentStatus;
  order: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  source: "firestore" | "static";
  // Compatibility fields for ProjectCard rendering
  type: string;
  codeUrl: string;
  image: string;
}

export interface CmsProjectInput {
  id?: string;
  title: string;
  slug: string;
  description: string;
  techStack: string[];
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
  status: ContentStatus;
  order: number;
}

export interface CmsArticleRecord {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  content: string;
  tags: string[];
  readTime: string;
  status: ContentStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  source: "firestore" | "static";
}

export interface CmsArticleInput {
  id?: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  content: string;
  tags: string[];
  readTime: string;
  status: ContentStatus;
}

export interface InlineContentError {
  message: string;
  retryAction?: () => void;
}

export interface UsePortfolioContentOptions {
  includeDrafts?: boolean;
  loadProjects?: boolean;
  loadArticles?: boolean;
}

export function slugifyContentId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_\-\s]+/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, BLUEPRINT_LIMITS.id.maxLength);
}

function inferProjectType(githubUrl: string, liveUrl: string): string {
  const combined = `${githubUrl} ${liveUrl}`.toLowerCase();
  if (combined.includes("codepen.io")) return "codepen";
  return "github";
}

function normalizeStaticProjects(): CmsProjectRecord[] {
  const rawList = portfolioData.projects as StaticProjectCardItem[];
  return rawList.map((proj, index) => {
    const slug = slugifyContentId(proj.title) || `project-${index + 1}`;
    const githubUrl = proj.codeUrl || "";
    const liveUrl = proj.liveUrl || "";
    return {
      id: slug,
      title: proj.title,
      slug,
      description: proj.description,
      techStack: Array.isArray(proj.techStack) ? [...proj.techStack] : [],
      liveUrl,
      githubUrl,
      featured: index < 6,
      status: "published",
      order: index,
      createdAt: null,
      updatedAt: null,
      source: "static",
      type: proj.type || inferProjectType(githubUrl, liveUrl),
      codeUrl: githubUrl,
      image: proj.image || "",
    };
  });
}

function serializeStaticArticleContent(article: Article): string {
  const sections = article.content?.english || article.content?.hinglish || [];
  const parts: string[] = [];

  for (const section of sections) {
    if (section.heading) {
      parts.push(`## ${section.heading}`);
    }
    for (const block of section.blocks || []) {
      if (block.type === "paragraph" || block.type === "callout" || block.type === "blockquote") {
        if (typeof block.value === "string" && block.value.trim()) {
          parts.push(block.value.trim());
        }
      } else if (block.type === "bullets" && Array.isArray(block.value)) {
        const lines = (block.value as string[])
          .filter((item) => typeof item === "string" && item.trim())
          .map((item) => `- ${item.trim()}`);
        if (lines.length > 0) parts.push(lines.join("\n"));
      } else if ((block.type === "code" || block.type === "terminal") && typeof block.value === "string") {
        const lang = block.language || (block.type === "terminal" ? "bash" : "");
        parts.push(`\`\`\`${lang}\n${block.value.trim()}\n\`\`\``);
      }
    }
  }

  return parts.join("\n\n").trim() || article.excerpt?.english || article.excerpt?.hinglish || "";
}

function normalizeStaticArticles(rawList: Article[]): CmsArticleRecord[] {
  return rawList.map((article) => {
    const slug = article.slug || article.id;
    return {
      id: article.id,
      title: article.title?.english || article.title?.hinglish || slug,
      slug,
      category: article.meta?.category || "Tutorials",
      summary: article.excerpt?.english || article.excerpt?.hinglish || "",
      content: serializeStaticArticleContent(article),
      tags: Array.isArray(article.meta?.tags) ? [...article.meta.tags] : [],
      readTime: article.meta?.readTime || "5 min read",
      status: "published",
      createdAt: null,
      updatedAt: null,
      source: "static",
    };
  });
}

/**
 * Converts a markdown/plain-text string stored in Firestore `/articles`
 * into structured `ArticleSection[]` compatible with `TutorialArticle` and `TutorialModal`.
 */
export function parseMarkdownToSections(markdown: string, fallbackHeading: string): ArticleSection[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const sections: ArticleSection[] = [];
  let currentSection: ArticleSection = {
    heading: fallbackHeading || "Overview",
    blocks: [],
  };
  let hasExplicitHeading = false;

  let i = 0;
  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Markdown heading (## or ###)
    const headingMatch = trimmed.match(/^#{1,3}\s+(.+)$/);
    if (headingMatch) {
      const headingText = headingMatch[1].trim();
      if (currentSection.blocks.length > 0 || hasExplicitHeading) {
        sections.push(currentSection);
      }
      currentSection = {
        heading: headingText,
        blocks: [],
      };
      hasExplicitHeading = true;
      i += 1;
      continue;
    }

    // Fenced code block (```lang ... ```)
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1; // consume closing ```

      const codeBlock: ContentBlock = {
        type: lang === "bash" || lang === "sh" || lang === "terminal" ? "terminal" : "code",
        language: lang || "text",
        value: codeLines.join("\n"),
      };
      currentSection.blocks.push(codeBlock);
      continue;
    }

    // Bullet list (- item or * item)
    if (/^[-*]\s+/.test(trimmed)) {
      const bullets: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        bullets.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      currentSection.blocks.push({
        type: "bullets",
        value: bullets,
      });
      continue;
    }

    // Blockquote (> quote)
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      currentSection.blocks.push({
        type: "blockquote",
        value: quoteLines.join(" "),
      });
      continue;
    }

    // Regular paragraph (accumulate consecutive non-special lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^#{1,3}\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith("```") &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith(">")
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length > 0) {
      currentSection.blocks.push({
        type: "paragraph",
        value: paraLines.join(" "),
      });
    }
  }

  if (currentSection.blocks.length > 0 || sections.length === 0) {
    sections.push(currentSection);
  }

  return sections;
}

function cmsArticleToTutorialArticle(record: CmsArticleRecord, staticBase?: Article): Article {
  const sections = parseMarkdownToSections(record.content, record.title);
  const publishedDate = record.createdAt
    ? record.createdAt.toDate().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : staticBase?.meta?.publishedAt || "Recently added";

  return {
    id: record.slug || record.id,
    slug: record.slug || record.id,
    title: {
      hinglish: record.title,
      english: record.title,
    },
    excerpt: {
      hinglish: record.summary,
      english: record.summary,
    },
    meta: {
      author: staticBase?.meta?.author || "Abubakar Habib",
      publishedAt: publishedDate,
      readTime: record.readTime,
      views: staticBase?.meta?.views ?? 0,
      likes: staticBase?.meta?.likes ?? 0,
      category: record.category,
      tags: record.tags,
    },
    content: {
      hinglish: sections,
      english: sections,
    },
    rawContent: record.content,
    featured: staticBase?.featured ?? false,
  };
}

function sanitizeTechStack(items: string[]): string[] {
  const { techStackMaxItems, techStackItemMin, techStackItemMax } = BLUEPRINT_LIMITS.project;
  return items
    .map((item) => item.trim().slice(0, techStackItemMax))
    .filter((item) => item.length >= techStackItemMin)
    .slice(0, techStackMaxItems);
}

function sanitizeTags(items: string[]): string[] {
  const { tagsMaxItems, tagMin, tagMax } = BLUEPRINT_LIMITS.article;
  return items
    .map((item) => item.trim().slice(0, tagMax))
    .filter((item) => item.length >= tagMin)
    .slice(0, tagsMaxItems);
}

export function usePortfolioContent(options: UsePortfolioContentOptions = {}) {
  const {
    includeDrafts = false,
    loadProjects = true,
    loadArticles = true,
  } = options;
  const { user, isAuthReady, isAdmin } = useFirebase();

  const [firestoreProjects, setFirestoreProjects] = useState<CmsProjectRecord[]>([]);
  const [firestoreArticles, setFirestoreArticles] = useState<CmsArticleRecord[]>([]);
  const [rawStaticArticles, setRawStaticArticles] = useState<Article[]>(
    () => cachedStaticTutorials ?? []
  );
  const [loadingStaticArticles, setLoadingStaticArticles] = useState<boolean>(
    () => loadArticles && cachedStaticTutorials === null
  );
  const [loadingProjects, setLoadingProjects] = useState(loadProjects);
  const [loadingFirestoreArticles, setLoadingFirestoreArticles] = useState(loadArticles);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [contentError, setContentError] = useState<InlineContentError | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const clearContentError = useCallback(() => {
    setContentError(null);
  }, []);

  const reportError = useCallback(
    (
      error: unknown,
      operationType: OperationType,
      path: string,
      retryAction?: () => void
    ) => {
      if (!isStructuredFirestoreError(error)) {
        try {
          handleFirestoreError(error, operationType, path);
        } catch {
          // Structured FirestoreErrorInfo logged to console.error; never escalate to root ErrorBoundary
        }
      }
      setContentError({
        message: getFriendlyFirebaseError(error, { scope: "content", operationType }),
        retryAction,
      });
    },
    []
  );

  // Lazy-load static tutorial articles only when articles are requested
  useEffect(() => {
    if (!loadArticles) {
      setLoadingStaticArticles(false);
      return;
    }
    if (cachedStaticTutorials) {
      setRawStaticArticles(cachedStaticTutorials);
      setLoadingStaticArticles(false);
      return;
    }

    let cancelled = false;
    setLoadingStaticArticles(true);
    void loadStaticTutorials()
      .then((loaded) => {
        if (!cancelled) {
          setRawStaticArticles(loaded);
          setLoadingStaticArticles(false);
        }
      })
      .catch((error) => {
        console.error("Failed to load static tutorials chunk:", error);
        if (!cancelled) {
          setLoadingStaticArticles(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [loadArticles]);

  // Only list drafts when auth is ready and user satisfies bootstrap admin list rule
  const canListDrafts = Boolean(
    includeDrafts &&
      isAuthReady &&
      user?.emailVerified &&
      user.email === BOOTSTRAP_ADMIN_EMAIL
  );

  // Real-time /projects listener
  useEffect(() => {
    if (!loadProjects) {
      setLoadingProjects(false);
      return;
    }
    if (includeDrafts && !isAuthReady) {
      return;
    }

    setLoadingProjects(true);
    const projectsRef = collection(db, "projects");
    const projectsQuery = canListDrafts
      ? projectsRef
      : query(projectsRef, where("status", "==", "published"));

    const unsubscribe = onSnapshot(
      projectsQuery,
      (snapshot) => {
        const next: CmsProjectRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const slug = String(data.slug || docSnap.id);
          const githubUrl = typeof data.githubUrl === "string" ? data.githubUrl : "";
          const liveUrl = typeof data.liveUrl === "string" ? data.liveUrl : "";
          const techStack = Array.isArray(data.techStack)
            ? data.techStack.map((item) => String(item))
            : [];
          const status: ContentStatus = data.status === "draft" ? "draft" : "published";

          return {
            id: docSnap.id,
            title: String(data.title || ""),
            slug,
            description: String(data.description || ""),
            techStack,
            liveUrl,
            githubUrl,
            featured: Boolean(data.featured),
            status,
            order: typeof data.order === "number" && Number.isFinite(data.order) ? data.order : 0,
            createdAt: (data.createdAt as Timestamp | null) ?? null,
            updatedAt: (data.updatedAt as Timestamp | null) ?? null,
            source: "firestore",
            type: inferProjectType(githubUrl, liveUrl),
            codeUrl: githubUrl,
            image: "",
          };
        });

        setFirestoreProjects(next);
        setLoadingProjects(false);
      },
      (error) => {
        setLoadingProjects(false);
        reportError(error, OperationType.LIST, "projects", () => {
          setContentError(null);
          setRetryToken((prev) => prev + 1);
        });
      }
    );

    return () => unsubscribe();
  }, [loadProjects, includeDrafts, isAuthReady, canListDrafts, retryToken, reportError]);

  // Real-time /articles listener
  useEffect(() => {
    if (!loadArticles) {
      setLoadingFirestoreArticles(false);
      return;
    }
    if (includeDrafts && !isAuthReady) {
      return;
    }

    setLoadingFirestoreArticles(true);
    const articlesRef = collection(db, "articles");
    const articlesQuery = canListDrafts
      ? articlesRef
      : query(articlesRef, where("status", "==", "published"));

    const unsubscribe = onSnapshot(
      articlesQuery,
      (snapshot) => {
        const next: CmsArticleRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const slug = String(data.slug || docSnap.id);
          const tags = Array.isArray(data.tags) ? data.tags.map((item) => String(item)) : [];
          const status: ContentStatus = data.status === "draft" ? "draft" : "published";

          return {
            id: docSnap.id,
            title: String(data.title || ""),
            slug,
            category: String(data.category || "Tutorials"),
            summary: String(data.summary || ""),
            content: String(data.content || ""),
            tags,
            readTime: String(data.readTime || "5 min read"),
            status,
            createdAt: (data.createdAt as Timestamp | null) ?? null,
            updatedAt: (data.updatedAt as Timestamp | null) ?? null,
            source: "firestore",
          };
        });

        setFirestoreArticles(next);
        setLoadingFirestoreArticles(false);
      },
      (error) => {
        setLoadingFirestoreArticles(false);
        reportError(error, OperationType.LIST, "articles", () => {
          setContentError(null);
          setRetryToken((prev) => prev + 1);
        });
      }
    );

    return () => unsubscribe();
  }, [loadArticles, includeDrafts, isAuthReady, canListDrafts, retryToken, reportError]);

  const loadingArticles = loadingFirestoreArticles || loadingStaticArticles;

  const staticProjects = useMemo(() => normalizeStaticProjects(), []);
  const staticArticles = useMemo(
    () => normalizeStaticArticles(rawStaticArticles),
    [rawStaticArticles]
  );

  // Merge Firestore projects with static defaults (Firestore overrides matching slug or id)
  const projects = useMemo<CmsProjectRecord[]>(() => {
    const byKey = new Map<string, CmsProjectRecord>();
    const merged: CmsProjectRecord[] = [];

    for (const fsProj of firestoreProjects) {
      byKey.set(fsProj.id, fsProj);
      byKey.set(fsProj.slug, fsProj);
      if (includeDrafts || fsProj.status === "published") {
        merged.push(fsProj);
      }
    }

    for (const staticProj of staticProjects) {
      if (byKey.has(staticProj.slug) || byKey.has(staticProj.id)) {
        continue;
      }
      merged.push(staticProj);
    }

    merged.sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return a.title.localeCompare(b.title);
    });

    return merged;
  }, [firestoreProjects, staticProjects, includeDrafts]);

  // Merge Firestore articles with static defaults (CMS record list for Admin + metadata)
  const cmsArticles = useMemo<CmsArticleRecord[]>(() => {
    const byKey = new Map<string, CmsArticleRecord>();
    const merged: CmsArticleRecord[] = [];

    for (const fsArticle of firestoreArticles) {
      byKey.set(fsArticle.id, fsArticle);
      byKey.set(fsArticle.slug, fsArticle);
      if (includeDrafts || fsArticle.status === "published") {
        merged.push(fsArticle);
      }
    }

    for (const staticArticle of staticArticles) {
      if (byKey.has(staticArticle.slug) || byKey.has(staticArticle.id)) {
        continue;
      }
      merged.push(staticArticle);
    }

    merged.sort((a, b) => {
      const timeA = a.updatedAt?.toMillis?.() ?? a.createdAt?.toMillis?.() ?? 0;
      const timeB = b.updatedAt?.toMillis?.() ?? b.createdAt?.toMillis?.() ?? 0;
      if (timeA !== timeB) return timeB - timeA;
      return a.title.localeCompare(b.title);
    });

    return merged;
  }, [firestoreArticles, staticArticles, includeDrafts]);

  // Merged TutorialModal-compatible Article[] array for public Articles section
  const articles = useMemo<Article[]>(() => {
    const staticByKey = new Map<string, Article>();
    for (const item of rawStaticArticles) {
      staticByKey.set(item.id, item);
      if (item.slug) staticByKey.set(item.slug, item);
    }

    const fsByKey = new Map<string, CmsArticleRecord>();
    const result: Article[] = [];

    for (const fsArticle of firestoreArticles) {
      fsByKey.set(fsArticle.id, fsArticle);
      fsByKey.set(fsArticle.slug, fsArticle);
      if (includeDrafts || fsArticle.status === "published") {
        const staticMatch = staticByKey.get(fsArticle.slug) || staticByKey.get(fsArticle.id);
        result.push(cmsArticleToTutorialArticle(fsArticle, staticMatch));
      }
    }

    for (const staticItem of rawStaticArticles) {
      const keySlug = staticItem.slug || staticItem.id;
      if (fsByKey.has(keySlug) || fsByKey.has(staticItem.id)) {
        continue;
      }
      result.push(staticItem);
    }

    return result;
  }, [firestoreArticles, rawStaticArticles, includeDrafts]);

  const saveProject = useCallback(
    async (input: CmsProjectInput): Promise<{ ok: boolean; id?: string; error?: string }> => {
      setContentError(null);

      if (!isAdmin || !user?.emailVerified) {
        const msg = "Admin authentication is required to save projects.";
        setContentError({ message: msg });
        return { ok: false, error: msg };
      }

      const limits = BLUEPRINT_LIMITS.project;
      const title = input.title.trim().slice(0, limits.titleMax);
      const slug = slugifyContentId(input.slug || title);
      const description = input.description.trim().slice(0, limits.descriptionMax);
      const techStack = sanitizeTechStack(input.techStack || []);
      const liveUrl = (input.liveUrl ?? "").trim().slice(0, limits.urlMax);
      const githubUrl = (input.githubUrl ?? "").trim().slice(0, limits.urlMax);
      const featured = Boolean(input.featured);
      const status: ContentStatus = input.status === "draft" ? "draft" : "published";
      const order = Math.min(
        limits.orderMax,
        Math.max(limits.orderMin, Number.isFinite(input.order) ? Math.round(input.order) : 0)
      );

      if (title.length < limits.titleMin) {
        const msg = `Project title must be at least ${limits.titleMin} characters.`;
        setContentError({ message: msg });
        return { ok: false, error: msg };
      }
      if (!slug || !BLUEPRINT_LIMITS.id.pattern.test(slug)) {
        const msg = "Project slug must contain only letters, numbers, hyphens, or underscores.";
        setContentError({ message: msg });
        return { ok: false, error: msg };
      }
      if (description.length < limits.descriptionMin) {
        const msg = `Project description must be at least ${limits.descriptionMin} characters.`;
        setContentError({ message: msg });
        return { ok: false, error: msg };
      }

      const docId = input.id && BLUEPRINT_LIMITS.id.pattern.test(input.id) ? input.id : slug;
      const path = `projects/${docId}`;
      const docRef = doc(db, "projects", docId);

      setSaving(true);
      try {
        const existingSnap = await getDoc(docRef);
        const baseFields = {
          title,
          slug,
          description,
          techStack,
          featured,
          status,
          order,
          liveUrl,
          githubUrl,
          updatedAt: serverTimestamp(),
        };

        if (existingSnap.exists()) {
          await updateDoc(docRef, baseFields);
        } else {
          await setDoc(docRef, {
            ...baseFields,
            createdAt: serverTimestamp(),
          });
        }

        return { ok: true, id: docId };
      } catch (error) {
        reportError(error, OperationType.WRITE, path);
        return {
          ok: false,
          error: getFriendlyFirebaseError(error, {
            scope: "content",
            operationType: OperationType.WRITE,
          }),
        };
      } finally {
        setSaving(false);
      }
    },
    [isAdmin, user, reportError]
  );

  const deleteProject = useCallback(
    async (projectId: string): Promise<{ ok: boolean; error?: string }> => {
      setContentError(null);

      if (!isAdmin || !user?.emailVerified) {
        const msg = "Admin authentication is required to delete projects.";
        setContentError({ message: msg });
        return { ok: false, error: msg };
      }

      if (!projectId || !BLUEPRINT_LIMITS.id.pattern.test(projectId)) {
        const msg = "Invalid project identifier.";
        setContentError({ message: msg });
        return { ok: false, error: msg };
      }

      const path = `projects/${projectId}`;
      setDeletingId(projectId);
      try {
        await deleteDoc(doc(db, "projects", projectId));
        return { ok: true };
      } catch (error) {
        reportError(error, OperationType.DELETE, path);
        return {
          ok: false,
          error: getFriendlyFirebaseError(error, {
            scope: "content",
            operationType: OperationType.DELETE,
          }),
        };
      } finally {
        setDeletingId(null);
      }
    },
    [isAdmin, user, reportError]
  );

  const saveArticle = useCallback(
    async (input: CmsArticleInput): Promise<{ ok: boolean; id?: string; error?: string }> => {
      setContentError(null);

      if (!isAdmin || !user?.emailVerified) {
        const msg = "Admin authentication is required to save articles.";
        setContentError({ message: msg });
        return { ok: false, error: msg };
      }

      const limits = BLUEPRINT_LIMITS.article;
      const title = input.title.trim().slice(0, limits.titleMax);
      const slug = slugifyContentId(input.slug || title);
      const category = input.category.trim().slice(0, limits.categoryMax);
      const summary = input.summary.trim().slice(0, limits.summaryMax);
      const content = input.content.trim().slice(0, limits.contentMax);
      const tags = sanitizeTags(input.tags || []);
      const readTime = input.readTime.trim().slice(0, limits.readTimeMax) || "5 min read";
      const status: ContentStatus = input.status === "draft" ? "draft" : "published";

      if (title.length < limits.titleMin) {
        const msg = `Article title must be at least ${limits.titleMin} characters.`;
        setContentError({ message: msg });
        return { ok: false, error: msg };
      }
      if (!slug || !BLUEPRINT_LIMITS.id.pattern.test(slug)) {
        const msg = "Article slug must contain only letters, numbers, hyphens, or underscores.";
        setContentError({ message: msg });
        return { ok: false, error: msg };
      }
      if (category.length < limits.categoryMin) {
        const msg = `Category must be at least ${limits.categoryMin} characters.`;
        setContentError({ message: msg });
        return { ok: false, error: msg };
      }
      if (summary.length < limits.summaryMin) {
        const msg = `Summary must be at least ${limits.summaryMin} characters.`;
        setContentError({ message: msg });
        return { ok: false, error: msg };
      }
      if (content.length < limits.contentMin) {
        const msg = `Article content must be at least ${limits.contentMin} characters.`;
        setContentError({ message: msg });
        return { ok: false, error: msg };
      }
      if (readTime.length < limits.readTimeMin) {
        const msg = `Read time must be at least ${limits.readTimeMin} characters.`;
        setContentError({ message: msg });
        return { ok: false, error: msg };
      }

      const docId = input.id && BLUEPRINT_LIMITS.id.pattern.test(input.id) ? input.id : slug;
      const path = `articles/${docId}`;
      const docRef = doc(db, "articles", docId);

      setSaving(true);
      try {
        const existingSnap = await getDoc(docRef);
        const baseFields = {
          title,
          slug,
          category,
          summary,
          content,
          tags,
          readTime,
          status,
          updatedAt: serverTimestamp(),
        };

        if (existingSnap.exists()) {
          await updateDoc(docRef, baseFields);
        } else {
          await setDoc(docRef, {
            ...baseFields,
            createdAt: serverTimestamp(),
          });
        }

        return { ok: true, id: docId };
      } catch (error) {
        reportError(error, OperationType.WRITE, path);
        return {
          ok: false,
          error: getFriendlyFirebaseError(error, {
            scope: "content",
            operationType: OperationType.WRITE,
          }),
        };
      } finally {
        setSaving(false);
      }
    },
    [isAdmin, user, reportError]
  );

  const deleteArticle = useCallback(
    async (articleId: string): Promise<{ ok: boolean; error?: string }> => {
      setContentError(null);

      if (!isAdmin || !user?.emailVerified) {
        const msg = "Admin authentication is required to delete articles.";
        setContentError({ message: msg });
        return { ok: false, error: msg };
      }

      if (!articleId || !BLUEPRINT_LIMITS.id.pattern.test(articleId)) {
        const msg = "Invalid article identifier.";
        setContentError({ message: msg });
        return { ok: false, error: msg };
      }

      const path = `articles/${articleId}`;
      setDeletingId(articleId);
      try {
        await deleteDoc(doc(db, "articles", articleId));
        return { ok: true };
      } catch (error) {
        reportError(error, OperationType.DELETE, path);
        return {
          ok: false,
          error: getFriendlyFirebaseError(error, {
            scope: "content",
            operationType: OperationType.DELETE,
          }),
        };
      } finally {
        setDeletingId(null);
      }
    },
    [isAdmin, user, reportError]
  );

  return {
    projects,
    articles,
    cmsArticles,
    firestoreProjects,
    firestoreArticles,
    loading: loadingProjects || loadingArticles,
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
  };
}
