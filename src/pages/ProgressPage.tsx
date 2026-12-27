import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Bookmark, Flame, RotateCcw, Trash2, X } from "lucide-react";
import { useCases } from "../context/CasesContext";
import { useProgress } from "../context/ProgressContext";
import { computeProgressStats } from "../utils/caseLogic";
import { CasePreviewCard } from "../components/CasePreviewCard";
import {
  AnimatedNumber,
  EDITORIAL_EASE,
  EDITORIAL_SPRING,
  VIEWPORT_ONCE,
} from "../components/MotionPrimitives";

export function ProgressPage() {
  const reduced = useReducedMotion();
  const { cases, casesById } = useCases();
  const { progress, currentStreak, resetProgress } = useProgress();
  const [activeTab, setActiveTab] = useState<"overview" | "bookmarks">(
    "overview"
  );
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const resetTriggerRef = useRef<HTMLButtonElement | null>(null);
  const modalPanelRef = useRef<HTMLDivElement | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasModalOpenRef = useRef(false);

  const stats = useMemo(
    () => computeProgressStats(cases, progress),
    [cases, progress]
  );

  const completionPct = useMemo(
    () =>
      cases.length > 0
        ? Math.round((stats.totalSolved / cases.length) * 100)
        : 0,
    [stats.totalSolved, cases.length]
  );

  const bookmarkedCases = useMemo(
    () =>
      progress.bookmarkedIds
        .map((id) => casesById.get(id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [progress.bookmarkedIds, casesById]
  );

  // Accessible modal lifecycle: Escape to cancel, focus management, scroll lock
  useEffect(() => {
    if (!resetModalOpen) {
      if (wasModalOpenRef.current) {
        wasModalOpenRef.current = false;
        resetTriggerRef.current?.focus();
      }
      return;
    }

    wasModalOpenRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      cancelBtnRef.current?.focus();
    }, 20);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setResetModalOpen(false);
        return;
      }

      if (event.key === "Tab" && modalPanelRef.current) {
        const focusable = modalPanelRef.current.querySelectorAll<HTMLElement>(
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
      document.body.style.overflow = prevOverflow;
    };
  }, [resetModalOpen]);

  const handleConfirmReset = () => {
    resetProgress();
    setResetModalOpen(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      <header className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-medium tracking-widest uppercase text-ink-muted mb-2">
            Local Study Ledger
          </p>
          <h1 className="type-h1 font-semibold text-ink-primary">
            My Progress
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Stored privately in this browser with zero accounts or cloud sync.
          </p>
        </div>

        <button
          ref={resetTriggerRef}
          type="button"
          onClick={() => setResetModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-border-subtle bg-elevated text-sm font-medium text-ink-secondary hover:text-danger-ink hover:border-danger-border transition-colors duration-150 cursor-pointer self-start sm:self-auto shrink-0"
        >
          <RotateCcw className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Reset Local Progress</span>
        </button>
      </header>

      {/* Executive Scorecard KPI Strip (crisp 1px shared borders) */}
      <section
        aria-label="Key progress metrics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-border-subtle border border-border-subtle rounded-xl overflow-hidden mb-10"
      >
        <div className="bg-elevated p-5 sm:p-6">
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-3">
            Current Streak
          </p>
          <p className="font-mono text-3xl font-medium text-accent inline-flex items-center gap-2 tabular-nums leading-none">
            <Flame className="w-5 h-5 text-warn-ink shrink-0" aria-hidden="true" />
            <AnimatedNumber value={currentStreak} />
          </p>
          <p className="text-xs text-ink-muted mt-2">
            {currentStreak === 1 ? "consecutive day" : "consecutive days"}
          </p>
        </div>

        <div className="bg-elevated p-5 sm:p-6">
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-3">
            Total Solved
          </p>
          <p className="font-mono text-3xl font-medium text-ink-primary tabular-nums leading-none">
            <AnimatedNumber value={stats.totalSolved} />
            <span className="text-base font-normal text-ink-muted">
              {" "}
              / {cases.length}
            </span>
          </p>
          <p className="font-mono text-xs text-ink-muted mt-2 tabular-nums">
            {completionPct}% of archive
          </p>
        </div>

        <div className="bg-elevated p-5 sm:p-6">
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-3">
            Overall Accuracy
          </p>
          <p className="font-mono text-3xl font-medium text-ink-primary tabular-nums leading-none">
            <AnimatedNumber value={stats.overallAccuracyPct} suffix="%" />
          </p>
          <p className="font-mono text-xs text-ink-muted mt-2 tabular-nums">
            {stats.exactMatches} exact{" "}
            {stats.exactMatches === 1 ? "match" : "matches"}
          </p>
        </div>

        <div className="bg-elevated p-5 sm:p-6">
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-3">
            Bookmarked
          </p>
          <p className="font-mono text-3xl font-medium text-ink-primary inline-flex items-center gap-2 tabular-nums leading-none">
            <Bookmark
              className="w-5 h-5 text-ink-muted shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <AnimatedNumber value={bookmarkedCases.length} />
          </p>
          <p className="text-xs text-ink-muted mt-2">saved for review</p>
        </div>
      </section>

      {/* layoutId Underline Tab Switcher */}
      <div
        role="tablist"
        aria-label="Progress sections"
        className="flex items-center gap-2 border-b border-border-subtle mb-8"
      >
        <button
          role="tab"
          type="button"
          aria-selected={activeTab === "overview"}
          onClick={() => setActiveTab("overview")}
          className={`relative min-h-[44px] px-3 sm:px-4 py-2.5 text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
            activeTab === "overview"
              ? "text-accent"
              : "text-ink-secondary hover:text-ink-primary"
          }`}
        >
          <span>Overview &amp; Mastery</span>
          {activeTab === "overview" && (
            <motion.span
              layoutId="progress-active-tab"
              transition={EDITORIAL_SPRING}
              aria-hidden="true"
              className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-accent"
            />
          )}
        </button>

        <button
          role="tab"
          type="button"
          aria-selected={activeTab === "bookmarks"}
          onClick={() => setActiveTab("bookmarks")}
          className={`relative min-h-[44px] px-3 sm:px-4 py-2.5 text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap tabular-nums ${
            activeTab === "bookmarks"
              ? "text-accent"
              : "text-ink-secondary hover:text-ink-primary"
          }`}
        >
          <span>Bookmarked ({bookmarkedCases.length})</span>
          {activeTab === "bookmarks" && (
            <motion.span
              layoutId="progress-active-tab"
              transition={EDITORIAL_SPRING}
              aria-hidden="true"
              className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-accent"
            />
          )}
        </button>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {activeTab === "overview" ? (
          <motion.div
            key="tab-overview"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className="space-y-10"
          >
            {/* MCQ vs MSQ Accuracy Comparison */}
            <section
              aria-label="Format accuracy comparison"
              className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border-subtle border border-border-subtle rounded-xl overflow-hidden"
            >
              <div className="bg-elevated p-6">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-format-mcq-ink mb-1">
                      Single Choice
                    </p>
                    <h2 className="type-h3 font-semibold text-ink-primary">
                      MCQ Accuracy
                    </h2>
                  </div>
                  <span className="font-mono text-3xl font-medium text-ink-primary tabular-nums">
                    <AnimatedNumber value={stats.mcq.accuracyPct} suffix="%" />
                  </span>
                </div>
                <div className="w-full h-[6px] rounded-full bg-subtle overflow-hidden">
                  <motion.div
                    initial={reduced ? { scaleX: stats.mcq.accuracyPct / 100 } : { scaleX: 0 }}
                    whileInView={{ scaleX: stats.mcq.accuracyPct / 100 }}
                    viewport={VIEWPORT_ONCE}
                    transition={{ duration: reduced ? 0 : 0.48, ease: EDITORIAL_EASE }}
                    className="h-full bg-format-mcq-ink origin-left"
                  />
                </div>
                <p className="mt-3 font-mono text-xs text-ink-muted tabular-nums">
                  {stats.mcq.exact} right of {stats.mcq.solved} solved
                </p>
              </div>

              <div className="bg-elevated p-6">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-format-msq-ink mb-1">
                      Multi-Select
                    </p>
                    <h2 className="type-h3 font-semibold text-ink-primary">
                      MSQ Accuracy
                    </h2>
                  </div>
                  <span className="font-mono text-3xl font-medium text-ink-primary tabular-nums">
                    <AnimatedNumber value={stats.msq.accuracyPct} suffix="%" />
                  </span>
                </div>
                <div className="w-full h-[6px] rounded-full bg-subtle overflow-hidden">
                  <motion.div
                    initial={reduced ? { scaleX: stats.msq.accuracyPct / 100 } : { scaleX: 0 }}
                    whileInView={{ scaleX: stats.msq.accuracyPct / 100 }}
                    viewport={VIEWPORT_ONCE}
                    transition={{
                      duration: reduced ? 0 : 0.48,
                      delay: reduced ? 0 : 0.06,
                      ease: EDITORIAL_EASE,
                    }}
                    className="h-full bg-format-msq-ink origin-left"
                  />
                </div>
                <p className="mt-3 font-mono text-xs text-ink-muted tabular-nums">
                  {stats.msq.exact} exact of {stats.msq.solved} solved
                </p>
              </div>
            </section>

            {/* Animated Domain Mastery Horizontal Bars */}
            <section aria-labelledby="domain-mastery-heading">
              <div className="flex flex-wrap items-end justify-between gap-2 pb-4 border-b border-border-subtle mb-6">
                <div>
                  <h2
                    id="domain-mastery-heading"
                    className="type-h2 font-semibold text-ink-primary"
                  >
                    Domain Mastery
                  </h2>
                  <p className="text-sm text-ink-secondary mt-1">
                    Exact-match accuracy across all eight business disciplines.
                  </p>
                </div>
                <Link
                  to="/explore"
                  className="inline-flex items-center min-h-[44px] md:min-h-[36px] text-sm font-medium text-accent hover:underline"
                >
                  Practice weak domains
                </Link>
              </div>

              <div className="space-y-5">
                {stats.domainMastery.map((row, idx) => {
                  const ratio =
                    row.solvedCases === 0 ? 0 : row.accuracyPct / 100;
                  return (
                    <div key={row.domain} className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <Link
                          to={`/explore?domain=${encodeURIComponent(row.domain)}`}
                          className="font-medium text-ink-primary hover:text-accent transition-colors duration-150"
                        >
                          {row.domain}
                        </Link>
                        <span className="font-mono text-xs text-ink-muted tabular-nums">
                          {row.solvedCases}/{row.totalCases} solved ·{" "}
                          {row.solvedCases === 0
                            ? "Not started"
                            : `${row.accuracyPct}% exact`}
                        </span>
                      </div>
                      <div className="w-full h-[6px] rounded-full bg-subtle overflow-hidden">
                        <motion.div
                          initial={reduced ? { scaleX: ratio } : { scaleX: 0 }}
                          whileInView={{ scaleX: ratio }}
                          viewport={VIEWPORT_ONCE}
                          transition={{
                            duration: reduced ? 0 : 0.5,
                            delay: reduced ? 0 : idx * 0.04,
                            ease: EDITORIAL_EASE,
                          }}
                          className="h-full bg-accent origin-left"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </motion.div>
        ) : (
          <motion.div
            key="tab-bookmarks"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
          >
            {bookmarkedCases.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {bookmarkedCases.map((item) => (
                  <CasePreviewCard key={item.id} item={item} compact />
                ))}
              </div>
            ) : (
              <div className="border-y border-border-subtle py-14 px-4 text-center">
                <h2 className="type-h2 font-semibold text-ink-primary">
                  No bookmarked cases yet
                </h2>
                <p className="mt-2.5 text-sm text-ink-secondary max-w-md mx-auto">
                  Save any scenario while reading or browsing to build a
                  personal review list before interviews or board discussions.
                </p>
                <Link
                  to="/explore"
                  className="mt-6 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium transition-colors"
                >
                  Browse Cases
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Accessible Animated Confirmation Modal (replaces window.confirm / inline reset) */}
      <AnimatePresence>
        {resetModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="reset-modal-title"
            aria-describedby="reset-modal-desc"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
              className="absolute inset-0 bg-black/45 backdrop-blur-[1px]"
              onClick={() => setResetModalOpen(false)}
            />

            <motion.div
              ref={modalPanelRef}
              initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 8 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 6 }}
              transition={reduced ? { duration: 0.1 } : EDITORIAL_SPRING}
              className="relative w-full max-w-md rounded-xl border border-border-subtle bg-elevated p-6 sm:p-7"
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <h2
                  id="reset-modal-title"
                  className="type-h3 font-semibold text-ink-primary"
                >
                  Reset local progress?
                </h2>
                <button
                  type="button"
                  onClick={() => setResetModalOpen(false)}
                  aria-label="Close confirmation dialog"
                  className="inline-flex items-center justify-center w-9 h-9 -mr-2 -mt-1.5 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-subtle cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <p
                id="reset-modal-desc"
                className="text-sm leading-relaxed text-ink-secondary"
              >
                This clears all solved attempts, accuracy metrics, your{" "}
                <span className="font-mono tabular-nums">
                  {currentStreak}-day
                </span>{" "}
                streak, and{" "}
                <span className="font-mono tabular-nums">
                  {bookmarkedCases.length}
                </span>{" "}
                saved {bookmarkedCases.length === 1 ? "bookmark" : "bookmarks"}{" "}
                from this browser&apos;s{" "}
                <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-subtle border border-border-subtle">
                  localStorage
                </code>
                . This cannot be undone.
              </p>

              <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
                <button
                  ref={cancelBtnRef}
                  type="button"
                  onClick={() => setResetModalOpen(false)}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-lg border border-border-subtle bg-canvas text-sm font-medium text-ink-primary hover:bg-subtle cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-danger-ink text-elevated hover:opacity-90 text-sm font-medium cursor-pointer transition-opacity"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Clear All Data</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
