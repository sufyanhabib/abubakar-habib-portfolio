import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  List,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Search,
  X,
  Check,
  ArrowUpToLine,
  Type
} from 'lucide-react';
import { TOCItem } from '@/types/tutorial';

interface TableOfContentsProps {
  items: TOCItem[];
}

type FontScale = 'normal' | 'large' | 'xlarge';

const FONT_SCALE_SIZE: Record<FontScale, string> = {
  normal: '100%',
  large: '108%',
  xlarge: '116%',
};

const FONT_SCALE_LABELS: Record<FontScale, string> = {
  normal: '100%',
  large: '110%',
  xlarge: '120%',
};

function parseSectionTitle(rawTitle: string, fallbackIndex: number): { indexLabel: string; cleanTitle: string } {
  const match = rawTitle.match(/^(\d{1,2})\.\s*(.+)$/);
  if (match) {
    return {
      indexLabel: match[1].padStart(2, '0'),
      cleanTitle: match[2].trim(),
    };
  }
  return {
    indexLabel: String(fallbackIndex + 1).padStart(2, '0'),
    cleanTitle: rawTitle.trim(),
  };
}

export function TableOfContents({ items }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id || '');
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showSearch, setShowSearch] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [showAccessibilityTools, setShowAccessibilityTools] = useState<boolean>(false);
  const [fontScale, setFontScale] = useState<FontScale>('normal');
  const [highContrastToc, setHighContrastToc] = useState<boolean>(false);

  const listContainerRef = useRef<HTMLOListElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const itemButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const programmaticTimeoutRef = useRef<number | null>(null);

  // Reset activeId when items change (e.g., switching article or language)
  useEffect(() => {
    if (items.length > 0 && !items.some((item) => item.id === activeId)) {
      setActiveId(items[0].id);
    }
  }, [items, activeId]);

  // Apply clean CSS fontSize scale to the article content container for reading accessibility
  useEffect(() => {
    const articleEl = document.getElementById('tutorial-article-content');
    if (articleEl) {
      articleEl.style.fontSize = FONT_SCALE_SIZE[fontScale];
    }
    return () => {
      if (articleEl) {
        articleEl.style.fontSize = '';
      }
    };
  }, [fontScale]);

  // Accurate container-aware ScrollSpy & progress calculator
  const updateScrollState = useCallback(() => {
    const container = document.getElementById('tutorial-scroll-container');
    if (!container || items.length === 0) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    const maxScroll = Math.max(1, scrollHeight - clientHeight);
    const pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
    setScrollProgress(pct);

    if (isProgrammaticScrollRef.current) return;

    // If near the bottom of the scroll container, select the last section
    if (scrollTop + clientHeight >= scrollHeight - 80) {
      setActiveId(items[items.length - 1].id);
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const readingThreshold = containerRect.top + Math.min(200, clientHeight * 0.32);

    let currentActiveId = items[0].id;
    for (const item of items) {
      const sectionEl = document.getElementById(item.id);
      if (!sectionEl) continue;
      const rect = sectionEl.getBoundingClientRect();
      if (rect.top <= readingThreshold) {
        currentActiveId = item.id;
      } else {
        break;
      }
    }

    setActiveId(currentActiveId);
  }, [items]);

  useEffect(() => {
    const container = document.getElementById('tutorial-scroll-container');
    if (!container) return;

    let rafId: number | null = null;
    const onScroll = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScrollState);
    };

    updateScrollState();
    container.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      container.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (programmaticTimeoutRef.current !== null) {
        window.clearTimeout(programmaticTimeoutRef.current);
      }
    };
  }, [updateScrollState]);

  // Keep active TOC button visible inside the TOC scroll list without clipping the last item
  useEffect(() => {
    if (!activeId || !listContainerRef.current) return;
    const activeBtn = itemButtonRefs.current[activeId];
    const listEl = listContainerRef.current;
    if (activeBtn && listEl) {
      const isLastItem = items[items.length - 1]?.id === activeId;
      if (isLastItem) {
        listEl.scrollTo({ top: listEl.scrollHeight, behavior: 'smooth' });
        return;
      }

      const btnTop = activeBtn.offsetTop;
      const btnBottom = btnTop + activeBtn.offsetHeight;
      const viewTop = listEl.scrollTop;
      const viewBottom = viewTop + listEl.clientHeight;

      if (btnTop < viewTop + 16) {
        listEl.scrollTo({ top: Math.max(0, btnTop - 20), behavior: 'smooth' });
      } else if (btnBottom > viewBottom - 20) {
        listEl.scrollTo({ top: btnBottom - listEl.clientHeight + 28, behavior: 'smooth' });
      }
    }
  }, [activeId, items]);

  const scrollToSection = useCallback((id: string) => {
    const element = document.getElementById(id);
    const container = document.getElementById('tutorial-scroll-container');

    setActiveId(id);
    isProgrammaticScrollRef.current = true;
    if (programmaticTimeoutRef.current !== null) {
      window.clearTimeout(programmaticTimeoutRef.current);
    }

    if (element && container) {
      const offset = 32;
      const elementRect = element.getBoundingClientRect().top;
      const containerRect = container.getBoundingClientRect().top;
      const relativeTop = elementRect - containerRect + container.scrollTop;

      container.scrollTo({
        top: Math.max(0, relativeTop - offset),
        behavior: 'smooth',
      });
    }

    programmaticTimeoutRef.current = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
      updateScrollState();
    }, 800);
  }, [updateScrollState]);

  const scrollToTop = useCallback(() => {
    const container = document.getElementById('tutorial-scroll-container');
    if (container) {
      if (items[0]) setActiveId(items[0].id);
      container.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [items]);

  const activeIndex = useMemo(() => {
    const idx = items.findIndex((item) => item.id === activeId);
    return idx >= 0 ? idx : 0;
  }, [items, activeId]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items.map((item, idx) => ({ ...item, originalIndex: idx }));
    return items
      .map((item, idx) => ({ ...item, originalIndex: idx }))
      .filter((item) => item.title.toLowerCase().includes(q));
  }, [items, searchQuery]);

  const handleStepSection = (direction: -1 | 1) => {
    const targetIdx = activeIndex + direction;
    if (targetIdx >= 0 && targetIdx < items.length) {
      scrollToSection(items[targetIdx].id);
    }
  };

  const handleListKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIdxInFiltered: number) => {
    if (filteredItems.length === 0) return;

    let nextIdx: number | null = null;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      nextIdx = (currentIdxInFiltered + 1) % filteredItems.length;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      nextIdx = (currentIdxInFiltered - 1 + filteredItems.length) % filteredItems.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      nextIdx = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      nextIdx = filteredItems.length - 1;
    }

    if (nextIdx !== null) {
      const targetItem = filteredItems[nextIdx];
      const btn = itemButtonRefs.current[targetItem.id];
      btn?.focus();
    }
  };

  const toggleSearch = () => {
    setShowSearch((prev) => {
      const next = !prev;
      if (!next) {
        setSearchQuery('');
      } else {
        setTimeout(() => searchInputRef.current?.focus(), 50);
      }
      return next;
    });
  };

  if (items.length === 0) return null;

  const activeItemTitle = items[activeIndex]?.title || '';

  return (
    <nav
      aria-label="On this page table of contents"
      className={`w-full lg:max-h-[calc(100vh-11.5rem)] flex flex-col overflow-hidden rounded-2xl border transition-colors duration-200 ${
        highContrastToc
          ? 'bg-card border-foreground/40 shadow-xl'
          : 'bg-card/85 backdrop-blur-xl border-border/60 shadow-lg shadow-black/5'
      }`}
    >
      {/* Screen-reader live region announcing active section */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        Current section: {activeItemTitle}, section {activeIndex + 1} of {items.length}. Reading progress {Math.round(scrollProgress)} percent.
      </div>

      {/* Top Header Bar (Fixed at top of TOC card) */}
      <div className="p-3.5 sm:p-4 border-b border-border/50 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <List className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xs font-semibold tracking-wider uppercase text-foreground truncate">
                On This Page
              </h2>
              <p className="text-[11px] font-mono tabular-nums text-muted-foreground">
                {activeIndex + 1} / {items.length} · {Math.round(scrollProgress)}%
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {/* Quick Search Filter Toggle Button */}
            {items.length >= 4 && (
              <button
                type="button"
                onClick={toggleSearch}
                aria-expanded={showSearch}
                aria-label="Filter sections"
                title="Filter sections"
                className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  showSearch || searchQuery
                    ? 'bg-primary/15 border-primary/40 text-primary'
                    : 'bg-muted/30 border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                <Search className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}

            {/* Accessibility Reading Preferences Button */}
            <button
              type="button"
              onClick={() => setShowAccessibilityTools((prev) => !prev)}
              aria-expanded={showAccessibilityTools}
              aria-label="Toggle reading accessibility tools"
              title="Reading size & contrast options"
              className={`min-h-[32px] px-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                showAccessibilityTools || fontScale !== 'normal' || highContrastToc
                  ? 'bg-primary/15 border-primary/40 text-primary'
                  : 'bg-muted/30 border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <Type className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-mono text-[10px] tabular-nums">{FONT_SCALE_LABELS[fontScale]}</span>
            </button>

            {/* Collapse / Expand Toggle Button */}
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              aria-controls="toc-sections-panel"
              aria-label={isExpanded ? 'Collapse table of contents' : 'Expand table of contents'}
              className="w-8 h-8 rounded-lg bg-muted/30 border border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted/50 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : 'rotate-0'}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Reading Progress Bar */}
        <div
          role="progressbar"
          aria-label="Article reading progress"
          aria-valuenow={Math.round(scrollProgress)}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-2.5 h-1.5 w-full rounded-full bg-muted/60 overflow-hidden"
        >
          <motion.div
            className="h-full bg-primary rounded-full origin-left"
            initial={false}
            animate={{ scaleX: Math.max(0.02, scrollProgress / 100) }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
          />
        </div>

        {/* Expandable Search Filter Input */}
        <AnimatePresence initial={false}>
          {showSearch && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden"
            >
              <div className="pt-2.5">
                <div className="relative flex items-center">
                  <Search
                    className="w-3.5 h-3.5 text-muted-foreground absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter sections..."
                    aria-label="Filter table of contents sections"
                    className="w-full min-h-[34px] pl-8 pr-8 py-1 rounded-xl bg-muted/30 border border-border/50 text-xs text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear section filter"
                      className="absolute right-2 p-1 rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Expandable Accessibility Preferences Toolbar */}
        <AnimatePresence initial={false}>
          {showAccessibilityTools && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden"
            >
              <div className="mt-2.5 pt-2.5 border-t border-border/40 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground font-medium">Article Text Size</span>
                  <div className="flex items-center gap-1" role="group" aria-label="Select article text size">
                    {(['normal', 'large', 'xlarge'] as FontScale[]).map((scale) => (
                      <button
                        key={scale}
                        type="button"
                        onClick={() => setFontScale(scale)}
                        aria-pressed={fontScale === scale}
                        className={`px-2 py-1 rounded-md text-xs font-mono tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          fontScale === scale
                            ? 'bg-primary text-primary-foreground font-semibold'
                            : 'bg-muted/40 text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {FONT_SCALE_LABELS[scale]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground font-medium">High Contrast Rail</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={highContrastToc}
                    onClick={() => setHighContrastToc((prev) => !prev)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      highContrastToc
                        ? 'bg-foreground text-background border-foreground font-semibold'
                        : 'bg-muted/40 text-muted-foreground border-border/50 hover:text-foreground'
                    }`}
                  >
                    {highContrastToc ? 'Enabled' : 'Standard'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Collapsible TOC Body (Flex-1 Scrollable Region + Pinned Footer) */}
      {isExpanded && (
        <div
          id="toc-sections-panel"
          className="flex-1 min-h-0 flex flex-col overflow-hidden"
        >
          {/* Interactive Section List */}
          <ol
            ref={listContainerRef}
            role="list"
            aria-label="Article sections"
            className="flex-1 min-h-0 p-2.5 pb-3.5 space-y-1 overflow-y-auto overscroll-contain scroll-smooth"
          >
            {filteredItems.length === 0 ? (
              <li className="py-6 px-3 text-center text-xs text-muted-foreground">
                No matching sections for "{searchQuery}".
              </li>
            ) : (
              filteredItems.map((item, filteredIdx) => {
                const isActive = activeId === item.id;
                const isCompleted = item.originalIndex < activeIndex;
                const { indexLabel, cleanTitle } = parseSectionTitle(item.title, item.originalIndex);

                return (
                  <li key={item.id}>
                    <button
                      ref={(el) => {
                        itemButtonRefs.current[item.id] = el;
                      }}
                      type="button"
                      onClick={() => scrollToSection(item.id)}
                      onKeyDown={(e) => handleListKeyDown(e, filteredIdx)}
                      aria-current={isActive ? 'location' : undefined}
                      className={`group relative w-full min-h-[38px] flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        isActive
                          ? highContrastToc
                            ? 'bg-primary text-primary-foreground font-semibold shadow-sm'
                            : 'bg-primary/12 text-foreground font-semibold border border-primary/30'
                          : highContrastToc
                          ? 'text-foreground hover:bg-muted/70'
                          : isCompleted
                          ? 'text-foreground/80 hover:text-foreground hover:bg-muted/40'
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted/40'
                      }`}
                    >
                      {/* Step Badge / Completed Indicator */}
                      <span
                        aria-hidden="true"
                        className={`w-6 h-6 rounded-lg text-[11px] font-mono tabular-nums flex items-center justify-center shrink-0 transition-colors ${
                          isActive
                            ? highContrastToc
                              ? 'bg-primary-foreground text-primary font-bold'
                              : 'bg-primary text-primary-foreground font-bold shadow-sm'
                            : isCompleted
                            ? 'bg-primary/15 text-primary font-semibold'
                            : 'bg-muted/50 text-muted-foreground group-hover:text-foreground group-hover:bg-muted'
                        }`}
                      >
                        {isCompleted ? <Check className="w-3.5 h-3.5" /> : indexLabel}
                      </span>

                      {/* Section Title */}
                      <span className="flex-1 text-[13px] leading-snug line-clamp-2">
                        {cleanTitle}
                      </span>

                      {/* Interactive Arrow Indicator */}
                      <ChevronRight
                        aria-hidden="true"
                        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                          isActive
                            ? 'opacity-100 translate-x-0 text-current'
                            : 'opacity-0 -translate-x-1 group-hover:opacity-60 group-hover:translate-x-0'
                        }`}
                      />
                    </button>
                  </li>
                );
              })
            )}
          </ol>

          {/* Interactive Footer Controls: Prev / Next Section Stepper + Back to Top */}
          <div className="p-2.5 border-t border-border/50 bg-muted/15 rounded-b-2xl flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleStepSection(-1)}
                disabled={activeIndex <= 0}
                aria-label="Go to previous section"
                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-background/80 border border-border/60 text-xs font-medium text-foreground flex items-center gap-1 hover:bg-muted/60 disabled:opacity-40 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap shrink-0"
              >
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Prev</span>
              </button>

              <button
                type="button"
                onClick={() => handleStepSection(1)}
                disabled={activeIndex >= items.length - 1}
                aria-label="Go to next section"
                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-background/80 border border-border/60 text-xs font-medium text-foreground flex items-center gap-1 hover:bg-muted/60 disabled:opacity-40 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap shrink-0"
              >
                <span>Next</span>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              disabled={scrollProgress < 5}
              aria-label="Scroll back to top of article"
              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-background/80 border border-border/60 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap shrink-0"
            >
              <ArrowUpToLine className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Top</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
