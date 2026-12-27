import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  BookOpenCheck,
  Bookmark,
  Building2,
  CheckCircle2,
  Compass,
  RotateCcw,
  XCircle,
} from "lucide-react";
import type { CaseItem, OptionId } from "../types/case";
import { useProgress } from "../context/ProgressContext";
import { evaluateSubmission, formatPublishedDate } from "../utils/caseLogic";
import { CaseChips } from "./CaseChips";
import {
  EDITORIAL_EASE,
  EDITORIAL_SPRING,
  StaggerGroup,
  StaggerItem,
} from "./MotionPrimitives";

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
  const reduced = useReducedMotion();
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
  // Tracks fresh submissions so returning to an already-solved case never replays shake/pulse
  const [feedbackPulseKey, setFeedbackPulseKey] = useState<number>(0);

  // Sync cleanly when item.id changes (in case consumer doesn't pass key={item.id})
  const prevIdRef = useRef(item.id);
  useEffect(() => {
    if (prevIdRef.current === item.id) return;
    prevIdRef.current = item.id;
    const existing = progress.solvedById[item.id];
    setSelectedIds(existing?.selectedOptionIds ?? []);
    setIsSubmitted(Boolean(existing));
    setFeedbackPulseKey(0);
  }, [item.id, progress.solvedById]);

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
    setFeedbackPulseKey((k) => k + 1);
    onSolved?.(record.isExactMatch);
  }, [isSubmitted, selectedIds, recordAttempt, item, onSolved]);

  const handleRetry = useCallback(() => {
    setSelectedIds([]);
    setIsSubmitted(false);
    setFeedbackPulseKey(0);
  }, []);

  // Stable keydown subscription via ref (avoids re-subscribing on every selection change)
  const keyStateRef = useRef({
    item,
    isSubmitted,
    selectedCount: selectedIds.length,
    toggleOption,
    handleSubmit,
  });
  keyStateRef.current = {
    item,
    isSubmitted,
    selectedCount: selectedIds.length,
    toggleOption,
    handleSubmit,
  };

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

      const state = keyStateRef.current;

      if (!state.isSubmitted) {
        if (/^[1-5]$/.test(event.key)) {
          const idx = Number(event.key) - 1;
          if (idx >= 0 && idx < state.item.options.length) {
            event.preventDefault();
            state.toggleOption(state.item.options[idx].id);
            return;
          }
        }

        const upperKey = event.key.toUpperCase();
        if (/^[A-E]$/.test(upperKey)) {
          const match = state.item.options.find((opt) => opt.id === upperKey);
          if (match) {
            event.preventDefault();
            state.toggleOption(match.id);
            return;
          }
        }
      }

      if (
        event.key === "Enter" &&
        !state.isSubmitted &&
        state.selectedCount > 0 &&
        target?.tagName !== "A" &&
        target?.tagName !== "BUTTON"
      ) {
        event.preventDefault();
        state.handleSubmit();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enableKeyboardShortcuts]);

  const evaluation = useMemo(
    () => (isSubmitted ? evaluateSubmission(item, selectedIds) : null),
    [isSubmitted, item, selectedIds]
  );

  const correctSet = useMemo(
    () => new Set(item.correctOptionIds),
    [item.correctOptionIds]
  );

  const HeadingTag = headingLevel;
  const lastLetter = item.options[item.options.length - 1]?.id ?? "D";
  const formatClasses =
    item.format === "MCQ"
      ? "bg-format-mcq-bg text-format-mcq-ink border-format-mcq-border"
      : "bg-format-msq-bg text-format-msq-ink border-format-msq-border";

  const isPartialMatch =
    Boolean(evaluation) &&
    !evaluation!.isExactMatch &&
    evaluation!.correctChosenCount > 0;

  const feedbackAnimate =
    reduced || feedbackPulseKey === 0 || !evaluation
      ? undefined
      : evaluation.isExactMatch
      ? { scale: [1, 1.01, 1] }
      : isPartialMatch
      ? { opacity: [0.85, 1] }
      : { x: [0, -6, 6, -4, 4, 0] };

  return (
    <article className="border border-border-subtle bg-elevated rounded-2xl p-5 sm:p-8 lg:p-10 transition-colors duration-200">
      {/* Editorial Meta Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-border-subtle">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-ink-muted">
          <span className="font-mono font-semibold text-ink-primary tabular-nums whitespace-nowrap">
            {item.id}
          </span>

          <span
            className={`inline-flex items-center px-2 py-0.5 rounded border font-medium leading-none whitespace-nowrap ${formatClasses}`}
          >
            {item.format === "MCQ"
              ? "Single Choice · Pick 1"
              : "Multi-Select · Pick all that apply"}
          </span>

          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span>{item.difficulty}</span>
          </span>

          <span className="inline-flex items-center gap-2 whitespace-nowrap tabular-nums">
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span>{formatPublishedDate(item.publishedDate)}</span>
          </span>
        </div>

        {showBookmarkButton && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.12, ease: EDITORIAL_EASE }}
            onClick={() => toggleBookmark(item.id)}
            aria-pressed={bookmarked}
            className={`inline-flex items-center gap-1.5 min-h-[44px] md:min-h-[36px] px-3 rounded-lg border text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
              bookmarked
                ? "border-accent/40 bg-accent-soft text-accent"
                : "border-border-subtle text-ink-secondary hover:text-ink-primary hover:bg-subtle"
            }`}
          >
            <Bookmark
              className="w-4 h-4"
              strokeWidth={1.75}
              fill={bookmarked ? "currentColor" : "none"}
              aria-hidden="true"
            />
            <span>{bookmarked ? "Saved" : "Bookmark"}</span>
          </motion.button>
        )}
      </div>

      {/* Editorial Print-Comfort Reading Block */}
      <div className="max-w-3xl">
        <HeadingTag className="mt-6 type-h2 font-semibold text-ink-primary">
          {item.title}
        </HeadingTag>

        <p className="mt-4 text-[15.5px] sm:text-[17px] leading-[1.78] text-ink-primary/90 case-scenario">
          {item.scenario}
        </p>

        {/* Mandatory 3 clickable chips + parent/company pills */}
        <CaseChips item={item} className="mt-6" />
      </div>

      {/* Crisp Hairline-Ruled Answer Options Ledger */}
      <fieldset className="mt-9" disabled={isSubmitted}>
        <legend className="text-xs font-semibold tracking-wider uppercase text-ink-muted mb-3 flex flex-wrap items-center justify-between gap-2 w-full">
          <span>
            {item.format === "MCQ"
              ? "Select the single best decision"
              : "Select all options that apply"}
          </span>
          {enableKeyboardShortcuts && !isSubmitted && (
            <span className="hidden [@media(hover:hover)]:inline-flex items-center gap-1.5 font-mono font-normal normal-case tracking-normal text-[11px] text-ink-muted tabular-nums">
              <span>Keys 1–{item.options.length} or A–{lastLetter}</span>
              <span aria-hidden="true" className="opacity-45">
                ·
              </span>
              <span>Enter to submit</span>
            </span>
          )}
        </legend>

        <div className="border border-border-subtle rounded-xl divide-y divide-border-subtle overflow-hidden bg-canvas/40">
          {item.options.map((opt, index) => {
            const isSelected = selectedIds.includes(opt.id);
            const isCorrect = correctSet.has(opt.id);

            let rowBgClasses =
              "bg-transparent hover:bg-subtle/65 transition-colors duration-150";
            let keycapClasses =
              "bg-elevated border-border-strong/70 text-ink-secondary";
            let indicatorBorderClasses = "border-border-strong bg-elevated";
            let leftRailClass = "bg-transparent";

            if (!isSubmitted && isSelected) {
              rowBgClasses = "bg-accent-soft";
              keycapClasses = "bg-accent border-accent text-accent-ink";
              indicatorBorderClasses = "border-accent bg-accent text-accent-ink";
              leftRailClass = "bg-accent";
            } else if (isSubmitted && isCorrect) {
              rowBgClasses = "bg-success-bg";
              keycapClasses =
                "bg-success-ink border-success-ink text-elevated";
              indicatorBorderClasses =
                "border-success-ink bg-success-ink text-elevated";
              leftRailClass = "bg-success-ink";
            } else if (isSubmitted && isSelected && !isCorrect) {
              rowBgClasses = "bg-danger-bg";
              keycapClasses = "bg-danger-ink border-danger-ink text-elevated";
              indicatorBorderClasses =
                "border-danger-ink bg-danger-ink text-elevated";
              leftRailClass = "bg-danger-ink";
            }

            const showCheck =
              item.format === "MSQ"
                ? isSelected || (isSubmitted && isCorrect)
                : isSelected || (isSubmitted && isCorrect);

            return (
              <motion.button
                key={opt.id}
                type="button"
                role={item.format === "MCQ" ? "radio" : "checkbox"}
                aria-checked={isSelected}
                onClick={() => toggleOption(opt.id)}
                disabled={isSubmitted}
                whileTap={isSubmitted ? undefined : { scale: 0.996 }}
                transition={{ duration: 0.1, ease: EDITORIAL_EASE }}
                className={`relative group w-full text-left flex items-start gap-3.5 min-h-[60px] px-4 sm:px-5 py-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
                  isSubmitted ? "cursor-default" : "cursor-pointer"
                } ${rowBgClasses}`}
              >
                {/* Crisp left-edge selection rail */}
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{
                    scaleY:
                      (!isSubmitted && isSelected) ||
                      (isSubmitted && (isCorrect || isSelected))
                        ? 1
                        : 0,
                  }}
                  transition={EDITORIAL_SPRING}
                  className={`absolute left-0 top-0 bottom-0 w-[3px] origin-center ${leftRailClass}`}
                />

                {/* Distinct Letter Keycap (A-E) */}
                <span
                  aria-hidden="true"
                  className={`mt-0.5 inline-flex items-center justify-center w-7 h-7 rounded-md border font-mono text-xs font-semibold shrink-0 tabular-nums transition-colors duration-150 ${keycapClasses}`}
                >
                  {opt.id}
                </span>

                {/* Option Copy + Post-Submit Status */}
                <span className="flex-1 min-w-0 pt-0.5">
                  <span className="block text-[15px] leading-snug text-ink-primary">
                    {opt.text}
                  </span>

                  {isSubmitted && (
                    <span className="mt-2 inline-flex flex-wrap items-center gap-x-2 text-xs font-medium">
                      {isCorrect && isSelected && (
                        <span className="inline-flex items-center gap-1 text-success-ink">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          Correct choice
                        </span>
                      )}
                      {isCorrect && !isSelected && (
                        <span className="inline-flex items-center gap-1 text-success-ink">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          Missed right answer
                        </span>
                      )}
                      {!isCorrect && isSelected && (
                        <span className="inline-flex items-center gap-1 text-danger-ink">
                          <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          Trap chosen
                        </span>
                      )}
                    </span>
                  )}
                </span>

                {/* Animated Checkbox / Radio Selection Indicator */}
                <span className="mt-1 shrink-0 flex items-center gap-2">
                  {!isSubmitted && enableKeyboardShortcuts && (
                    <kbd
                      aria-hidden="true"
                      className="hidden [@media(hover:hover)]:inline-flex items-center justify-center w-5 h-5 rounded border border-border-subtle bg-elevated font-mono text-[10px] text-ink-muted tabular-nums"
                    >
                      {index + 1}
                    </kbd>
                  )}

                  <span
                    aria-hidden="true"
                    className={`w-5 h-5 border flex items-center justify-center transition-colors duration-150 ${
                      item.format === "MCQ" ? "rounded-full" : "rounded-[5px]"
                    } ${indicatorBorderClasses}`}
                  >
                    {item.format === "MSQ" ? (
                      <svg
                        viewBox="0 0 24 24"
                        className="w-3.5 h-3.5 fill-none stroke-current"
                        strokeWidth={3}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <motion.path
                          d="M5 12.5l4.2 4.2L19 7"
                          initial={false}
                          animate={{
                            pathLength: showCheck ? 1 : 0,
                            opacity: showCheck ? 1 : 0,
                          }}
                          transition={{
                            duration: reduced ? 0 : 0.22,
                            ease: EDITORIAL_EASE,
                          }}
                        />
                      </svg>
                    ) : (
                      <motion.span
                        initial={false}
                        animate={{
                          scale: showCheck ? 1 : 0,
                          opacity: showCheck ? 1 : 0,
                        }}
                        transition={EDITORIAL_SPRING}
                        className="w-2 h-2 rounded-full bg-current"
                      />
                    )}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </fieldset>

      {/* Sticky Mobile Action Bar (safe-area cleared above fixed bottom nav) */}
      <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] md:static z-20 -mx-5 sm:-mx-8 md:mx-0 px-5 sm:px-8 md:px-0 py-3 md:py-0 mt-6 border-t border-border-subtle md:border-t-0 bg-elevated/95 backdrop-blur-md md:bg-transparent md:backdrop-blur-none flex flex-wrap items-center justify-between gap-3">
        {!isSubmitted ? (
          <motion.button
            type="button"
            whileTap={selectedIds.length === 0 ? undefined : { scale: 0.985 }}
            transition={{ duration: 0.12, ease: EDITORIAL_EASE }}
            onClick={handleSubmit}
            disabled={selectedIds.length === 0}
            className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg border text-sm font-medium transition-colors duration-150 ${
              selectedIds.length === 0
                ? "bg-subtle text-ink-muted border-border-subtle cursor-not-allowed"
                : "bg-accent hover:bg-accent-hover text-accent-ink border-accent cursor-pointer"
            }`}
          >
            <span>Submit Answer</span>
            {item.format === "MSQ" && selectedIds.length > 0 && (
              <span className="font-mono text-xs opacity-90 tabular-nums">
                ({selectedIds.length})
              </span>
            )}
            {enableKeyboardShortcuts && selectedIds.length > 0 && (
              <kbd
                aria-hidden="true"
                className="hidden [@media(hover:hover)]:inline-flex items-center px-1.5 py-0.5 rounded border border-accent-ink/30 font-mono text-[10px] leading-none opacity-85"
              >
                Enter
              </kbd>
            )}
          </motion.button>
        ) : (
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border border-border-subtle text-ink-primary hover:bg-subtle text-sm font-medium transition-colors duration-150 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Try Again</span>
          </button>
        )}

        {footerSlot}
      </div>

      {/* Executive Debrief Disclosure via AnimatePresence */}
      <AnimatePresence initial={false}>
        {isSubmitted && evaluation && (
          <motion.section
            key={`debrief-${item.id}`}
            aria-label="Executive Debrief"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
            className="mt-8 pt-8 border-t border-border-subtle space-y-7"
          >
            {/* Dignified Result Feedback Banner */}
            <motion.div
              key={`feedback-${feedbackPulseKey}`}
              animate={feedbackAnimate}
              transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
              role="status"
              aria-live="polite"
              className={`border-l-[3px] rounded-r-lg px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                evaluation.isExactMatch
                  ? "border-l-success-ink bg-success-bg"
                  : isPartialMatch
                  ? "border-l-warn-ink bg-warn-bg"
                  : "border-l-danger-ink bg-danger-bg"
              }`}
            >
              <div className="flex items-start gap-3">
                {evaluation.isExactMatch ? (
                  <CheckCircle2
                    className="w-5 h-5 mt-0.5 shrink-0 text-success-ink"
                    aria-hidden="true"
                  />
                ) : isPartialMatch ? (
                  <AlertCircle
                    className="w-5 h-5 mt-0.5 shrink-0 text-warn-ink"
                    aria-hidden="true"
                  />
                ) : (
                  <XCircle
                    className="w-5 h-5 mt-0.5 shrink-0 text-danger-ink"
                    aria-hidden="true"
                  />
                )}
                <div>
                  <h3
                    className={`font-serif text-xl font-semibold ${
                      evaluation.isExactMatch
                        ? "text-success-ink"
                        : isPartialMatch
                        ? "text-warn-ink"
                        : "text-danger-ink"
                    }`}
                  >
                    {evaluation.feedbackHeadline}
                  </h3>
                  <p
                    className={`mt-1 text-sm tabular-nums ${
                      evaluation.isExactMatch
                        ? "text-success-ink"
                        : isPartialMatch
                        ? "text-warn-ink"
                        : "text-danger-ink"
                    }`}
                  >
                    {evaluation.feedbackSummary}
                  </p>
                </div>
              </div>

              <div className="font-mono text-xs text-ink-secondary shrink-0 tabular-nums">
                Key: {item.correctOptionIds.join(", ")}
              </div>
            </motion.div>

            {/* Executive Debrief & Highlighted Key Framework */}
            <div className="space-y-3.5 max-w-3xl">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-ink-muted">
                  <BookOpenCheck
                    className="w-4 h-4 text-accent"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Executive Debrief</span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-subtle border border-border-strong/50 text-xs font-semibold text-ink-primary">
                  <Compass
                    className="w-3.5 h-3.5 text-accent shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{item.keyFramework}</span>
                </span>
              </div>

              <h4 className="type-h3 font-semibold text-ink-primary">
                Why the Right Decision Wins
              </h4>
              <p className="text-[15.5px] leading-[1.78] text-ink-primary/90 case-scenario">
                {item.executiveDebrief}
              </p>
            </div>

            {/* Editorial Left-Bordered "What Actually Happened" Callout (Real-World Cases) */}
            {item.questionType === "Real-World Case" && item.companyContext && (
              <aside className="border-l-[3px] border-l-chip-real-ink bg-chip-real-bg/65 rounded-r-lg pl-5 pr-5 py-4 max-w-3xl">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-chip-real-ink mb-2">
                  <Building2
                    className="w-4 h-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>What Actually Happened</span>
                </div>
                <p className="text-sm sm:text-[15px] leading-relaxed text-chip-real-ink">
                  {item.companyContext}
                </p>
              </aside>
            )}

            {/* Staggered Option-by-Option Trap Explanation Ledger */}
            <div>
              <h4 className="type-h3 font-semibold text-ink-primary mb-3">
                Option-by-Option Breakdown
              </h4>
              <StaggerGroup
                immediate
                stagger={0.04}
                className="border-y border-border-subtle divide-y divide-border-subtle"
              >
                {item.options.map((opt) => {
                  const isCorrect = correctSet.has(opt.id);
                  const isSelected = selectedIds.includes(opt.id);
                  return (
                    <StaggerItem key={opt.id} y={6} duration={0.28} className="py-4 sm:py-5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1.5">
                        <span className="font-mono text-xs font-semibold text-ink-primary tabular-nums">
                          {opt.id}
                        </span>
                        <span aria-hidden="true" className="text-ink-muted opacity-45">
                          ·
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            isCorrect ? "text-success-ink" : "text-danger-ink"
                          }`}
                        >
                          {isCorrect
                            ? item.format === "MCQ"
                              ? "Right Answer"
                              : "Right Lever"
                            : "Common Trap"}
                        </span>
                        {isSelected && (
                          <>
                            <span aria-hidden="true" className="text-ink-muted opacity-45">
                              ·
                            </span>
                            <span className="font-mono text-[11px] font-medium text-ink-muted">
                              Your selection
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-sm font-medium text-ink-primary mb-1.5">
                        {opt.text}
                      </p>
                      <p className="text-sm leading-relaxed text-ink-secondary max-w-3xl">
                        {opt.trapExplanation}
                      </p>
                    </StaggerItem>
                  );
                })}
              </StaggerGroup>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </article>
  );
}
