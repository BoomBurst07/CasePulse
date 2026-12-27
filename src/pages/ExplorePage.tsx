import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ChevronDown,
  Search,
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

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "difficulty-asc", label: "Difficulty: Foundational → Executive" },
  { value: "difficulty-desc", label: "Difficulty: Executive → Foundational" },
  { value: "question-type", label: "Question Type" },
  { value: "domain-asc", label: "Domain (A–Z)" },
  { value: "profession-asc", label: "Profession (A–Z)" },
];

export function ExplorePage() {
  const { cases } = useCases();
  const { progress } = useProgress();
  const [searchParams, setSearchParams] = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const filters = useMemo(
    () => filtersFromSearchParams(searchParams),
    [searchParams]
  );

  const updateFilters = (patch: Partial<ArchiveFilters>) => {
    const next: ArchiveFilters = { ...filters, ...patch };
    setSearchParams(searchParamsFromFilters(next), { replace: false });
  };

  const resetAllFilters = () => {
    setSearchParams(searchParamsFromFilters(DEFAULT_FILTERS), {
      replace: false,
    });
  };

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const results = useMemo(
    () => filterAndSortCases(cases, filters, progress),
    [cases, filters, progress]
  );

  const activeCount = countActiveFilters(filters);
  const showEditorialShelves =
    activeCount === 0 && filters.sort === "newest";

  // Curated shelf slices
  const featuredCases = useMemo(() => {
    const priority = cases.filter(
      (c) => c.questionType === "Real-World Case" || c.difficulty === "Executive"
    );
    return (priority.length >= 4 ? priority : cases).slice(0, 4);
  }, [cases]);

  const msqWorkouts = useMemo(
    () => cases.filter((c) => c.format === "MSQ").slice(0, 4),
    [cases]
  );

  const unsolvedQueue = useMemo(
    () => cases.filter((c) => !progress.solvedById[c.id]).slice(0, 4),
    [cases, progress.solvedById]
  );

  const domainSummaries = useMemo(() => {
    return ALL_DOMAINS.map((domain) => {
      const domainCases = cases.filter((c) => c.domain === domain);
      const solvedCount = domainCases.filter(
        (c) => Boolean(progress.solvedById[c.id])
      ).length;
      return { domain, total: domainCases.length, solved: solvedCount };
    });
  }, [cases, progress.solvedById]);

  const activeFilterPills: Array<{ label: string; clear: () => void }> = [];
  if (filters.query.trim()) {
    activeFilterPills.push({
      label: `Search: "${filters.query.trim()}"`,
      clear: () => updateFilters({ query: "" }),
    });
  }
  if (filters.questionType) {
    activeFilterPills.push({
      label: filters.questionType,
      clear: () => updateFilters({ questionType: "" }),
    });
  }
  if (filters.domain) {
    activeFilterPills.push({
      label: filters.domain,
      clear: () => updateFilters({ domain: "" }),
    });
  }
  if (filters.profession) {
    activeFilterPills.push({
      label: filters.profession,
      clear: () => updateFilters({ profession: "" }),
    });
  }
  if (filters.format) {
    activeFilterPills.push({
      label: filters.format,
      clear: () => updateFilters({ format: "" }),
    });
  }
  if (filters.difficulty) {
    activeFilterPills.push({
      label: filters.difficulty,
      clear: () => updateFilters({ difficulty: "" }),
    });
  }
  if (filters.status !== "All") {
    activeFilterPills.push({
      label: `Status: ${filters.status}`,
      clear: () => updateFilters({ status: "All" }),
    });
  }

  const activeChipValues = {
    type: filters.questionType || undefined,
    domain: filters.domain || undefined,
    profession: filters.profession || undefined,
  };

  const renderDrawerFilterSections = () => (
    <div className="space-y-6">
      <FacetGroup
        title="Status"
        value={filters.status}
        options={ALL_STATUS_FILTERS.map((v) => ({ value: v, label: v }))}
        onSelect={(val) =>
          updateFilters({ status: val as ArchiveFilters["status"] })
        }
      />
      <FacetGroup
        title="Question Type"
        value={filters.questionType}
        options={ALL_QUESTION_TYPES.map((v) => ({ value: v, label: v }))}
        onSelect={(val) =>
          updateFilters({
            questionType:
              filters.questionType === val
                ? ""
                : (val as ArchiveFilters["questionType"]),
          })
        }
      />
      <FacetGroup
        title="Format"
        value={filters.format}
        options={ALL_FORMATS.map((v) => ({
          value: v,
          label: v === "MCQ" ? "MCQ (Single)" : "MSQ (Multi)",
        }))}
        onSelect={(val) =>
          updateFilters({
            format:
              filters.format === val ? "" : (val as ArchiveFilters["format"]),
          })
        }
      />
      <FacetGroup
        title="Difficulty"
        value={filters.difficulty}
        options={ALL_DIFFICULTIES.map((v) => ({ value: v, label: v }))}
        onSelect={(val) =>
          updateFilters({
            difficulty:
              filters.difficulty === val
                ? ""
                : (val as ArchiveFilters["difficulty"]),
          })
        }
      />
      <FacetGroup
        title="Domain"
        value={filters.domain}
        options={ALL_DOMAINS.map((v) => ({ value: v, label: v }))}
        onSelect={(val) =>
          updateFilters({
            domain:
              filters.domain === val ? "" : (val as ArchiveFilters["domain"]),
          })
        }
      />
      <FacetGroup
        title="Profession"
        value={filters.profession}
        options={ALL_PROFESSIONS.map((v) => ({ value: v, label: v }))}
        onSelect={(val) =>
          updateFilters({
            profession:
              filters.profession === val
                ? ""
                : (val as ArchiveFilters["profession"]),
          })
        }
      />
    </div>
  );

  return (
    <div>
      {/* Editorial Header */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 md:pt-14 pb-6">
        <p className="text-xs font-semibold tracking-widest uppercase text-[var(--ink-secondary)] mb-2">
          Public Archive
        </p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink-primary)]">
              Explore the Archive
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[var(--ink-secondary)] max-w-2xl">
              Browse curated editorial shelves or filter across every case by
              format, domain, career lens, and difficulty.
            </p>
          </div>
          <p className="text-xs font-mono text-[var(--ink-secondary)] tabular-nums shrink-0">
            {results.length} of {cases.length} cases shown
          </p>
        </div>
      </div>

      {/* Sticky Search + Quick-Facet Bar */}
      <div className="sticky top-12 md:top-14 z-30 border-y border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 space-y-2.5">
          <div className="flex flex-col md:flex-row gap-2.5">
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="archive-search" className="sr-only">
                Search cases
              </label>
              <input
                id="archive-search"
                type="search"
                value={filters.query}
                onChange={(e) => updateFilters({ query: e.target.value })}
                placeholder="Search titles, companies, frameworks, or concepts..."
                className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--accent)]"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-sm font-medium text-[var(--ink-primary)] whitespace-nowrap cursor-pointer transition-colors duration-150"
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                <span>Filters</span>
                {activeCount > 0 && (
                  <span
                    style={{
                      backgroundColor: "var(--accent)",
                      color: "var(--accent-ink)",
                    }}
                    className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold tabular-nums"
                  >
                    {activeCount}
                  </span>
                )}
              </button>

              <div className="relative flex-1 md:flex-initial">
                <label htmlFor="archive-sort" className="sr-only">
                  Sort cases
                </label>
                <select
                  id="archive-sort"
                  value={filters.sort}
                  onChange={(e) =>
                    updateFilters({ sort: e.target.value as SortOption })
                  }
                  className="w-full md:w-auto min-h-[44px] appearance-none pl-3.5 pr-10 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-sm text-[var(--ink-primary)] cursor-pointer transition-colors duration-150"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-4 h-4 text-[var(--ink-secondary)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          {/* Quick-facet rail + Active filter pills */}
          <div className="flex items-center gap-2 overflow-x-auto shelf-scroll pb-0.5">
            {ALL_QUESTION_TYPES.map((type) => {
              const active = filters.questionType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() =>
                    updateFilters({ questionType: active ? "" : type })
                  }
                  aria-pressed={active}
                  style={
                    active
                      ? {
                          backgroundColor: "var(--accent)",
                          color: "var(--accent-ink)",
                          borderColor: "var(--accent)",
                        }
                      : undefined
                  }
                  className={`min-h-[36px] px-3 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                    active
                      ? ""
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {type}
                </button>
              );
            })}

            <span
              aria-hidden="true"
              className="h-4 w-[1px] bg-[var(--border-subtle)] shrink-0 mx-1"
            />

            {ALL_FORMATS.map((fmt) => {
              const active = filters.format === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => updateFilters({ format: active ? "" : fmt })}
                  aria-pressed={active}
                  style={
                    active
                      ? {
                          backgroundColor: "var(--accent)",
                          color: "var(--accent-ink)",
                          borderColor: "var(--accent)",
                        }
                      : undefined
                  }
                  className={`min-h-[36px] px-3 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                    active
                      ? ""
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {fmt}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() =>
                updateFilters({
                  status: filters.status === "Unsolved" ? "All" : "Unsolved",
                })
              }
              aria-pressed={filters.status === "Unsolved"}
              style={
                filters.status === "Unsolved"
                  ? {
                      backgroundColor: "var(--accent)",
                      color: "var(--accent-ink)",
                      borderColor: "var(--accent)",
                    }
                  : undefined
              }
              className={`min-h-[36px] px-3 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                filters.status === "Unsolved"
                  ? ""
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
              }`}
            >
              Unsolved
            </button>

            {activeCount > 0 && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="ml-auto inline-flex items-center gap-1 min-h-[36px] px-2.5 text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Clear all
              </button>
            )}
          </div>

          {activeFilterPills.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {activeFilterPills.map((pill) => (
                <button
                  key={pill.label}
                  type="button"
                  onClick={pill.clear}
                  aria-label={`Remove filter ${pill.label}`}
                  className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors duration-150 cursor-pointer"
                >
                  <span>{pill.label}</span>
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
        {/* Curated Editorial Shelves (shown in default unfiltered browse view) */}
        {showEditorialShelves && (
          <>
            {/* Shelf 1: Featured Cases (horizontal snap scroll) */}
            <section aria-labelledby="shelf-featured">
              <div className="flex items-end justify-between gap-4 mb-5">
                <div>
                  <p className="text-xs font-semibold tracking-widest uppercase text-[var(--ink-secondary)] mb-1">
                    Curated Selection
                  </p>
                  <h2
                    id="shelf-featured"
                    className="font-serif text-2xl sm:text-[26px] font-semibold text-[var(--ink-primary)]"
                  >
                    Featured Cases
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => updateFilters({ difficulty: "Executive" })}
                  className="inline-flex items-center gap-1 min-h-[40px] text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Executive tier</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex gap-5 overflow-x-auto shelf-scroll pb-3 snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0">
                {featuredCases.map((item, idx) => (
                  <div
                    key={item.id}
                    className="w-[85vw] sm:w-[360px] shrink-0 snap-start flex [&>article]:w-full"
                  >
                    <CasePreviewCard
                      item={item}
                      compact
                      staggerIndex={idx}
                      activeValues={activeChipValues}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Shelf 2: Domain Spotlights */}
            <section aria-labelledby="shelf-domains">
              <div className="mb-5">
                <p className="text-xs font-semibold tracking-widest uppercase text-[var(--ink-secondary)] mb-1">
                  Eight Disciplines
                </p>
                <h2
                  id="shelf-domains"
                  className="font-serif text-2xl sm:text-[26px] font-semibold text-[var(--ink-primary)]"
                >
                  Domain Spotlights
                </h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {domainSummaries.map((row) => (
                  <button
                    key={row.domain}
                    type="button"
                    onClick={() => updateFilters({ domain: row.domain })}
                    className="group text-left rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] p-4 transition-colors duration-150 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-serif text-base font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent)] transition-colors">
                        {row.domain}
                      </span>
                      <ArrowRight
                        className="w-3.5 h-3.5 text-[var(--ink-muted)] group-hover:text-[var(--accent)] transition-colors shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="font-mono text-[11px] text-[var(--ink-secondary)] tabular-nums">
                      {row.solved}/{row.total} solved
                    </p>
                    <div className="mt-2 h-1 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                      <div
                        className="h-full bg-[var(--accent)] origin-left transition-transform duration-300"
                        style={{
                          transform: `scaleX(${
                            row.total === 0 ? 0 : row.solved / row.total
                          })`,
                        }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Shelf 3: Multi-Select Workouts */}
            {msqWorkouts.length > 0 && (
              <section aria-labelledby="shelf-msq">
                <div className="flex items-end justify-between gap-4 mb-5">
                  <div>
                    <p className="text-xs font-semibold tracking-widest uppercase text-[var(--ink-secondary)] mb-1">
                      Multi-Factor Judgment
                    </p>
                    <h2
                      id="shelf-msq"
                      className="font-serif text-2xl sm:text-[26px] font-semibold text-[var(--ink-primary)]"
                    >
                      Multi-Select Workouts
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateFilters({ format: "MSQ" })}
                    className="inline-flex items-center gap-1 min-h-[40px] text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>All MSQ</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {msqWorkouts.slice(0, 2).map((item) => (
                    <CasePreviewCard
                      key={item.id}
                      item={item}
                      compact
                      activeValues={activeChipValues}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Shelf 4: Unsolved Queue */}
            {unsolvedQueue.length > 0 && (
              <section aria-labelledby="shelf-unsolved">
                <div className="flex items-end justify-between gap-4 mb-5">
                  <div>
                    <p className="text-xs font-semibold tracking-widest uppercase text-[var(--ink-secondary)] mb-1">
                      Up Next
                    </p>
                    <h2
                      id="shelf-unsolved"
                      className="font-serif text-2xl sm:text-[26px] font-semibold text-[var(--ink-primary)]"
                    >
                      Unsolved Queue
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateFilters({ status: "Unsolved" })}
                    className="inline-flex items-center gap-1 min-h-[40px] text-xs font-medium text-[var(--accent)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Open queue</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {unsolvedQueue.slice(0, 2).map((item) => (
                    <CasePreviewCard
                      key={item.id}
                      item={item}
                      compact
                      activeValues={activeChipValues}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* Full Filtered Results Grid */}
        <section aria-labelledby="archive-results-heading">
          <div className="flex items-end justify-between gap-4 mb-6 pt-2 border-t border-[var(--border-subtle)]">
            <div className="pt-6">
              <p className="text-xs font-semibold tracking-widest uppercase text-[var(--ink-secondary)] mb-1">
                {showEditorialShelves ? "Complete Index" : "Filtered Results"}
              </p>
              <h2
                id="archive-results-heading"
                className="font-serif text-2xl sm:text-[26px] font-semibold text-[var(--ink-primary)] tabular-nums"
              >
                {showEditorialShelves
                  ? `All ${cases.length} Cases`
                  : `${results.length} Matching ${
                      results.length === 1 ? "Case" : "Cases"
                    }`}
              </h2>
            </div>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-[40px] text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Clear all filters
              </button>
            )}
          </div>

          {results.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {results.map((item, idx) => (
                <CasePreviewCard
                  key={item.id}
                  item={item}
                  compact
                  staggerIndex={idx < 6 ? idx : undefined}
                  activeValues={activeChipValues}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
              <h3 className="font-serif text-2xl font-semibold text-[var(--ink-primary)]">
                No matching cases found
              </h3>
              <p className="mt-2.5 text-sm text-[var(--ink-secondary)] max-w-md mx-auto">
                Try loosening one of your active filters or searching for a
                broader business topic like cash flow, pricing, or operations.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                style={{
                  backgroundColor: "var(--accent)",
                  color: "var(--accent-ink)",
                }}
                className="mt-6 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-medium transition-opacity hover:opacity-92 cursor-pointer"
              >
                Clear all filters
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Multi-Facet Filter Slide-Over Drawer (All Viewports) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Filter cases"
        >
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-full max-w-sm h-full bg-[var(--bg-canvas)] border-l border-[var(--border-subtle)] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
              <h2 className="font-serif text-xl font-semibold text-[var(--ink-primary)]">
                Filter Archive
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filter drawer"
                className="inline-flex items-center justify-center w-11 h-11 rounded-lg hover:bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {renderDrawerFilterSections()}
            </div>
            <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex items-center gap-2.5">
              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[var(--border-subtle)] text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                >
                  Clear all
                </button>
              )}
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                style={{
                  backgroundColor: "var(--accent)",
                  color: "var(--accent-ink)",
                }}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-medium cursor-pointer tabular-nums hover:opacity-92 transition-opacity"
              >
                Show {results.length} {results.length === 1 ? "Case" : "Cases"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface FacetGroupProps {
  title: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onSelect: (val: string) => void;
}

const FacetGroup: React.FC<FacetGroupProps> = ({
  title,
  value,
  options,
  onSelect,
}) => {
  return (
    <div>
      <h3 className="text-xs font-semibold tracking-wider uppercase text-[var(--ink-secondary)] mb-2.5">
        {title}
      </h3>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onSelect(opt.value)}
              aria-pressed={active}
              style={
                active
                  ? {
                      backgroundColor: "var(--accent)",
                      color: "var(--accent-ink)",
                      borderColor: "var(--accent)",
                    }
                  : undefined
              }
              className={`min-h-[44px] px-3 py-1.5 rounded-md border text-xs font-medium transition-colors duration-150 cursor-pointer text-left ${
                active
                  ? ""
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
