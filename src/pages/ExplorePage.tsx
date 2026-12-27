import React, {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useCases } from "../context/CasesContext";
import { useProgress } from "../context/ProgressContext";
import {
  ALL_DIFFICULTIES,
  ALL_DOMAINS,
  ALL_FORMATS,
  ALL_PROFESSIONS,
  ALL_QUESTION_TYPES,
  ALL_STATUS_FILTERS,
  type ArchiveFilters,
  type SortOption,
} from "../types/case";
import {
  DEFAULT_FILTERS,
  countActiveFilters,
  filterAndSortCases,
  filtersFromSearchParams,
  searchParamsFromFilters,
} from "../utils/caseLogic";
import { CasePreviewCard } from "../components/CasePreviewCard";
import { EDITORIAL_EASE, EDITORIAL_SPRING } from "../components/MotionPrimitives";

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "difficulty-asc", label: "Difficulty: Foundational → Executive" },
  { value: "difficulty-desc", label: "Difficulty: Executive → Foundational" },
  { value: "question-type", label: "Question Type" },
  { value: "domain-asc", label: "Domain (A–Z)" },
  { value: "profession-asc", label: "Profession (A–Z)" },
];

type FacetSectionKey =
  | "status"
  | "type"
  | "format"
  | "difficulty"
  | "domain"
  | "profession";

function safeParseFilters(params: URLSearchParams): ArchiveFilters {
  try {
    return filtersFromSearchParams(params);
  } catch {
    return DEFAULT_FILTERS;
  }
}

