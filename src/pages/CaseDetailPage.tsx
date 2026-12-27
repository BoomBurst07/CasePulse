import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, GitBranch } from "lucide-react";
import { useCases } from "../context/CasesContext";
import { CaseSolver } from "../components/CaseSolver";

function safeDecodeId(raw?: string): string {
  if (!raw) return "";
  try {
    return decodeURIComponent(raw);
  } catch {
    return "";
  }
}

export function CaseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { cases, casesById, isLoadingRemote } = useCases();

  const decodedId = safeDecodeId(id);
  const item = decodedId ? casesById.get(decodedId) : undefined;

  const { prevCase, nextCase, followUps } = useMemo(() => {
    if (!item) return { prevCase: undefined, nextCase: undefined, followUps: [] };
    const idx = cases.findIndex((c) => c.id === item.id);
    return {
      prevCase: idx > 0 ? cases[idx - 1] : undefined,
      nextCase: idx >= 0 && idx < cases.length - 1 ? cases[idx + 1] : undefined,
      followUps: cases.filter((c) => c.evolvesFromId === item.id),
    };
  }, [cases, item]);

  if (!item && isLoadingRemote) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
          Loading case {decodedId}…
        </p>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20">
        <div className="rounded-2xl border border-border-subtle bg-elevated p-8 sm:p-12 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted mb-3">
            Case Not Found
          </p>
          <h1 className="type-h2 font-semibold text-ink-primary">
            We couldn&apos;t locate case {decodedId || "requested"}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary max-w-md mx-auto">
            This case link may have been mistyped or removed from the current
            edition. Head back to the archive to keep reading.
          </p>
          <Link
            to="/explore"
            className="mt-6 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Explore</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 md:py-12">
      {/* Clean Editorial Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs text-ink-muted"
      >
        <Link
          to="/explore"
          className="group inline-flex items-center gap-1.5 min-h-[44px] md:min-h-[36px] pr-2 text-ink-secondary hover:text-accent font-medium transition-colors duration-150"
        >
          <ArrowLeft
            className="w-3.5 h-3.5 transition-transform duration-200 md:group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span>Explore Archive</span>
        </Link>
        <span aria-hidden="true" className="opacity-45">
          /
        </span>
        <span className="font-mono font-medium text-ink-primary tabular-nums">
          {item.id}
        </span>
      </nav>

      {/* Keyed by item.id for clean deep-link refresh & Prev/Next transitions */}
      <CaseSolver
        key={item.id}
        item={item}
        enableKeyboardShortcuts
        headingLevel="h1"
      />

      {/* Nuanced Take Follow-Ups — Left-Bordered Editorial Callout */}
      {followUps.length > 0 && (
        <aside className="mt-8 border-l-[3px] border-l-chip-nuanced-ink bg-chip-nuanced-bg/55 rounded-r-lg pl-5 pr-4 py-4">
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider uppercase text-chip-nuanced-ink mb-3">
            <GitBranch className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Continue the Thread</span>
          </div>
          <div className="divide-y divide-chip-nuanced-border">
            {followUps.map((nextItem) => (
              <Link
                key={nextItem.id}
                to={`/case/${encodeURIComponent(nextItem.id)}`}
                className="group flex items-center justify-between gap-4 min-h-[48px] py-3 first:pt-1 last:pb-1 transition-colors duration-150"
              >
                <div className="min-w-0">
                  <p className="font-mono text-xs text-chip-nuanced-ink tabular-nums">
                    Nuanced Take · {nextItem.id}
                  </p>
                  <p className="text-sm font-semibold text-ink-primary group-hover:text-accent transition-colors truncate">
                    {nextItem.title}
                  </p>
                </div>
                <ArrowRight
                  className="w-4 h-4 text-chip-nuanced-ink shrink-0 transition-transform duration-200 md:group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </aside>
      )}

      {/* Clean Hairline Prev / Next Case Navigation */}
      <nav
        aria-label="Adjacent cases"
        className="mt-10 pt-6 border-t border-border-subtle grid grid-cols-1 sm:grid-cols-2 gap-6"
      >
        {prevCase ? (
          <Link
            to={`/case/${encodeURIComponent(prevCase.id)}`}
            className="group flex flex-col justify-center min-h-[64px] py-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted mb-1 tabular-nums">
              <ArrowLeft
                className="w-3.5 h-3.5 transition-transform duration-200 md:group-hover:-translate-x-1"
                aria-hidden="true"
              />
              <span>Previous · {prevCase.id}</span>
            </span>
            <span className="font-serif text-base font-semibold text-ink-primary group-hover:text-accent transition-colors truncate">
              {prevCase.title}
            </span>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}

        {nextCase && (
          <Link
            to={`/case/${encodeURIComponent(nextCase.id)}`}
            className="group flex flex-col justify-center sm:items-end text-left sm:text-right min-h-[64px] py-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted mb-1 tabular-nums">
              <span>Next · {nextCase.id}</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-200 md:group-hover:translate-x-1"
                aria-hidden="true"
              />
            </span>
            <span className="font-serif text-base font-semibold text-ink-primary group-hover:text-accent transition-colors truncate max-w-full">
              {nextCase.title}
            </span>
          </Link>
        )}
      </nav>
    </div>
  );
}
