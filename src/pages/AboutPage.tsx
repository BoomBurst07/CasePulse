import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckSquare, CircleDot, GitBranch } from "lucide-react";

const LIBRARY_IMAGE =
  "/src/assets/images/editorial_library_study_1797870719164.jpg";

export function AboutPage() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
      <header className="mb-10">
        <p className="text-xs font-semibold tracking-widest uppercase text-[var(--accent)] mb-3">
          Methodology &amp; Mission
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold leading-[1.1] tracking-tight text-[var(--ink-primary)] max-w-2xl">
          Built for deliberate thinkers, not trivia hunters
        </h1>
        <p className="mt-5 text-base sm:text-lg leading-relaxed text-[var(--ink-secondary)] max-w-2xl">
          CasePulse is a free public publication designed to replace passive
          headline scrolling with five minutes of active business decision-making
          every day.
        </p>
      </header>

      <figure className="mb-12">
        <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          {!imgFailed ? (
            <img
              src={LIBRARY_IMAGE}
              alt="Sunlit university business library reading room with oak desks, brass lamps, and archival shelves"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8 text-center">
              <span className="font-serif text-2xl text-[var(--accent)]">
                CasePulse Editorial Archive
              </span>
            </div>
          )}
        </div>
        <figcaption className="mt-2.5 text-xs text-[var(--ink-secondary)]">
          Every problem is structured to mirror the ambiguity of a real executive memo.
        </figcaption>
      </figure>

      <div className="space-y-12 max-w-[66ch]">
        <section>
          <h2 className="font-serif text-2xl font-semibold text-[var(--ink-primary)] mb-3">
            How we approach scoring: MCQ vs. MSQ
          </h2>
          <p className="text-[15px] sm:text-base leading-[1.78] text-[var(--ink-primary)]/88 mb-6">
            Real strategic choices rarely fit a single checklist. That is why
            CasePulse alternates between two distinct decision formats:
          </p>

          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)] mb-1.5">
                <CircleDot
                  className="w-4 h-4 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span>Single-Select (MCQ)</span>
              </div>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                Choose the single sharpest diagnosis or recommendation. Ideal
                for pinpointing the primary bottleneck, financial distortion, or
                root cause when executives only get one shot.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)] mb-1.5">
                <CheckSquare
                  style={{ color: "var(--chip-real-ink)" }}
                  className="w-4 h-4"
                  aria-hidden="true"
                />
                <span>Multi-Select (MSQ)</span>
              </div>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                Select every sound lever that belongs in the plan while steering
                clear of traps. After submitting, CasePulse distinguishes an{" "}
                <strong className="text-[var(--ink-primary)]">Exact Match</strong>{" "}
                (all right levers, zero traps) from a{" "}
                <strong className="text-[var(--ink-primary)]">Partial Match</strong>{" "}
                (showing exactly how many were right, missed, or traps chosen).
              </p>
            </div>
          </div>
        </section>

        <section>
          <div
            style={{ color: "var(--chip-nuanced-ink)" }}
            className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase mb-2"
          >
            <GitBranch className="w-4 h-4" aria-hidden="true" />
            <span>Compounding Thinking</span>
          </div>
          <h2 className="font-serif text-2xl font-semibold text-[var(--ink-primary)] mb-3">
            Why Nuanced Takes deepen earlier cases
          </h2>
          <p className="text-[15px] sm:text-base leading-[1.78] text-[var(--ink-primary)]/88">
            First-order textbook answers often break in the real world once
            constraints collide. Whenever a case carries a{" "}
            <strong className="text-[var(--ink-primary)]">Nuanced Take</strong>{" "}
            tag, it explicitly links back to an earlier foundational problem—adding
            a second-order twist such as a regulatory cap, debt covenant squeeze,
            or franchisee pushback. This trains you to revisit prior assumptions
            instead of treating business problems as isolated flashcards.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-[var(--ink-primary)] mb-3">
            Free, open, and private by default
          </h2>
          <p className="text-[15px] sm:text-base leading-[1.78] text-[var(--ink-primary)]/88">
            CasePulse requires no login wall, no subscription, and no API keys.
            Every solved response, daily streak, bookmark, and theme preference
            remains strictly inside your own browser&apos;s{" "}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              localStorage
            </code>
            . Share any filtered archive link freely with study groups, MBA
            peers, or analyst cohorts.
          </p>
        </section>

        <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-3">
          <Link
            to="/daily"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--accent-ink)",
            }}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-lg text-sm font-medium transition-opacity hover:opacity-92"
          >
            <span>Start Today&apos;s Drop</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            to="/explore"
            className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] text-sm font-medium transition-colors duration-150"
          >
            Explore All Cases
          </Link>
        </div>
      </div>
    </div>
  );
}
