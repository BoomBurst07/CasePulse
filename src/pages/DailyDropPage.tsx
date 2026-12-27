import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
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

export function DailyDropPage() {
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

    return {
      total: dailyDrop.cases.length,
      solvedCount,
      exactCount,
      missedIds,
      pctComplete:
        dailyDrop.cases.length === 0
          ? 0
          : Math.round((solvedCount / dailyDrop.cases.length) * 100),
      isComplete:
        dailyDrop.cases.length > 0 && solvedCount === dailyDrop.cases.length,
      byDomain: Array.from(byDomain.values()),
    };
  }, [dailyDrop.cases, progress.solvedById]);

  if (dailyDrop.cases.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[var(--ink-primary)] mb-3">
          No daily cases available yet
        </h1>
        <p className="text-sm text-[var(--ink-secondary)] mb-6">
          Browse the full archive to keep practicing your judgment.
        </p>
        <Link
          to="/explore"
          style={{
            backgroundColor: "var(--accent)",
            color: "var(--accent-ink)",
          }}
          className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-medium"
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
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-[var(--ink-secondary)]">
            <Calendar
              className="w-4 h-4 text-[var(--accent)]"
              aria-hidden="true"
            />
            <span>
              Today&apos;s Drop · {formatPublishedDate(dailyDrop.publishedDate)}
            </span>
          </p>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--ink-primary)] tabular-nums">
            <Flame
              className="w-3.5 h-3.5"
              style={{ color: "var(--warn-ink)" }}
              aria-hidden="true"
            />
            {currentStreak}-day streak
          </span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink-primary)]">
          Daily Briefing Set
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[var(--ink-secondary)]">
          {dailyDrop.cases.length} curated cases from the latest edition. Solve
          every scenario to unlock your domain breakdown.
        </p>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)] mb-2 tabular-nums">
            <span>
              {summary.solvedCount} of {summary.total} solved
            </span>
            <span>{summary.pctComplete}% complete</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={summary.pctComplete}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Daily drop completion progress"
            className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden"
          >
            <div
              className="h-full bg-[var(--accent)] transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${summary.pctComplete / 100})` }}
            />
          </div>
        </div>

        {/* Case Switcher Tabs */}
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
                className={`text-left min-h-[56px] px-2.5 sm:px-4 py-2.5 sm:py-3 rounded-xl border transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? "border-[var(--accent)] bg-[var(--bg-surface)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 hover:bg-[var(--bg-surface)]"
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-[var(--ink-secondary)]">
                  <span className="font-mono tabular-nums truncate">
                    <span className="sm:hidden">#{idx + 1}</span>
                    <span className="hidden sm:inline">
                      Case {idx + 1} · {item.id}
                    </span>
                  </span>
                  {solved && (
                    <CheckCircle2
                      style={{
                        color: solved.isExactMatch
                          ? "var(--success-ink)"
                          : "var(--warn-ink)",
                      }}
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0"
                      aria-label={solved.isExactMatch ? "Exact match" : "Reviewed"}
                    />
                  )}
                </div>
                <p className="mt-1 text-xs sm:text-sm font-medium text-[var(--ink-primary)] truncate">
                  {item.domain}
                </p>
              </button>
            );
          })}
        </div>
      </header>

      {activeCase && (
        <CaseSolver
          item={activeCase}
          enableKeyboardShortcuts
          headingLevel="h2"
          footerSlot={
            safeIndex < dailyDrop.cases.length - 1 ? (
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => prev + 1)}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg text-sm font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors duration-150 cursor-pointer"
              >
                <span>Next Daily Case</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : undefined
          }
        />
      )}

      {/* End-of-Set Summary Card */}
      {summary.isComplete && (
        <section
          aria-label="Daily Drop Summary"
          className="mt-10 rounded-2xl border border-[var(--accent)]/35 bg-[var(--bg-surface)] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-[var(--accent)] mb-2">
                <Trophy className="w-4 h-4" aria-hidden="true" />
                <span>Daily Drop Complete</span>
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[var(--ink-primary)] tabular-nums">
                {summary.exactCount} of {summary.total} exact matches
              </h2>
            </div>
            <div className="text-right">
              <p className="font-serif text-3xl font-semibold text-[var(--accent)] tabular-nums">
                {Math.round((summary.exactCount / summary.total) * 100)}%
              </p>
              <p className="text-xs text-[var(--ink-secondary)]">
                Daily accuracy
              </p>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[var(--ink-secondary)] mb-3">
              Accuracy by Domain
            </h3>
            <div className="space-y-3">
              {summary.byDomain.map((row) => {
                const pct =
                  row.solved === 0
                    ? 0
                    : Math.round((row.exact / row.solved) * 100);
                return (
                  <div key={row.domain}>
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="font-medium text-[var(--ink-primary)]">
                        {row.domain}
                      </span>
                      <span className="font-mono text-xs text-[var(--ink-secondary)] tabular-nums">
                        {row.exact}/{row.solved} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                      <div
                        className="h-full bg-[var(--accent)] transition-transform duration-300 origin-left"
                        style={{ transform: `scaleX(${pct / 100})` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {summary.missedIds.length > 0 && (
              <Link
                to={`/case/${encodeURIComponent(summary.missedIds[0])}`}
                style={{
                  backgroundColor: "var(--warn-bg)",
                  borderColor: "var(--warn-border)",
                  color: "var(--warn-ink)",
                }}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg border text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Review Missed Case ({summary.missedIds[0]})
              </Link>
            )}
            <Link
              to="/explore"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--accent-ink)",
              }}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-medium transition-opacity hover:opacity-92"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Explore Full Archive</span>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
