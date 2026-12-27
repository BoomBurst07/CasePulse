import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, GitBranch } from "lucide-react";
import { useCases } from "../context/CasesContext";
import { CaseSolver } from "../components/CaseSolver";

export function CaseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { cases, casesById } = useCases();

  const decodedId = id ? decodeURIComponent(id) : "";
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

  if (!item) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 sm:p-12 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--ink-secondary)] mb-3">
            Case Not Found
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[var(--ink-primary)]">
            We couldn&apos;t locate case {decodedId || "requested"}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] max-w-md mx-auto">
            This case link may have been mistyped or removed from the current
            edition. Head back to the archive to keep reading.
          </p>
          <Link
            to="/explore"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--accent-ink)",
            }}
            className="mt-6 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-medium transition-opacity hover:opacity-92"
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
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-secondary)]"
      >
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 min-h-[44px] pr-2 text-[var(--ink-secondary)] hover:text-[var(--accent)] font-medium transition-colors duration-150"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Explore Archive</span>
        </Link>
        <span aria-hidden="true" className="opacity-45">
          /
        </span>
        <span className="font-mono text-[var(--ink-primary)] tabular-nums">
          {item.id}
        </span>
      </nav>

      <CaseSolver item={item} enableKeyboardShortcuts headingLevel="h1" />

      {followUps.length > 0 && (
        <section
          style={{
            backgroundColor: "var(--chip-nuanced-bg)",
            borderColor: "var(--chip-nuanced-border)",
          }}
          className="mt-8 rounded-xl border p-5 sm:p-6"
        >
          <div
            style={{ color: "var(--chip-nuanced-ink)" }}
            className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase mb-3"
          >
            <GitBranch className="w-4 h-4" aria-hidden="true" />
            <span>Continue the Thread</span>
          </div>
          <div className="space-y-3">
            {followUps.map((nextItem) => (
              <Link
                key={nextItem.id}
                to={`/case/${encodeURIComponent(nextItem.id)}`}
                className="flex items-center justify-between gap-4 min-h-[44px] p-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] transition-colors duration-150"
              >
                <div className="min-w-0">
                  <p
                    style={{ color: "var(--chip-nuanced-ink)" }}
                    className="font-mono text-xs tabular-nums"
                  >
                    Nuanced Take · {nextItem.id}
                  </p>
                  <p className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                    {nextItem.title}
                  </p>
                </div>
                <ArrowRight
                  style={{ color: "var(--chip-nuanced-ink)" }}
                  className="w-4 h-4 shrink-0"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      <nav
        aria-label="Adjacent cases"
        className="mt-8 pt-6 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        {prevCase ? (
          <Link
            to={`/case/${encodeURIComponent(prevCase.id)}`}
            className="flex flex-col justify-center min-h-[64px] p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] transition-colors duration-150"
          >
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-secondary)] mb-1 tabular-nums">
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Previous Case · {prevCase.id}
            </span>
            <span className="font-serif text-base font-semibold text-[var(--ink-primary)] truncate">
              {prevCase.title}
            </span>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}

        {nextCase && (
          <Link
            to={`/case/${encodeURIComponent(nextCase.id)}`}
            className="flex flex-col justify-center sm:items-end text-left sm:text-right min-h-[64px] p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)] transition-colors duration-150"
          >
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-secondary)] mb-1 tabular-nums">
              Next Case · {nextCase.id}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            <span className="font-serif text-base font-semibold text-[var(--ink-primary)] truncate max-w-full">
              {nextCase.title}
            </span>
          </Link>
        )}
      </nav>
    </div>
  );
}
