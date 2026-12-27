import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  Flame,
  Trophy,
} from "lucide-react";
import { useCases } from "../context/CasesContext";
import { useProgress } from "../context/ProgressContext";
import { formatPublishedDate } from "../utils/caseLogic";
import { CaseSolver } from "../components/CaseSolver";
import {
  AnimatedNumber,
  EDITORIAL_EASE,
  EDITORIAL_SPRING,
} from "../components/MotionPrimitives";

export function DailyDropPage() {
  const reduced = useReducedMotion();
  const { dailyDrop } = useCases();
  const { progress, currentStreak } = useProgress();
  const [activeIndex, setActiveIndex] = useState(0);

  const safeIndex = Math.min(
    activeIndex,
    Math.max(0, dailyDrop.cases.length - 1)
  );
  const activeCase = dailyDrop.cases[safeIndex];

  const summary = useMemo(() => {
    const byDomain = new Map<
      string,
      { domain: string; solved: number; exact: number }
    >();
    let solvedCount = 0;
    let exactCount = 0;
    const missedIds: string[] = [];

    for (const c of dailyDrop.cases) {
      const rec = progress.solvedById[c.id];
      const existing = byDomain.get(c.domain) ?? {
        domain: c.domain,
        solved: 0,
        exact: 0,
      };
      if (rec) {
        solvedCount += 1;
        existing.solved += 1;
        if (rec.isExactMatch) {
          exactCount += 1;
          existing.exact += 1;
        } else {
          missedIds.push(c.id);
        }
      }
      byDomain.set(c.domain, existing);
    }

    const total = dailyDrop.cases.length;
    return {
      total,
      solvedCount,
      exactCount,
      missedIds,
      pctComplete: total === 0 ? 0 : Math.round((solvedCount / total) * 100),
      accuracyPct: total === 0 ? 0 : Math.round((exactCount / total) * 100),
      isComplete: total > 0 && solvedCount === total,
      byDomain: Array.from(byDomain.values()),
    };
  }, [dailyDrop.cases, progress.solvedById]);

  if (dailyDrop.cases.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="type-h1 font-semibold text-ink-primary mb-3">
          No daily cases available yet
        </h1>
        <p className="text-sm text-ink-secondary mb-6">
          Browse the full archive to keep practicing your judgment.
        </p>
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium transition-colors"
        >
          Go to Explore
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 md:py-14">
      <header className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <p className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider uppercase text-ink-muted tabular-nums">
            <Calendar className="w-4 h-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
            <span>
              Today&apos;s Drop · {formatPublishedDate(dailyDrop.publishedDate)}
            </span>
          </p>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-subtle border border-border-subtle font-mono text-xs font-medium text-ink-primary tabular-nums">
            <Flame className="w-3.5 h-3.5 text-warn-ink" strokeWidth={1.75} aria-hidden="true" />
            {currentStreak}-day streak
          </span>
        </div>

        <h1 className="type-h1 font-semibold text-ink-primary">
          Daily Briefing Set
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-ink-secondary">
          {dailyDrop.cases.length} curated cases from the latest edition. Solve
          every scenario to unlock your domain breakdown.
        </p>

        {/* Smooth Animated Progress Hairline Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-xs font-medium text-ink-muted mb-2 tabular-nums">
            <span>
              {summary.solvedCount} of {summary.total} solved
            </span>
            <span className="font-mono">{summary.pctComplete}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={summary.pctComplete}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Daily drop completion progress"
            className="w-full h-[3px] rounded-full bg-subtle overflow-hidden"
          >
            <motion.div
              initial={false}
              animate={{ scaleX: summary.pctComplete / 100 }}
              transition={reduced ? { duration: 0 } : EDITORIAL_SPRING}
              className="h-full bg-accent origin-left"
            />
          </div>
        </div>

        {/* Continuous layoutId Case Switcher Tabs */}
        <div
          role="tablist"
          aria-label="Cases in Today's Drop"
          className="mt-6 grid grid-cols-3 gap-2 sm:gap-2.5"
        >
          {dailyDrop.cases.map((item, idx) => {
            const solved = progress.solvedById[item.id];
            const isActive = idx === safeIndex;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveIndex(idx)}
                className={`relative text-left min-h-[60px] px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border transition-colors duration-150 cursor-pointer min-w-0 ${
                  isActive
                    ? "border-accent text-ink-primary"
                    : "border-border-subtle bg-subtle/50 hover:bg-elevated text-ink-secondary"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="daily-drop-active-tab"
                    transition={EDITORIAL_SPRING}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl bg-elevated pointer-events-none"
                  />
                )}
                <div className="relative z-10 flex items-center justify-between gap-1 text-[11px] sm:text-xs text-ink-muted">
                  <span className="font-mono tabular-nums truncate">
                    <span className="sm:hidden">#{idx + 1}</span>
                    <span className="hidden sm:inline">
                      Case {idx + 1} · {item.id}
                    </span>
                  </span>
                  {solved && (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                        solved.isExactMatch ? "text-success-ink" : "text-warn-ink"
                      }`}
                      aria-label={solved.isExactMatch ? "Exact match" : "Reviewed"}
                    />
                  )}
                </div>
                <p className="relative z-10 mt-1 text-xs sm:text-sm font-medium text-ink-primary truncate">
                  {item.domain}
                </p>
              </button>
            );
          })}
        </div>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        {activeCase && (
          <motion.div
            key={activeCase.id}
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
          >
            <CaseSolver
              item={activeCase}
              enableKeyboardShortcuts
              headingLevel="h2"
              footerSlot={
                safeIndex < dailyDrop.cases.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => prev + 1)}
                    className="group inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg text-sm font-medium text-accent hover:bg-accent-soft transition-colors duration-150 cursor-pointer"
                  >
                    <span>Next Daily Case</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-200 md:group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                ) : undefined
              }
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editorial End-of-Session Summary Card */}
      <AnimatePresence>
        {summary.isComplete && (
          <motion.section
            key="daily-summary"
            aria-label="Daily Drop Summary"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
            className="mt-10 rounded-2xl border border-accent/35 bg-elevated p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-border-subtle">
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-xs font-medium tracking-wider uppercase text-accent mb-2">
                  <Trophy className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Daily Drop Complete</span>
                </p>
                <h2 className="type-h2 font-semibold text-ink-primary tabular-nums">
                  {summary.exactCount} of {summary.total} exact matches
                </h2>
              </div>
              <div className="text-right">
                <p className="font-mono text-3xl font-medium text-accent tabular-nums">
                  <AnimatedNumber value={summary.accuracyPct} suffix="%" />
                </p>
                <p className="text-xs text-ink-muted">Session accuracy</p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="font-mono text-[11px] font-semibold tracking-wider uppercase text-ink-muted mb-4">
                Accuracy by Domain
              </h3>
              <div className="space-y-4">
                {summary.byDomain.map((row, idx) => {
                  const pct =
                    row.solved === 0
                      ? 0
                      : Math.round((row.exact / row.solved) * 100);
                  return (
                    <div key={row.domain}>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="font-medium text-ink-primary">
                          {row.domain}
                        </span>
                        <span className="font-mono text-xs text-ink-muted tabular-nums">
                          {row.exact}/{row.solved} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-[5px] rounded-full bg-subtle overflow-hidden">
                        <motion.div
                          initial={reduced ? { scaleX: pct / 100 } : { scaleX: 0 }}
                          animate={{ scaleX: pct / 100 }}
                          transition={{
                            duration: reduced ? 0 : 0.45,
                            delay: reduced ? 0 : idx * 0.06,
                            ease: EDITORIAL_EASE,
                          }}
                          className="h-full bg-accent origin-left"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {summary.missedIds.map((missedId) => (
                <Link
                  key={missedId}
                  to={`/case/${encodeURIComponent(missedId)}`}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border border-warn-border bg-warn-bg text-warn-ink text-sm font-medium hover:opacity-90 transition-opacity font-mono tabular-nums"
                >
                  Review {missedId}
                </Link>
              ))}
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium transition-colors"
              >
                <Compass className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Explore Full Archive</span>
              </Link>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
