import React, { memo } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Building2,
  GitBranch,
  Layers,
} from "lucide-react";
import type { CaseItem } from "../types/case";
import { useCases } from "../context/CasesContext";
import { extractCompanyLabel } from "../utils/caseLogic";
import { EDITORIAL_EASE } from "./MotionPrimitives";

interface CaseChipsProps {
  item: CaseItem;
  className?: string;
  compact?: boolean;
  activeValues?: {
    type?: string;
    domain?: string;
    profession?: string;
  };
}

const TAP_TRANSITION = { duration: 0.12, ease: EDITORIAL_EASE };

export const CaseChips = memo(function CaseChips({
  item,
  className = "",
  compact = false,
  activeValues,
}: CaseChipsProps) {
  const { casesById } = useCases();

  const parentExists =
    item.questionType === "Nuanced Take" &&
    Boolean(item.evolvesFromId) &&
    casesById.has(item.evolvesFromId);

  const companyLabel =
    item.questionType === "Real-World Case"
      ? extractCompanyLabel(item.companyContext)
      : "";

  const typeIsActive = activeValues?.type === item.questionType;
  const domainIsActive = activeValues?.domain === item.domain;
  const professionIsActive = activeValues?.profession === item.profession;

  const typeClasses = typeIsActive
    ? "bg-accent text-accent-ink border-accent"
    : item.questionType === "New Question"
    ? "bg-chip-new-bg text-chip-new-ink border-chip-new-border hover:border-chip-new-ink/50"
    : item.questionType === "Nuanced Take"
    ? "bg-chip-nuanced-bg text-chip-nuanced-ink border-chip-nuanced-border hover:border-chip-nuanced-ink/50"
    : "bg-chip-real-bg text-chip-real-ink border-chip-real-border hover:border-chip-real-ink/50";

  const domainClasses = domainIsActive
    ? "bg-accent text-accent-ink border-accent"
    : "bg-tag-domain-bg text-tag-domain-ink border-tag-domain-border hover:border-border-strong hover:text-ink-primary";

  const professionClasses = professionIsActive
    ? "bg-accent text-accent-ink border-accent"
    : "bg-tag-profession-bg text-tag-profession-ink border-tag-profession-border hover:border-border-strong hover:text-ink-primary";

  const TypeIcon =
    item.questionType === "New Question"
      ? BookOpen
      : item.questionType === "Nuanced Take"
      ? GitBranch
      : Building2;

  const sizingClasses = compact
    ? "min-h-[44px] md:min-h-[32px] px-2.5 py-1 text-xs"
    : "min-h-[44px] md:min-h-[36px] px-3 py-1.5 text-xs";

  const typeUrl = `/explore?type=${encodeURIComponent(item.questionType)}`;
  const domainUrl = `/explore?domain=${encodeURIComponent(item.domain)}`;
  const professionUrl = `/explore?profession=${encodeURIComponent(
    item.profession
  )}`;

  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 sm:gap-2 ${className}`}
      aria-label="Case classification tags"
    >
      {/* 1. Primary Semantic Type Pill */}
      <Link
        to={typeUrl}
        aria-current={typeIsActive ? "true" : undefined}
        className="inline-flex max-w-full rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <motion.span
          whileTap={{ scale: 0.97 }}
          transition={TAP_TRANSITION}
          className={`inline-flex items-center gap-1.5 max-w-full rounded-md border font-medium leading-none whitespace-nowrap transition-colors duration-150 ${sizingClasses} ${typeClasses}`}
        >
          <TypeIcon
            className="w-3.5 h-3.5 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="truncate">{item.questionType}</span>
        </motion.span>
      </Link>

      {/* 2. Domain Taxonomy Pill */}
      <Link
        to={domainUrl}
        aria-current={domainIsActive ? "true" : undefined}
        className="inline-flex max-w-full rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <motion.span
          whileTap={{ scale: 0.97 }}
          transition={TAP_TRANSITION}
          className={`inline-flex items-center gap-1.5 max-w-full rounded-md border font-medium leading-none whitespace-nowrap transition-colors duration-150 ${sizingClasses} ${domainClasses}`}
        >
          <Layers
            className="w-3.5 h-3.5 shrink-0 opacity-75"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="truncate">{item.domain}</span>
        </motion.span>
      </Link>

      {/* 3. Profession Taxonomy Pill */}
      <Link
        to={professionUrl}
        aria-current={professionIsActive ? "true" : undefined}
        className="inline-flex max-w-full rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <motion.span
          whileTap={{ scale: 0.97 }}
          transition={TAP_TRANSITION}
          className={`inline-flex items-center gap-1.5 max-w-full rounded-md border font-medium leading-none whitespace-nowrap transition-colors duration-150 ${sizingClasses} ${professionClasses}`}
        >
          <Briefcase
            className="w-3.5 h-3.5 shrink-0 opacity-75"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="truncate">{item.profession}</span>
        </motion.span>
      </Link>

      {/* Clickable parent lineage pill for Nuanced Takes (full view; compact cards show a clickable Follows link) */}
      {parentExists && !compact && (
        <Link
          to={`/case/${encodeURIComponent(item.evolvesFromId)}`}
          className="inline-flex max-w-full rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <motion.span
            whileTap={{ scale: 0.97 }}
            transition={TAP_TRANSITION}
            className={`inline-flex items-center gap-1 max-w-full rounded-md border border-chip-nuanced-border bg-elevated font-mono font-medium leading-none text-chip-nuanced-ink hover:border-chip-nuanced-ink/50 whitespace-nowrap tabular-nums transition-colors duration-150 ${sizingClasses}`}
          >
            <span>Builds on {item.evolvesFromId}</span>
            <ArrowUpRight
              className="w-3.5 h-3.5 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </motion.span>
        </Link>
      )}

      {/* Company & Year reference pill for Real-World Cases (full view) */}
      {!compact && companyLabel && (
        <Link
          to={`/explore?q=${encodeURIComponent(companyLabel.split(" · ")[0])}`}
          className="inline-flex max-w-full rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <motion.span
            whileTap={{ scale: 0.97 }}
            transition={TAP_TRANSITION}
            className={`inline-flex items-center gap-1.5 max-w-full rounded-md border border-chip-real-border bg-elevated font-medium leading-none text-chip-real-ink hover:border-chip-real-ink/50 whitespace-nowrap transition-colors duration-150 ${sizingClasses}`}
          >
            <span className="truncate">{companyLabel}</span>
          </motion.span>
        </Link>
      )}
    </div>
  );
});
