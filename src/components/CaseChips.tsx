import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Briefcase,
  Building2,
  GitBranch,
  Layers,
  Sparkles,
} from "lucide-react";
import type { CaseItem } from "../types/case";
import { useCases } from "../context/CasesContext";
import { extractCompanyLabel } from "../utils/caseLogic";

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

export function CaseChips({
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

  const typeStyle: React.CSSProperties = typeIsActive
    ? {
        backgroundColor: "var(--accent)",
        color: "var(--accent-ink)",
        borderColor: "var(--accent)",
      }
    : item.questionType === "New Question"
    ? {
        backgroundColor: "var(--chip-new-bg)",
        color: "var(--chip-new-ink)",
        borderColor: "var(--chip-new-border)",
      }
    : item.questionType === "Nuanced Take"
    ? {
        backgroundColor: "var(--chip-nuanced-bg)",
        color: "var(--chip-nuanced-ink)",
        borderColor: "var(--chip-nuanced-border)",
      }
    : {
        backgroundColor: "var(--chip-real-bg)",
        color: "var(--chip-real-ink)",
        borderColor: "var(--chip-real-border)",
      };

  const secondaryStyle = (active: boolean): React.CSSProperties =>
    active
      ? {
          backgroundColor: "var(--accent)",
          color: "var(--accent-ink)",
          borderColor: "var(--accent)",
        }
      : {
          backgroundColor: "transparent",
          color: "var(--ink-secondary)",
          borderColor: "var(--border-subtle)",
        };

  const TypeIcon =
    item.questionType === "New Question"
      ? Sparkles
      : item.questionType === "Nuanced Take"
      ? GitBranch
      : Building2;

  const typeUrl = `/explore?type=${encodeURIComponent(item.questionType)}`;
  const domainUrl = `/explore?domain=${encodeURIComponent(item.domain)}`;
  const professionUrl = `/explore?profession=${encodeURIComponent(
    item.profession
  )}`;

  const hiddenCount =
    compact ? (parentExists ? 1 : 0) + (companyLabel ? 1 : 0) : 0;

  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 sm:gap-2 ${className}`}
      aria-label="Case classification tags"
    >
      {/* 1. Primary Semantic Type Chip */}
      <Link
        to={typeUrl}
        style={typeStyle}
        className={`inline-flex items-center gap-1.5 ${
          compact ? "min-h-[36px] px-2.5 py-1.5" : "min-h-[44px] px-3 py-2"
        } rounded-md border text-xs font-medium whitespace-nowrap transition-[transform,opacity,background-color] duration-150 hover:opacity-90 active:scale-[0.98]`}
      >
        <TypeIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{item.questionType}</span>
      </Link>

      {/* Parent reference link for Nuanced Takes (full mode only; surfaced cleanly on compact cards) */}
      {!compact && parentExists && (
        <Link
          to={`/case/${encodeURIComponent(item.evolvesFromId)}`}
          style={{
            backgroundColor: "transparent",
            color: "var(--chip-nuanced-ink)",
            borderColor: "var(--chip-nuanced-border)",
          }}
          className="inline-flex items-center gap-1 min-h-[44px] px-3 py-2 rounded-md border text-xs font-medium whitespace-nowrap transition-opacity duration-150 hover:opacity-80"
        >
          <span className="font-mono tabular-nums">
            Builds on {item.evolvesFromId}
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </Link>
      )}

      {/* Company & Year tag for Real-World Cases (full mode only) */}
      {!compact && companyLabel && (
        <Link
          to={`/explore?q=${encodeURIComponent(companyLabel.split(" · ")[0])}`}
          style={{
            backgroundColor: "transparent",
            color: "var(--chip-real-ink)",
            borderColor: "var(--chip-real-border)",
          }}
          className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-md border text-xs font-medium whitespace-nowrap transition-opacity duration-150 hover:opacity-80"
        >
          <span>{companyLabel}</span>
        </Link>
      )}

      {/* 2. Domain Chip (hairline ghost secondary metadata; accent fill when active) */}
      <Link
        to={domainUrl}
        style={secondaryStyle(domainIsActive)}
        className={`inline-flex items-center gap-1.5 ${
          compact ? "min-h-[36px] px-2.5 py-1.5" : "min-h-[44px] px-3 py-2"
        } rounded-md border text-xs font-medium whitespace-nowrap transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]`}
      >
        <Layers className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
        <span>{item.domain}</span>
      </Link>

      {/* 3. Profession Chip (hairline ghost secondary metadata; accent fill when active) */}
      <Link
        to={professionUrl}
        style={secondaryStyle(professionIsActive)}
        className={`inline-flex items-center gap-1.5 ${
          compact ? "min-h-[36px] px-2.5 py-1.5" : "min-h-[44px] px-3 py-2"
        } rounded-md border text-xs font-medium whitespace-nowrap transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]`}
      >
        <Briefcase
          className="w-3.5 h-3.5 shrink-0 opacity-75"
          aria-hidden="true"
        />
        <span>{item.profession}</span>
      </Link>

      {compact && hiddenCount > 0 && (
        <span
          className="text-[11px] font-mono text-[var(--ink-muted)] px-1 tabular-nums"
          title={
            parentExists
              ? `Builds on ${item.evolvesFromId}`
              : companyLabel || undefined
          }
        >
          +{hiddenCount}
        </span>
      )}
    </div>
  );
}
