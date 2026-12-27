import React, { memo } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  CircleAlert,
} from "lucide-react";
import type { CaseItem } from "../types/case";
import { useProgress } from "../context/ProgressContext";
import { extractCompanyLabel, formatPublishedDate } from "../utils/caseLogic";
import { CaseChips } from "./CaseChips";
import { EDITORIAL_EASE } from "./MotionPrimitives";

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

export const CasePreviewCard = memo(function CasePreviewCard({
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

  const formatClasses =
    item.format === "MCQ"
      ? "bg-format-mcq-bg text-format-mcq-ink border-format-mcq-border"
      : "bg-format-msq-bg text-format-msq-ink border-format-msq-border";

  const animationStyle =
    typeof staggerIndex === "number"
      ? ({ "--stagger-index": staggerIndex } as React.CSSProperties)
      : undefined;

  return (
    <article
      style={animationStyle}
      className={`group flex flex-col border border-border-subtle bg-elevated rounded-xl p-5 sm:p-6 transition-colors duration-200 md:hover:border-border-strong ${
        typeof staggerIndex === "number" ? "card-stagger" : ""
      }`}
    >
      {/* Top Dossier Metadata Rail */}
      <div className="flex items-start justify-between gap-2 pb-3 border-b border-border-subtle/70">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-ink-muted min-w-0">
          <span className="font-mono font-semibold text-ink-primary tabular-nums whitespace-nowrap">
            {item.id}
          </span>

          <span
            className={`inline-flex items-center px-1.5 py-0.5 rounded border font-mono text-[10px] font-semibold tracking-wide leading-none whitespace-nowrap ${formatClasses}`}
          >
            {item.format}
          </span>

          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span>{item.difficulty}</span>
          </span>

          <span className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums">
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span>{formatPublishedDate(item.publishedDate)}</span>
          </span>

          {solved && (
            <span
              className={`inline-flex items-center gap-1 font-medium whitespace-nowrap ${
                solved.isExactMatch ? "text-success-ink" : "text-warn-ink"
              }`}
            >
              <span aria-hidden="true" className="opacity-45 text-ink-muted font-normal">
                ·
              </span>
              {solved.isExactMatch ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <CircleAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{solved.isExactMatch ? "Solved" : "Reviewed"}</span>
            </span>
          )}
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          transition={{ duration: 0.12, ease: EDITORIAL_EASE }}
          onClick={() => toggleBookmark(item.id)}
          aria-label={
            bookmarked
              ? `Remove bookmark for ${item.title}`
              : `Bookmark ${item.title}`
          }
          aria-pressed={bookmarked}
          className={`inline-flex items-center justify-center w-11 h-11 -mr-2.5 -mt-2.5 rounded-lg shrink-0 transition-colors duration-150 cursor-pointer ${
            bookmarked
              ? "text-accent bg-accent-soft"
              : "text-ink-muted hover:text-ink-primary hover:bg-subtle"
          }`}
        >
          <Bookmark
            className="w-[18px] h-[18px]"
            strokeWidth={1.75}
            fill={bookmarked ? "currentColor" : "none"}
            aria-hidden="true"
          />
        </motion.button>
      </div>

      {/* Balanced Editorial Headline */}
      <h3 className="mt-4 type-h3 font-semibold text-ink-primary">
        <Link
          to={`/case/${encodeURIComponent(item.id)}`}
          className="hover:text-accent transition-colors duration-150 rounded"
        >
          {item.title}
        </Link>
      </h3>

      {/* Subtle lineage / company context line (clickable for Nuanced Takes) */}
      {compact && item.questionType === "Nuanced Take" && item.evolvesFromId && (
        <Link
          to={`/case/${encodeURIComponent(item.evolvesFromId)}`}
          className="mt-1.5 py-1.5 -my-1 inline-flex items-center gap-1 self-start font-mono text-[11px] font-medium text-chip-nuanced-ink hover:underline tabular-nums rounded"
        >
          <span>Follows {item.evolvesFromId}</span>
          <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
        </Link>
      )}
      {compact && companyLabel && (
        <p className="mt-1.5 font-mono text-[11px] text-ink-muted truncate tabular-nums">
          {companyLabel}
        </p>
      )}

      {/* Tight 2–3 Line Excerpt */}
      {showScenarioSnippet && (
        <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary line-clamp-3">
          {item.scenario}
        </p>
      )}

      {/* Bottom-Anchored 3-Chip Row + Action Footer */}
      <div className="mt-auto pt-5 flex flex-col gap-4">
        <CaseChips
          item={item}
          compact={compact}
          activeValues={activeValues}
        />

        <div className="pt-3.5 border-t border-border-subtle/70 flex items-center justify-between gap-4">
          <span className="text-xs text-ink-muted truncate">
            {item.keyFramework}
          </span>
          <Link
            to={`/case/${encodeURIComponent(item.id)}`}
            className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-[34px] px-2.5 -mr-2 rounded-lg text-sm font-medium text-accent hover:bg-accent-soft whitespace-nowrap shrink-0 transition-colors duration-150"
          >
            <span>{solved ? "Review" : "Solve"}</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 md:group-hover:translate-x-1"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
});