export function ExplorePage() {
  const reduced = useReducedMotion();
  const { cases } = useCases();
  const { progress } = useProgress();
  const [searchParams, setSearchParams] = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const filterTriggerRef = useRef<HTMLButtonElement | null>(null);
  const drawerPanelRef = useRef<HTMLDivElement | null>(null);
  const drawerCloseRef = useRef<HTMLButtonElement | null>(null);
  const wasDrawerOpenRef = useRef(false);

  const [openSections, setOpenSections] = useState<
    Record<FacetSectionKey, boolean>
  >({
    status: true,
    type: true,
    format: true,
    difficulty: true,
    domain: true,
    profession: false,
  });

  const urlFilters = useMemo(
    () => safeParseFilters(searchParams),
    [searchParams]
  );

  // Local instant input state decoupled from URL history so rapid typing has 0ms lag
  const [queryInput, setQueryInput] = useState(urlFilters.query);
  const deferredQuery = useDeferredValue(queryInput);

  // Sync external URL navigation (e.g. clicking a chip or header link) into local input
  useEffect(() => {
    setQueryInput((prev) => (prev === urlFilters.query ? prev : urlFilters.query));
  }, [urlFilters.query]);

  const safeSetParams = useCallback(
    (next: ArchiveFilters, replace = false) => {
      try {
        setSearchParams(searchParamsFromFilters(next), { replace });
      } catch {
        // Ignore malformed History API errors silently
      }
    },
    [setSearchParams]
  );

  // Debounce URL query syncing using replace:true (never pollutes back-button history per keystroke)
  useEffect(() => {
    if (queryInput === urlFilters.query) return;
    const timer = window.setTimeout(() => {
      safeSetParams({ ...urlFilters, query: queryInput }, true);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [queryInput, urlFilters, safeSetParams]);

  const updateFilters = useCallback(
    (patch: Partial<ArchiveFilters>) => {
      const mergedQuery =
        patch.query !== undefined ? patch.query : queryInput;
      if (patch.query !== undefined) {
        setQueryInput(patch.query);
      }
      safeSetParams({ ...urlFilters, ...patch, query: mergedQuery }, false);
    },
    [urlFilters, queryInput, safeSetParams]
  );

  const resetAllFilters = useCallback(() => {
    setQueryInput("");
    safeSetParams(DEFAULT_FILTERS, false);
  }, [safeSetParams]);

  const toggleSection = useCallback((key: FacetSectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  // Body scroll lock, Escape dismiss, focus trap & reliable cleanup for mobile drawer
  useEffect(() => {
    if (!drawerOpen) {
      if (wasDrawerOpenRef.current) {
        wasDrawerOpenRef.current = false;
        filterTriggerRef.current?.focus();
      }
      return;
    }

    wasDrawerOpenRef.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      drawerCloseRef.current?.focus();
    }, 20);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setDrawerOpen(false);
        return;
      }

      if (event.key === "Tab" && drawerPanelRef.current) {
        const focusable = drawerPanelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [drawerOpen]);

  // Effective filters merge live deferred query with URL facets
  const effectiveFilters = useMemo<ArchiveFilters>(
    () => ({ ...urlFilters, query: deferredQuery }),
    [urlFilters, deferredQuery]
  );

  const results = useMemo(
    () => filterAndSortCases(cases, effectiveFilters, progress),
    [cases, effectiveFilters, progress]
  );

  // Single-pass O(N) facet counts for domain & profession rail + quick-index
  const { domainCounts, professionCounts, typeCounts, difficultyCounts, formatCounts } =
    useMemo(() => {
      const domainMap = new Map<string, { total: number; solved: number }>();
      const professionMap = new Map<string, number>();
      const typeMap = new Map<string, number>();
      const difficultyMap = new Map<string, number>();
      const formatMap = new Map<string, number>();

      for (const c of cases) {
        const dEntry = domainMap.get(c.domain) ?? { total: 0, solved: 0 };
        dEntry.total += 1;
        if (progress.solvedById[c.id]) dEntry.solved += 1;
        domainMap.set(c.domain, dEntry);

        professionMap.set(
          c.profession,
          (professionMap.get(c.profession) ?? 0) + 1
        );
        typeMap.set(c.questionType, (typeMap.get(c.questionType) ?? 0) + 1);
        difficultyMap.set(
          c.difficulty,
          (difficultyMap.get(c.difficulty) ?? 0) + 1
        );
        formatMap.set(c.format, (formatMap.get(c.format) ?? 0) + 1);
      }

      return {
        domainCounts: domainMap,
        professionCounts: professionMap,
        typeCounts: typeMap,
        difficultyCounts: difficultyMap,
        formatCounts: formatMap,
      };
    }, [cases, progress.solvedById]);

  const activeFilterCount = useMemo(
    () => countActiveFilters({ ...urlFilters, query: queryInput }),
    [urlFilters, queryInput]
  );

  const showDomainQuickIndex =
    activeFilterCount === 0 && urlFilters.sort === "newest";

  const activeFilterPills = useMemo(() => {
    const pills: Array<{ id: string; label: string; clear: () => void }> = [];
    if (queryInput.trim()) {
      pills.push({
        id: "query",
        label: `“${queryInput.trim()}”`,
        clear: () => updateFilters({ query: "" }),
      });
    }
    if (urlFilters.status !== "All") {
      pills.push({
        id: "status",
        label: `Status: ${urlFilters.status}`,
        clear: () => updateFilters({ status: "All" }),
      });
    }
    if (urlFilters.questionType) {
      pills.push({
        id: "type",
        label: urlFilters.questionType,
        clear: () => updateFilters({ questionType: "" }),
      });
    }
    if (urlFilters.format) {
      pills.push({
        id: "format",
        label: urlFilters.format,
        clear: () => updateFilters({ format: "" }),
      });
    }
    if (urlFilters.difficulty) {
      pills.push({
        id: "difficulty",
        label: urlFilters.difficulty,
        clear: () => updateFilters({ difficulty: "" }),
      });
    }
    if (urlFilters.domain) {
      pills.push({
        id: "domain",
        label: urlFilters.domain,
        clear: () => updateFilters({ domain: "" }),
      });
    }
    if (urlFilters.profession) {
      pills.push({
        id: "profession",
        label: urlFilters.profession,
        clear: () => updateFilters({ profession: "" }),
      });
    }
    return pills;
  }, [queryInput, urlFilters, updateFilters]);

  const activeChipValues = useMemo(
    () => ({
      type: urlFilters.questionType || undefined,
      domain: urlFilters.domain || undefined,
      profession: urlFilters.profession || undefined,
    }),
    [urlFilters.questionType, urlFilters.domain, urlFilters.profession]
  );

  const renderFacetContent = (inDrawer: boolean) => (
    <div className="divide-y divide-border-subtle">
      <CollapsibleFacet
        title="Status"
        isOpen={inDrawer || openSections.status}
        collapsible={!inDrawer}
        onToggle={() => toggleSection("status")}
      >
        <div className="flex flex-wrap gap-1.5">
          {ALL_STATUS_FILTERS.map((status) => {
            const active = urlFilters.status === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => updateFilters({ status })}
                aria-pressed={active}
                className={`min-h-[44px] lg:min-h-[32px] px-2.5 py-1 rounded-md border text-xs font-medium transition-colors duration-150 cursor-pointer ${
                  active
                    ? "bg-accent text-accent-ink border-accent"
                    : "border-border-subtle bg-elevated text-ink-secondary hover:text-ink-primary hover:border-border-strong"
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </CollapsibleFacet>

      <CollapsibleFacet
        title="Question Type"
        isOpen={inDrawer || openSections.type}
        collapsible={!inDrawer}
        onToggle={() => toggleSection("type")}
      >
        <div className="space-y-1">
          {ALL_QUESTION_TYPES.map((type) => (
            <FacetCheckRow
              key={type}
              label={type}
              count={typeCounts.get(type) ?? 0}
              checked={urlFilters.questionType === type}
              onToggle={() =>
                updateFilters({
                  questionType: urlFilters.questionType === type ? "" : type,
                })
              }
            />
          ))}
        </div>
      </CollapsibleFacet>

      <CollapsibleFacet
        title="Format"
        isOpen={inDrawer || openSections.format}
        collapsible={!inDrawer}
        onToggle={() => toggleSection("format")}
      >
        <div className="flex flex-wrap gap-1.5">
          {ALL_FORMATS.map((fmt) => {
            const active = urlFilters.format === fmt;
            return (
              <button
                key={fmt}
                type="button"
                onClick={() =>
                  updateFilters({ format: active ? "" : fmt })
                }
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-[32px] px-2.5 py-1 rounded-md border text-xs font-medium transition-colors duration-150 cursor-pointer ${
                  active
                    ? "bg-accent text-accent-ink border-accent"
                    : "border-border-subtle bg-elevated text-ink-secondary hover:text-ink-primary hover:border-border-strong"
                }`}
              >
                <span>{fmt === "MCQ" ? "MCQ · Single" : "MSQ · Multi"}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active ? "opacity-85" : "text-ink-muted"
                  }`}
                >
                  {formatCounts.get(fmt) ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </CollapsibleFacet>

      <CollapsibleFacet
        title="Difficulty"
        isOpen={inDrawer || openSections.difficulty}
        collapsible={!inDrawer}
        onToggle={() => toggleSection("difficulty")}
      >
        <div className="space-y-1">
          {ALL_DIFFICULTIES.map((diff) => (
            <FacetCheckRow
              key={diff}
              label={diff}
              count={difficultyCounts.get(diff) ?? 0}
              checked={urlFilters.difficulty === diff}
              onToggle={() =>
                updateFilters({
                  difficulty: urlFilters.difficulty === diff ? "" : diff,
                })
              }
            />
          ))}
        </div>
      </CollapsibleFacet>

      <CollapsibleFacet
        title="Domain"
        isOpen={inDrawer || openSections.domain}
        collapsible={!inDrawer}
        onToggle={() => toggleSection("domain")}
      >
        <div className="space-y-1">
          {ALL_DOMAINS.map((domain) => (
            <FacetCheckRow
              key={domain}
              label={domain}
              count={domainCounts.get(domain)?.total ?? 0}
              checked={urlFilters.domain === domain}
              onToggle={() =>
                updateFilters({
                  domain: urlFilters.domain === domain ? "" : domain,
                })
              }
            />
          ))}
        </div>
      </CollapsibleFacet>

      <CollapsibleFacet
        title="Profession"
        isOpen={inDrawer || openSections.profession}
        collapsible={!inDrawer}
        onToggle={() => toggleSection("profession")}
      >
        <div className="space-y-1">
          {ALL_PROFESSIONS.map((profession) => (
            <FacetCheckRow
              key={profession}
              label={profession}
              count={professionCounts.get(profession) ?? 0}
              checked={urlFilters.profession === profession}
              onToggle={() =>
                updateFilters({
                  profession:
                    urlFilters.profession === profession ? "" : profession,
                })
              }
            />
          ))}
        </div>
      </CollapsibleFacet>
    </div>
  );

  return (
    <div>
      {/* Editorial Archive Header */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 md:pt-14 pb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-medium tracking-widest uppercase text-ink-muted mb-2">
              Public Archive
            </p>
            <h1 className="type-h1 font-semibold text-ink-primary">
              Explore Cases
            </h1>
            <p className="mt-2 text-sm sm:text-base text-ink-secondary max-w-2xl">
              Filter by lens, domain, role, or difficulty—every search and sort
              syncs directly to the URL for easy sharing.
            </p>
          </div>
          <p className="font-mono text-xs text-ink-muted tabular-nums shrink-0">
            {results.length} of {cases.length}{" "}
            {cases.length === 1 ? "case" : "cases"}
          </p>
        </div>
      </div>

      {/* Sticky Refined Search + Sort Control Bar */}
      <div className="sticky top-14 z-30 border-y border-border-subtle bg-canvas/92 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <label htmlFor="archive-search" className="sr-only">
                Search cases
              </label>
              <input
                id="archive-search"
                type="search"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Search titles, companies, frameworks, or concepts…"
                className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-lg border border-border-subtle bg-elevated text-sm text-ink-primary placeholder:text-ink-muted transition-colors duration-150 focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent"
              />
              {queryInput && (
                <button
                  type="button"
                  onClick={() => updateFilters({ query: "" })}
                  aria-label="Clear search query"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md text-ink-muted hover:text-ink-primary hover:bg-subtle absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Mobile/Tablet (<lg) Filter Drawer Trigger */}
              <button
                ref={filterTriggerRef}
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-expanded={drawerOpen}
                aria-controls="mobile-filter-drawer"
                className="lg:hidden inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-border-subtle bg-elevated hover:border-border-strong text-sm font-medium text-ink-primary whitespace-nowrap cursor-pointer transition-colors duration-150"
              >
                <SlidersHorizontal
                  className="w-4 h-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded bg-accent text-accent-ink font-mono text-[11px] font-semibold tabular-nums">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Sort Select */}
              <div className="relative flex-1 sm:flex-initial">
                <label htmlFor="archive-sort" className="sr-only">
                  Sort cases
                </label>
                <select
                  id="archive-sort"
                  value={urlFilters.sort}
                  onChange={(e) =>
                    updateFilters({ sort: e.target.value as SortOption })
                  }
                  className="w-full sm:w-auto min-h-[44px] appearance-none pl-3.5 pr-9 py-2 rounded-lg border border-border-subtle bg-elevated hover:border-border-strong text-sm text-ink-primary cursor-pointer transition-colors duration-150 focus:border-accent"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-4 h-4 text-ink-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {/* Animated Active Filter Chips */}
          <AnimatePresence initial={false}>
            {activeFilterPills.length > 0 && (
              <motion.div
                key="active-pills-bar"
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                className="flex flex-wrap items-center gap-1.5 pt-2.5"
              >
                <AnimatePresence initial={false}>
                  {activeFilterPills.map((pill) => (
                    <motion.button
                      key={pill.id}
                      type="button"
                      initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
                      onClick={pill.clear}
                      aria-label={`Remove filter ${pill.label}`}
                      className="inline-flex items-center gap-1.5 min-h-[40px] md:min-h-[30px] px-2.5 py-1 rounded-md bg-subtle border border-border-subtle hover:border-border-strong text-xs font-medium text-ink-primary cursor-pointer transition-colors duration-150"
                    >
                      <span className="truncate max-w-[180px]">{pill.label}</span>
                      <X className="w-3.5 h-3.5 text-ink-muted shrink-0" aria-hidden="true" />
                    </motion.button>
                  ))}
                </AnimatePresence>

                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center min-h-[40px] md:min-h-[30px] px-2 text-xs font-medium text-accent hover:underline cursor-pointer"
                >
                  Clear all
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Main Content Layout: Desktop Left Rail + Results */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        <div className="lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10">
          {/* Desktop Calm Left Filter Rail (lg+) */}
          <aside
            aria-label="Filter cases"
            className="hidden lg:block lg:sticky lg:top-[8.5rem] lg:self-start lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto lg:pr-2 shelf-scroll"
          >
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider uppercase text-ink-muted">
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded bg-accent text-accent-ink text-[10px] font-semibold tabular-nums">
                    {activeFilterCount}
                  </span>
                )}
              </span>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-xs font-medium text-accent hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>

            {renderFacetContent(false)}
          </aside>

          {/* Archive Column */}
          <div className="min-w-0 space-y-8">
            {/* Compact Domain Quick-Index (no duplicate cards) */}
            {showDomainQuickIndex && (
              <section aria-labelledby="domain-quick-index">
                <div className="flex items-baseline justify-between mb-3">
                  <h2
                    id="domain-quick-index"
                    className="font-mono text-[11px] font-semibold tracking-wider uppercase text-ink-muted"
                  >
                    Jump by Domain
                  </h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-border-subtle border border-border-subtle rounded-xl overflow-hidden">
                  {ALL_DOMAINS.map((domain) => {
                    const entry = domainCounts.get(domain) ?? {
                      total: 0,
                      solved: 0,
                    };
                    const pct =
                      entry.total === 0 ? 0 : entry.solved / entry.total;
                    return (
                      <button
                        key={domain}
                        type="button"
                        onClick={() => updateFilters({ domain })}
                        className="group bg-elevated hover:bg-subtle/70 p-3.5 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif text-sm font-semibold text-ink-primary group-hover:text-accent transition-colors truncate">
                            {domain}
                          </span>
                          <ArrowRight
                            className="w-3.5 h-3.5 text-ink-muted group-hover:text-accent transition-transform duration-150 md:group-hover:translate-x-0.5 shrink-0"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-1 font-mono text-[11px] text-ink-muted tabular-nums">
                          {entry.solved}/{entry.total} solved
                        </p>
                        <div className="mt-2 h-[3px] rounded-full bg-subtle overflow-hidden">
                          <div
                            className="h-full bg-accent origin-left transition-transform duration-300"
                            style={{ transform: `scaleX(${pct})` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Instant Results Grid (no per-card layout animations for 0ms typing) */}
            <section aria-labelledby="archive-results-heading">
              <div className="flex items-baseline justify-between gap-4 mb-5">
                <h2
                  id="archive-results-heading"
                  className="type-h3 font-semibold text-ink-primary tabular-nums"
                >
                  {activeFilterCount === 0
                    ? `All ${cases.length} Cases`
                    : `${results.length} Matching ${
                        results.length === 1 ? "Case" : "Cases"
                      }`}
                </h2>
                {deferredQuery !== queryInput && (
                  <span className="font-mono text-[11px] text-ink-muted">
                    Updating…
                  </span>
                )}
              </div>

              {results.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {results.map((item) => (
                    <CasePreviewCard
                      key={item.id}
                      item={item}
                      compact
                      activeValues={activeChipValues}
                    />
                  ))}
                </div>
              ) : (
                <div className="border-y border-border-subtle py-16 px-4 text-center">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-subtle text-ink-muted mb-4">
                    <SearchX className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <h3 className="type-h2 font-semibold text-ink-primary">
                    No cases match this view
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary max-w-md mx-auto">
                    {queryInput.trim()
                      ? `We couldn't find any case matching “${queryInput.trim()}” with your current filters. Try a broader term like cash flow, pricing, or covenants.`
                      : "Your selected combination of facets has zero cases in the current edition. Clear a filter or reset the view to browse the full archive."}
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-6 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium transition-colors cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      {/* Spring-Animated Slide-Over Filter Drawer (<lg) */}
      <AnimatePresence>
        {drawerOpen && (
          <div
            id="mobile-filter-drawer"
            className="fixed inset-0 z-50 flex justify-end lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="filter-drawer-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
              className="absolute inset-0 bg-black/45 backdrop-blur-[1px]"
              onClick={() => setDrawerOpen(false)}
            />

            <motion.div
              ref={drawerPanelRef}
              initial={reduced ? { opacity: 1 } : { x: "100%" }}
              animate={reduced ? { opacity: 1 } : { x: 0 }}
              exit={reduced ? { opacity: 0 } : { x: "100%" }}
              transition={reduced ? { duration: 0.1 } : EDITORIAL_SPRING}
              className="relative w-full max-w-sm h-full bg-canvas border-l border-border-subtle flex flex-col"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-border-subtle">
                <h2
                  id="filter-drawer-title"
                  className="type-h3 font-semibold text-ink-primary"
                >
                  Filter Archive
                </h2>
                <button
                  ref={drawerCloseRef}
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close filter drawer"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-lg hover:bg-subtle text-ink-secondary hover:text-ink-primary cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-2">
                {renderFacetContent(true)}
              </div>

              <div className="px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] border-t border-border-subtle bg-canvas flex items-center gap-2.5">
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="min-h-[44px] px-4 py-2.5 rounded-lg border border-border-subtle text-sm font-medium text-ink-primary hover:bg-subtle cursor-pointer transition-colors"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium cursor-pointer tabular-nums transition-colors"
                >
                  Show {results.length}{" "}
                  {results.length === 1 ? "Case" : "Cases"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface CollapsibleFacetProps {
  title: string;
  isOpen: boolean;
  collapsible: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function CollapsibleFacet({
  title,
  isOpen,
  collapsible,
  onToggle,
  children,
}: CollapsibleFacetProps) {
  return (
    <div className="py-4">
      {collapsible ? (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          className="w-full flex items-center justify-between gap-2 text-xs font-semibold tracking-wider uppercase text-ink-secondary hover:text-ink-primary cursor-pointer py-1 transition-colors"
        >
          <span>{title}</span>
          <ChevronDown
            className={`w-4 h-4 text-ink-muted transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>
      ) : (
        <h3 className="text-xs font-semibold tracking-wider uppercase text-ink-muted mb-2.5">
          {title}
        </h3>
      )}

      <div
        className="editorial-drawer"
        data-open={isOpen}
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div className="editorial-drawer-inner">
          <div className={collapsible ? "pt-2.5" : ""}>{children}</div>
        </div>
      </div>
    </div>
  );
}

interface FacetCheckRowProps {
  label: string;
  count: number;
  checked: boolean;
  onToggle: () => void;
}

function FacetCheckRow({ label, count, checked, onToggle }: FacetCheckRowProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className={`w-full flex items-center justify-between gap-2 min-h-[44px] lg:min-h-[34px] px-2 -mx-2 rounded-md text-left text-xs transition-colors duration-150 cursor-pointer ${
        checked
          ? "bg-accent-soft text-accent font-medium"
          : "text-ink-secondary hover:text-ink-primary hover:bg-subtle/70"
      }`}
    >
      <span className="inline-flex items-center gap-2.5 min-w-0">
        <span
          aria-hidden="true"
          className={`w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors duration-150 ${
            checked
              ? "bg-accent border-accent text-accent-ink"
              : "border-border-strong bg-elevated"
          }`}
        >
          {checked && <Check className="w-3 h-3" strokeWidth={2.75} />}
        </span>
        <span className="truncate">{label}</span>
      </span>
      <span
        className={`font-mono text-[11px] tabular-nums shrink-0 ${
          checked ? "text-accent" : "text-ink-muted"
        }`}
      >
        {count}
      </span>
    </button>
  );
}
