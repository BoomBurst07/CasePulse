import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bookmark, CheckCircle2, CircleAlert } from "lucide-react";
import type { CaseItem } from "../types/case";
import { useProgress } from "../context/ProgressContext";
import { extractCompanyLabel, formatPublishedDate } from "../utils/caseLogic";
import { CaseChips } from "./CaseChips";

interface CasePreviewCardProps {
  item: CaseItem;
  showScenarioSnippet?: boolean;
  compact?: boolean;
  staggerIndex?: number;
  activeValues?: {
    type?: string;
    domain?: string;
    profession?: string;
  };
}

export function CasePreviewCard({
  item,
  showScenarioSnippet = true,
  compact = true,
  staggerIndex,
  activeValues,
}: CasePreviewCardProps) {
  const { progress, isBookmarked, toggleBookmark } = useProgress();
  const solved = progress.solvedById[item.id];
  const bookmarked = isBookmarked(item.id);
  const companyLabel =
    item.questionType === "Real-World Case"
      ? extractCompanyLabel(item.companyContext)
      : "";

  const animationStyle =
    typeof staggerIndex === "number"
      ? ({ "--stagger-index": staggerIndex } as React.CSSProperties)
      : undefined;

  return (
    <article
      style={animationStyle}
      className={`flex flex-col border border-[var(--border-subtle)] bg-[var(--bg-surface)] rounded-xl p-5 sm:p-6 transition-colors duration-150 hover:border-[var(--border-strong)] ${
        typeof staggerIndex === "number" ? "card-stagger" : ""
      }`}
    >
      {/* Clean unboxed editorial metadata line */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--ink-secondary)]">
          <span className="font-mono font-medium text-[var(--ink-primary)] tabular-nums">
            {item.id}
          </span>
          <span className="inline-flex items-center gap-2 whitespace-nowrap tabular-nums">
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span>{formatPublishedDate(item.publishedDate)}</span>
          </span>
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span>{item.format === "MCQ" ? "Single Choice" : "Multi-Select"}</span>
          </span>
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span>{item.difficulty}</span>
          </span>
          {solved && (
            <span
              style={{
                color: solved.isExactMatch
                  ? "var(--success-ink)"
                  : "var(--warn-ink)",
              }}
              className="inline-flex items-center gap-1 font-medium whitespace-nowrap"
            >
              <span aria-hidden="true" className="opacity-45 text-[var(--ink-secondary)] font-normal">
                ·
              </span>
              {solved.isExactMatch ? (
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <CircleAlert className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{solved.isExactMatch ? "Solved" : "Reviewed"}</span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleBookmark(item.id)}
          aria-label={
            bookmarked
              ? `Remove bookmark for ${item.title}`
              : `Bookmark ${item.title}`
          }
          aria-pressed={bookmarked}
          className={`inline-flex items-center justify-center w-11 h-11 -mr-2 -mt-2 rounded-lg shrink-0 transition-colors duration-150 cursor-pointer ${
            bookmarked
              ? "text-[var(--accent)] bg-[var(--accent-soft)]"
              : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]"
          }`}
        >
          <Bookmark
            className="w-[18px] h-[18px]"
            fill={bookmarked ? "currentColor" : "none"}
          />
        </button>
      </div>

      {/* Title */}
      <h3 className="font-serif text-xl sm:text-[22px] font-semibold leading-snug text-[var(--ink-primary)]">
        <Link
          to={`/case/${encodeURIComponent(item.id)}`}
          className="hover:text-[var(--accent)] transition-colors duration-150 rounded"
        >
          {item.title}
        </Link>
      </h3>

      {/* Optional subtle context kicker for Real-World / Nuanced cards when compact */}
      {compact && (companyLabel || item.evolvesFromId) && (
        <p className="mt-1.5 text-xs font-mono text-[var(--ink-muted)] tabular-nums">
          {companyLabel || `Follows ${item.evolvesFromId}`}
        </p>
      )}

      {/* Scenario excerpt */}
      {showScenarioSnippet && (
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)] line-clamp-3">
          {item.scenario}
        </p>
      )}

      {/* Semantic chips (compact by default on cards so they stay scannable) */}
      <CaseChips
        item={item}
        compact={compact}
        activeValues={activeValues}
        className="mt-5"
      />

      {/* Quiet bottom read action */}
      <div className="mt-auto pt-4">
        <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4">
          <span className="text-xs text-[var(--ink-secondary)] truncate">
            {item.keyFramework}
          </span>
          <Link
            to={`/case/${encodeURIComponent(item.id)}`}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 -mr-2 rounded-lg text-sm font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)] whitespace-nowrap shrink-0 transition-colors duration-150"
          >
            <span>{solved ? "Review" : "Solve"}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
