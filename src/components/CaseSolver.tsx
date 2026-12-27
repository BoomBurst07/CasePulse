import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpenCheck,
  Bookmark,
  Building2,
  Check,
  CheckCircle2,
  CheckSquare,
  Compass,
  RotateCcw,
  Square,
  XCircle,
} from "lucide-react";
import type { CaseItem, OptionId } from "../types/case";
import { useProgress } from "../context/ProgressContext";
import { evaluateSubmission, formatPublishedDate } from "../utils/caseLogic";
import { CaseChips } from "./CaseChips";

interface CaseSolverProps {
  item: CaseItem;
  enableKeyboardShortcuts?: boolean;
  showBookmarkButton?: boolean;
  onSolved?: (isExactMatch: boolean) => void;
  headingLevel?: "h1" | "h2" | "h3";
  footerSlot?: React.ReactNode;
}

export function CaseSolver({
  item,
  enableKeyboardShortcuts = false,
  showBookmarkButton = true,
  onSolved,
  headingLevel = "h1",
  footerSlot,
}: CaseSolverProps) {
  const { progress, recordAttempt, isBookmarked, toggleBookmark } =
    useProgress();
  const savedRecord = progress.solvedById[item.id];
  const bookmarked = isBookmarked(item.id);

  const [selectedIds, setSelectedIds] = useState<OptionId[]>(
    () => savedRecord?.selectedOptionIds ?? []
  );
  const [isSubmitted, setIsSubmitted] = useState<boolean>(() =>
    Boolean(savedRecord)
  );
  const [drawerOpen, setDrawerOpen] = useState<boolean>(() =>
    Boolean(savedRecord)
  );

  // Sync cleanly when navigating between cases
  useEffect(() => {
    const existing = progress.solvedById[item.id];
    const submitted = Boolean(existing);
    setSelectedIds(existing?.selectedOptionIds ?? []);
    setIsSubmitted(submitted);
    setDrawerOpen(submitted);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id]);

  // Trigger smooth frame-synced drawer reveal when newly submitted
  useEffect(() => {
    if (!isSubmitted) {
      setDrawerOpen(false);
      return;
    }
    const raf = requestAnimationFrame(() => setDrawerOpen(true));
    return () => cancelAnimationFrame(raf);
  }, [isSubmitted]);

  const toggleOption = useCallback(
    (optionId: OptionId) => {
      if (isSubmitted) return;
      if (item.format === "MCQ") {
        setSelectedIds([optionId]);
      } else {
        setSelectedIds((prev) =>
          prev.includes(optionId)
            ? prev.filter((id) => id !== optionId)
            : [...prev, optionId]
        );
      }
    },
    [isSubmitted, item.format]
  );

  const handleSubmit = useCallback(() => {
    if (isSubmitted || selectedIds.length === 0) return;
    const record = recordAttempt(item, selectedIds);
    setIsSubmitted(true);
    onSolved?.(record.isExactMatch);
  }, [isSubmitted, selectedIds, recordAttempt, item, onSolved]);

  const handleRetry = useCallback(() => {
    setDrawerOpen(false);
    setSelectedIds([]);
    setIsSubmitted(false);
  }, []);

  // Keyboard shortcuts: 1-5 or A-E to toggle options, Enter to submit
  useEffect(() => {
    if (!enableKeyboardShortcuts) return;

    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (!isSubmitted) {
        if (/^[1-5]$/.test(event.key)) {
          const idx = Number(event.key) - 1;
          if (idx >= 0 && idx < item.options.length) {
            event.preventDefault();
            toggleOption(item.options[idx].id);
            return;
          }
        }

        const upperKey = event.key.toUpperCase();
        if (/^[A-E]$/.test(upperKey)) {
          const match = item.options.find((opt) => opt.id === upperKey);
          if (match) {
            event.preventDefault();
            toggleOption(match.id);
            return;
          }
        }
      }

      if (
        event.key === "Enter" &&
        !isSubmitted &&
        selectedIds.length > 0 &&
        target?.tagName !== "A" &&
        target?.tagName !== "BUTTON"
      ) {
        event.preventDefault();
        handleSubmit();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    enableKeyboardShortcuts,
    item.options,
    isSubmitted,
    selectedIds.length,
    toggleOption,
    handleSubmit,
  ]);

  const evaluation = isSubmitted
    ? evaluateSubmission(item, selectedIds)
    : null;
  const correctSet = new Set(item.correctOptionIds);
  const HeadingTag = headingLevel;
  const lastLetter = item.options[item.options.length - 1]?.id ?? "D";

  return (
    <article className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] rounded-2xl p-5 sm:p-8 lg:p-10 transition-colors duration-200">
      {/* Editorial Meta Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-[var(--ink-secondary)]">
          <span className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums whitespace-nowrap">
            {item.id}
          </span>
          <span className="inline-flex items-center gap-2 whitespace-nowrap font-medium text-[var(--accent)]">
            <span aria-hidden="true" className="opacity-40 text-[var(--ink-secondary)] font-normal">
              ·
            </span>
            <span>
              {item.format === "MCQ"
                ? "Single Choice • Pick 1"
                : "Multi-Select • Pick all that apply"}
            </span>
          </span>
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <span>{item.difficulty}</span>
          </span>
          <span className="inline-flex items-center gap-2 whitespace-nowrap tabular-nums">
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <span>{formatPublishedDate(item.publishedDate)}</span>
          </span>
        </div>

        {showBookmarkButton && (
          <button
            type="button"
            onClick={() => toggleBookmark(item.id)}
            aria-pressed={bookmarked}
            className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
              bookmarked
                ? "border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]"
            }`}
          >
            <Bookmark
              className="w-4 h-4"
              fill={bookmarked ? "currentColor" : "none"}
              aria-hidden="true"
            />
            <span>{bookmarked ? "Saved" : "Bookmark"}</span>
          </button>
        )}
      </div>

      {/* Focused Editorial Reading Column (62-68ch measure) */}
      <div className="max-w-[66ch]">
        <HeadingTag className="mt-6 font-serif text-2xl sm:text-[32px] font-semibold leading-[1.15] tracking-tight text-[var(--ink-primary)]">
          {item.title}
        </HeadingTag>

        <p className="mt-4 text-[15px] sm:text-base leading-[1.78] text-[var(--ink-primary)]/88">
          {item.scenario}
        </p>

        {/* Mandatory 3 clickable chips underneath the prompt text */}
        <CaseChips item={item} className="mt-6" />
      </div>

      {/* Tactile Answer Options */}
      <fieldset className="mt-8" disabled={isSubmitted}>
        <legend className="text-xs font-semibold tracking-wider uppercase text-[var(--ink-secondary)] mb-3.5 flex flex-wrap items-center justify-between gap-2 w-full">
          <span>
            {item.format === "MCQ"
              ? "Select the single best decision"
              : "Select all options that apply"}
          </span>
          {enableKeyboardShortcuts && !isSubmitted && (
            <span className="font-mono font-normal normal-case tracking-normal text-[11px] text-[var(--ink-muted)] tabular-nums">
              Keys 1–{item.options.length} or A–{lastLetter} · Enter to submit
            </span>
          )}
        </legend>

        <div className="space-y-2.5">
          {item.options.map((opt, index) => {
            const isSelected = selectedIds.includes(opt.id);
            const isCorrect = correctSet.has(opt.id);

            let rowStyle: React.CSSProperties = {
              backgroundColor: "var(--bg-canvas)",
              borderColor: "var(--border-subtle)",
            };
            if (!isSubmitted && isSelected) {
              rowStyle = {
                backgroundColor: "var(--accent-soft)",
                borderColor: "var(--accent)",
              };
            } else if (isSubmitted && isCorrect) {
              rowStyle = {
                backgroundColor: "var(--success-bg)",
                borderColor: "var(--success-border)",
              };
            } else if (isSubmitted && isSelected && !isCorrect) {
              rowStyle = {
                backgroundColor: "var(--danger-bg)",
                borderColor: "var(--danger-border)",
              };
            }

            return (
              <button
                key={opt.id}
                type="button"
                role={item.format === "MCQ" ? "radio" : "checkbox"}
                aria-checked={isSelected}
                onClick={() => toggleOption(opt.id)}
                disabled={isSubmitted}
                style={rowStyle}
                className={`group w-full text-left flex items-start gap-3.5 min-h-[54px] px-4 py-3.5 rounded-xl border transition-[background-color,border-color,transform] duration-150 ${
                  isSubmitted
                    ? "cursor-default"
                    : "cursor-pointer hover:border-[var(--border-strong)] active:scale-[0.996]"
                }`}
              >
                <span className="mt-0.5 shrink-0 flex items-center justify-center w-6 h-6">
                  {item.format === "MCQ" ? (
                    <span
                      style={
                        isSelected
                          ? {
                              backgroundColor:
                                isSubmitted && !isCorrect
                                  ? "var(--danger-ink)"
                                  : "var(--accent)",
                              borderColor:
                                isSubmitted && !isCorrect
                                  ? "var(--danger-ink)"
                                  : "var(--accent)",
                              color: "var(--accent-ink)",
                            }
                          : isSubmitted && isCorrect
                          ? {
                              borderColor: "var(--success-ink)",
                              color: "var(--success-ink)",
                            }
                          : { borderColor: "var(--border-strong)" }
                      }
                      className="w-5 h-5 rounded-full border flex items-center justify-center transition-colors duration-150"
                    >
                      {(isSelected || (isSubmitted && isCorrect)) && (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </span>
                  ) : isSelected ? (
                    <CheckSquare
                      style={{
                        color:
                          isSubmitted && !isCorrect
                            ? "var(--danger-ink)"
                            : "var(--accent)",
                      }}
                      className="w-5 h-5"
                      aria-hidden="true"
                    />
                  ) : (
                    <Square
                      style={{
                        color:
                          isSubmitted && isCorrect
                            ? "var(--success-ink)"
                            : "var(--ink-muted)",
                      }}
                      className="w-5 h-5"
                      aria-hidden="true"
                    />
                  )}
                </span>

                <span className="flex-1 min-w-0">
                  <span className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[var(--ink-muted)] shrink-0 tabular-nums">
                      {opt.id}
                    </span>
                    <span className="text-[15px] leading-snug text-[var(--ink-primary)]">
                      {opt.text}
                    </span>
                  </span>

                  {isSubmitted && (
                    <span className="mt-2 inline-flex flex-wrap items-center gap-x-2 text-xs font-medium">
                      {isCorrect && isSelected && (
                        <span
                          style={{ color: "var(--success-ink)" }}
                          className="inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Correct choice
                        </span>
                      )}
                      {isCorrect && !isSelected && (
                        <span
                          style={{ color: "var(--success-ink)" }}
                          className="inline-flex items-center gap-1"
                        >
                          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          Missed right answer
                        </span>
                      )}
                      {!isCorrect && isSelected && (
                        <span
                          style={{ color: "var(--danger-ink)" }}
                          className="inline-flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          Trap chosen
                        </span>
                      )}
                    </span>
                  )}
                </span>

                <span
                  aria-hidden="true"
                  className="hidden sm:inline-flex items-center justify-center w-6 h-6 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-mono text-[11px] text-[var(--ink-muted)] shrink-0 tabular-nums"
                >
                  {index + 1}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Sticky Bottom Action Bar on Mobile / Inline on Desktop */}
      <div className="sticky bottom-14 md:static z-20 -mx-5 sm:-mx-8 md:mx-0 px-5 sm:px-8 md:px-0 py-2.5 md:py-0 mt-6 border-t border-[var(--border-subtle)] md:border-t-0 bg-[var(--bg-surface)] md:bg-transparent flex flex-wrap items-center justify-between gap-3">
        {!isSubmitted ? (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={selectedIds.length === 0}
            style={
              selectedIds.length === 0
                ? {
                    backgroundColor: "var(--bg-elevated)",
                    color: "var(--ink-secondary)",
                    borderColor: "var(--border-subtle)",
                  }
                : {
                    backgroundColor: "var(--accent)",
                    color: "var(--accent-ink)",
                    borderColor: "var(--accent)",
                  }
            }
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg border disabled:cursor-not-allowed text-sm font-medium transition-[background-color,color,border-color,opacity,transform] duration-150 hover:opacity-92 active:scale-[0.985] cursor-pointer"
          >
            <span>Submit Answer</span>
            {item.format === "MSQ" && selectedIds.length > 0 && (
              <span className="font-mono text-xs opacity-90 tabular-nums">
                ({selectedIds.length})
              </span>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border border-[var(--border-subtle)] text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] text-sm font-medium transition-colors duration-150 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Try Again</span>
          </button>
        )}

        {footerSlot}
      </div>

      {/* Smooth Animated Executive Debrief Drawer (Zero Layout Thrash) */}
      <div
        className="editorial-drawer"
        data-open={drawerOpen && isSubmitted && Boolean(evaluation)}
        aria-hidden={!isSubmitted}
      >
        <div className="editorial-drawer-inner">
          {isSubmitted && evaluation && (
            <section
              aria-label="Executive Debrief"
              className="mt-8 pt-8 border-t border-[var(--border-subtle)] space-y-6"
            >
              {/* Result Feedback Banner */}
              <div
                style={{
                  backgroundColor: evaluation.isExactMatch
                    ? "var(--success-bg)"
                    : "var(--warn-bg)",
                  borderColor: evaluation.isExactMatch
                    ? "var(--success-border)"
                    : "var(--warn-border)",
                }}
                className="rounded-xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  {evaluation.isExactMatch ? (
                    <CheckCircle2
                      style={{ color: "var(--success-ink)" }}
                      className="w-5 h-5 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertCircle
                      style={{ color: "var(--warn-ink)" }}
                      className="w-5 h-5 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <h3
                      style={{
                        color: evaluation.isExactMatch
                          ? "var(--success-ink)"
                          : "var(--warn-ink)",
                      }}
                      className="font-serif text-xl font-semibold"
                    >
                      {evaluation.feedbackHeadline}
                    </h3>
                    <p
                      style={{
                        color: evaluation.isExactMatch
                          ? "var(--success-ink)"
                          : "var(--warn-ink)",
                      }}
                      className="mt-1 text-sm opacity-90 tabular-nums"
                    >
                      {evaluation.feedbackSummary}
                    </p>
                  </div>
                </div>

                <div className="text-xs font-mono text-[var(--ink-secondary)] shrink-0 tabular-nums">
                  Answer key: {item.correctOptionIds.join(", ")}
                </div>
              </div>

              {/* Rationale Hierarchy */}
              <div className="space-y-3 max-w-[66ch]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[var(--ink-secondary)]">
                    <BookOpenCheck
                      className="w-4 h-4 text-[var(--accent)]"
                      aria-hidden="true"
                    />
                    <span>Executive Debrief</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--ink-primary)]">
                    <Compass
                      className="w-3.5 h-3.5 text-[var(--accent)]"
                      aria-hidden="true"
                    />
                    <span>{item.keyFramework}</span>
                  </span>
                </div>

                <h4 className="font-serif text-xl font-semibold text-[var(--ink-primary)]">
                  Why the Right Decision Wins
                </h4>
                <p className="text-[15px] leading-[1.78] text-[var(--ink-primary)]/90">
                  {item.executiveDebrief}
                </p>
              </div>

              {/* What Actually Happened Callout (Real-World Cases only) */}
              {item.questionType === "Real-World Case" &&
                item.companyContext && (
                  <div
                    style={{
                      backgroundColor: "var(--chip-real-bg)",
                      borderColor: "var(--chip-real-border)",
                    }}
                    className="rounded-xl border p-5 sm:p-6 max-w-[66ch]"
                  >
                    <div
                      style={{ color: "var(--chip-real-ink)" }}
                      className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase mb-2"
                    >
                      <Building2 className="w-4 h-4" aria-hidden="true" />
                      <span>What Actually Happened</span>
                    </div>
                    <p
                      style={{ color: "var(--chip-real-ink)" }}
                      className="text-sm sm:text-[15px] leading-relaxed"
                    >
                      {item.companyContext}
                    </p>
                  </div>
                )}

              {/* Option-by-Option Breakdown */}
              <div>
                <h4 className="font-serif text-lg font-semibold text-[var(--ink-primary)] mb-3">
                  Option-by-Option Breakdown
                </h4>
                <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-xl overflow-hidden bg-[var(--bg-canvas)]/70">
                  {item.options.map((opt) => {
                    const isCorrect = correctSet.has(opt.id);
                    const isSelected = selectedIds.includes(opt.id);
                    return (
                      <div key={opt.id} className="p-4 sm:p-5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1.5">
                          <span className="font-mono text-xs font-semibold text-[var(--ink-secondary)] tabular-nums">
                            Option {opt.id}
                          </span>
                          <span aria-hidden="true" className="opacity-40">
                            ·
                          </span>
                          <span
                            style={{
                              color: isCorrect
                                ? "var(--success-ink)"
                                : "var(--danger-ink)",
                            }}
                            className="text-xs font-semibold"
                          >
                            {isCorrect
                              ? item.format === "MCQ"
                                ? "Right Answer"
                                : "Right Lever"
                              : "Common Trap"}
                          </span>
                          {isSelected && (
                            <>
                              <span aria-hidden="true" className="opacity-40">
                                ·
                              </span>
                              <span className="text-xs font-medium text-[var(--ink-secondary)]">
                                Your selection
                              </span>
                            </>
                          )}
                        </div>
                        <p className="text-sm font-medium text-[var(--ink-primary)] mb-1.5">
                          {opt.text}
                        </p>
                        <p className="text-sm leading-relaxed text-[var(--ink-secondary)] max-w-[66ch]">
                          {opt.trapExplanation}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
