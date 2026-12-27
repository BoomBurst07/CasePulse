import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Flame, RotateCcw, Trash2 } from "lucide-react";
import { useCases } from "../context/CasesContext";
import { useProgress } from "../context/ProgressContext";
import { computeProgressStats } from "../utils/caseLogic";
import { CasePreviewCard } from "../components/CasePreviewCard";

export function ProgressPage() {
  const { cases, casesById } = useCases();
  const { progress, currentStreak, resetProgress } = useProgress();
  const [activeTab, setActiveTab] = useState<"overview" | "bookmarks">(
    "overview"
  );
  const [confirmReset, setConfirmReset] = useState(false);

  const stats = useMemo(
    () => computeProgressStats(cases, progress),
    [cases, progress]
  );

  const bookmarkedCases = useMemo(
    () =>
      progress.bookmarkedIds
        .map((id) => casesById.get(id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [progress.bookmarkedIds, casesById]
  );

  const handleConfirmReset = () => {
    resetProgress();
    setConfirmReset(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
      <header className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--ink-secondary)] mb-2">
            Local Study Ledger
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink-primary)]">
            My Progress
          </h1>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            Stored privately in this browser with zero accounts or cloud sync.
          </p>
        </div>

        <div className="shrink-0">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--danger-ink)] hover:border-[var(--danger-border)] transition-colors duration-150 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Local Progress</span>
            </button>
          ) : (
            <div
              style={{
                backgroundColor: "var(--danger-bg)",
                borderColor: "var(--danger-border)",
              }}
              className="flex flex-wrap items-center gap-2 p-2 rounded-xl border"
            >
              <span
                style={{ color: "var(--danger-ink)" }}
                className="text-xs font-medium px-2"
              >
                Clear all solved history &amp; bookmarks?
              </span>
              <button
                type="button"
                onClick={handleConfirmReset}
                style={{
                  backgroundColor: "var(--danger-ink)",
                  color: "var(--bg-surface)",
                }}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer hover:opacity-90"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Confirm Reset</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[40px] px-3 py-2 rounded-lg text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]/70 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Top Editorial Stats Strip */}
      <section
        aria-label="Key progress metrics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
      >
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--ink-secondary)] mb-2">
            Current Streak
          </p>
          <p className="font-serif text-3xl font-semibold text-[var(--accent)] inline-flex items-center gap-2 tabular-nums">
            <Flame
              className="w-6 h-6"
              style={{ color: "var(--warn-ink)" }}
              aria-hidden="true"
            />
            {currentStreak}
          </p>
          <p className="text-xs text-[var(--ink-secondary)] mt-1">
            {currentStreak === 1 ? "consecutive day" : "consecutive days"}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--ink-secondary)] mb-2">
            Total Solved
          </p>
          <p className="font-serif text-3xl font-semibold text-[var(--ink-primary)] tabular-nums">
            {stats.totalSolved}
            <span className="text-lg font-normal text-[var(--ink-muted)]">
              {" "}
              / {cases.length}
            </span>
          </p>
          <p className="text-xs text-[var(--ink-secondary)] mt-1 tabular-nums">
            {cases.length > 0
              ? Math.round((stats.totalSolved / cases.length) * 100)
              : 0}
            % of archive
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--ink-secondary)] mb-2">
            Overall Accuracy
          </p>
          <p className="font-serif text-3xl font-semibold text-[var(--ink-primary)] tabular-nums">
            {stats.overallAccuracyPct}%
          </p>
          <p className="text-xs text-[var(--ink-secondary)] mt-1 tabular-nums">
            {stats.exactMatches} exact{" "}
            {stats.exactMatches === 1 ? "match" : "matches"}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--ink-secondary)] mb-2">
            Bookmarked Cases
          </p>
          <p className="font-serif text-3xl font-semibold text-[var(--ink-primary)] inline-flex items-center gap-2 tabular-nums">
            <Bookmark
              className="w-5 h-5 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            {bookmarkedCases.length}
          </p>
          <p className="text-xs text-[var(--ink-secondary)] mt-1">
            saved for review
          </p>
        </div>
      </section>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Progress sections"
        className="flex items-center gap-2 border-b border-[var(--border-subtle)] mb-8"
      >
        <button
          role="tab"
          type="button"
          aria-selected={activeTab === "overview"}
          onClick={() => setActiveTab("overview")}
          className={`relative min-h-[44px] px-4 py-2.5 text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
            activeTab === "overview"
              ? "text-[var(--accent)]"
              : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          }`}
        >
          Overview &amp; Mastery
          {activeTab === "overview" && (
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-[var(--accent)]"
            />
          )}
        </button>

        <button
          role="tab"
          type="button"
          aria-selected={activeTab === "bookmarks"}
          onClick={() => setActiveTab("bookmarks")}
          className={`relative min-h-[44px] px-4 py-2.5 text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap tabular-nums ${
            activeTab === "bookmarks"
              ? "text-[var(--accent)]"
              : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          }`}
        >
          Bookmarked Cases ({bookmarkedCases.length})
          {activeTab === "bookmarks" && (
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-[var(--accent)]"
            />
          )}
        </button>
      </div>

      {activeTab === "overview" ? (
        <div className="space-y-8">
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <p className="text-xs font-semibold tracking-wider uppercase text-[var(--ink-secondary)] mb-1">
                Single Choice
              </p>
              <h2 className="font-serif text-xl font-semibold text-[var(--ink-primary)] mb-4">
                MCQ Performance
              </h2>
              <div className="flex items-end justify-between mb-2">
                <span className="font-serif text-3xl font-semibold text-[var(--ink-primary)] tabular-nums">
                  {stats.mcq.accuracyPct}%
                </span>
                <span className="font-mono text-xs text-[var(--ink-secondary)] tabular-nums">
                  {stats.mcq.exact} right of {stats.mcq.solved} solved
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)] transition-transform duration-300 origin-left"
                  style={{
                    transform: `scaleX(${stats.mcq.accuracyPct / 100})`,
                  }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
              <p className="text-xs font-semibold tracking-wider uppercase text-[var(--ink-secondary)] mb-1">
                Multi-Select
              </p>
              <h2 className="font-serif text-xl font-semibold text-[var(--ink-primary)] mb-4">
                MSQ Performance
              </h2>
              <div className="flex items-end justify-between mb-2">
                <span className="font-serif text-3xl font-semibold text-[var(--ink-primary)] tabular-nums">
                  {stats.msq.accuracyPct}%
                </span>
                <span className="font-mono text-xs text-[var(--ink-secondary)] tabular-nums">
                  {stats.msq.exact} exact of {stats.msq.solved} solved
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                <div
                  style={{
                    backgroundColor: "var(--chip-real-ink)",
                    transform: `scaleX(${stats.msq.accuracyPct / 100})`,
                  }}
                  className="h-full transition-transform duration-300 origin-left"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-2 mb-6">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[var(--ink-primary)]">
                  Domain Mastery
                </h2>
                <p className="text-sm text-[var(--ink-secondary)] mt-1">
                  Exact-match accuracy across all eight business disciplines.
                </p>
              </div>
              <Link
                to="/explore"
                className="inline-flex items-center min-h-[44px] text-sm font-medium text-[var(--accent)] hover:underline"
              >
                Practice weak domains
              </Link>
            </div>

            <div className="space-y-4">
              {stats.domainMastery.map((row) => (
                <div key={row.domain} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <Link
                      to={`/explore?domain=${encodeURIComponent(row.domain)}`}
                      className="font-medium text-[var(--ink-primary)] hover:text-[var(--accent)] transition-colors duration-150"
                    >
                      {row.domain}
                    </Link>
                    <span className="font-mono text-xs text-[var(--ink-secondary)] tabular-nums">
                      {row.solvedCases}/{row.totalCases} solved ·{" "}
                      {row.solvedCases === 0
                        ? "Not started"
                        : `${row.accuracyPct}% exact`}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--accent)] transition-transform duration-300 origin-left"
                      style={{
                        transform: `scaleX(${
                          row.solvedCases === 0 ? 0 : row.accuracyPct / 100
                        })`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div>
          {bookmarkedCases.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {bookmarkedCases.map((item, idx) => (
                <CasePreviewCard
                  key={item.id}
                  item={item}
                  compact
                  staggerIndex={idx < 6 ? idx : undefined}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
              <h2 className="font-serif text-2xl font-semibold text-[var(--ink-primary)]">
                No bookmarked cases yet
              </h2>
              <p className="mt-2.5 text-sm text-[var(--ink-secondary)] max-w-md mx-auto">
                Save any scenario while reading or browsing to build a personal
                review list before interviews or board discussions.
              </p>
              <Link
                to="/explore"
                style={{
                  backgroundColor: "var(--accent)",
                  color: "var(--accent-ink)",
                }}
                className="mt-6 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-medium transition-opacity hover:opacity-92"
              >
                Browse Cases
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
