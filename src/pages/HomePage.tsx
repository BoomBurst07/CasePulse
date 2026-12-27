import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Flame,
  GitBranch,
  Sparkles,
} from "lucide-react";
import { useCases } from "../context/CasesContext";
import { useProgress } from "../context/ProgressContext";
import { ALL_DOMAINS, ALL_PROFESSIONS } from "../types/case";
import { CasePreviewCard } from "../components/CasePreviewCard";
import { CaseSolver } from "../components/CaseSolver";

const HERO_IMAGE = "/src/assets/images/editorial_strategy_desk_1797870716611.jpg";

const PROFESSION_BLURBS: Record<string, string> = {
  "Business Analyst": "Unit economics, funnels & root-cause metrics",
  Entrepreneur: "Pricing, cash runway & business model bets",
  Accountant: "Cash flow quality, impairments & GAAP optics",
  Manager: "Bottlenecks, capacity & team execution",
  "Financial Analyst": "Working capital, duration & valuation risk",
  Advisor: "Capital allocation, covenants & trade credit",
  "Strategy Consultant": "Expansion, moats & turnaround discipline",
  "Product Manager": "Packaging, digital queues & monetization",
};

export function HomePage() {
  const { cases, dailyDrop } = useCases();
  const { currentStreak } = useProgress();
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [sampleMode, setSampleMode] = useState<"MCQ" | "MSQ">("MCQ");

  const sampleCase = useMemo(() => {
    const preferredId = sampleMode === "MCQ" ? "CP-013" : "CP-002";
    return (
      cases.find((c) => c.id === preferredId) ??
      cases.find((c) => c.format === sampleMode) ??
      cases[0]
    );
  }, [cases, sampleMode]);

  const professionCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of cases) {
      map.set(c.profession, (map.get(c.profession) ?? 0) + 1);
    }
    return map;
  }, [cases]);

  const latestDrops = dailyDrop.cases.slice(0, 3);

  return (
    <div>
      {/* 1. Editorial Split Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 md:pt-16 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-widest uppercase text-[var(--accent)] mb-4">
              Daily Business Judgment Journal
            </p>
            <h1 className="font-serif text-[clamp(2.25rem,4.4vw,3.85rem)] font-semibold leading-[1.08] tracking-tight text-[var(--ink-primary)] max-w-xl">
              Real business judgment, one sharp case a day
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[var(--ink-secondary)] max-w-xl">
              Practice high-stakes trade-offs across finance, marketing,
              consulting, accounting, technology, fintech, operations, and
              strategy. Read a tight scenario, commit to a decision, and inspect
              the executive debrief in under three minutes.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/daily"
                style={{
                  backgroundColor: "var(--accent)",
                  color: "var(--accent-ink)",
                }}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-lg text-sm font-medium transition-[opacity,transform] duration-150 hover:opacity-92 active:scale-[0.985] whitespace-nowrap"
              >
                <span>Start Today&apos;s Drop</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] text-[var(--ink-primary)] text-sm font-medium transition-colors duration-150 whitespace-nowrap"
              >
                Browse All Cases
              </Link>
            </div>
          </div>

          <figure className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 min-h-[240px] lg:min-h-[340px] rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="A forest green linen casebook, open cream notebook, brass fountain pen, and reading glasses resting on a sunlit travertine desk"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <span className="font-serif text-3xl text-[var(--accent)]">
                    CasePulse
                  </span>
                  <span className="mt-2 text-xs text-[var(--ink-secondary)]">
                    Daily business cases &amp; executive debriefs
                  </span>
                </div>
              )}
            </div>
            <figcaption className="mt-2.5 text-xs text-[var(--ink-secondary)]">
              Edition archive updated daily · Free public study tool
            </figcaption>
          </figure>
        </div>

        {/* 2. Dynamic Live Stats Strip */}
        <div className="mt-12 md:mt-16 pt-8 pb-8 border-y border-[var(--border-subtle)] grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div>
            <p className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink-primary)] tabular-nums">
              {cases.length}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[var(--ink-secondary)]">
              Total Cases in Archive
            </p>
          </div>
          <div>
            <p className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink-primary)] tabular-nums">
              {ALL_DOMAINS.length}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[var(--ink-secondary)]">
              Core Business Domains
            </p>
          </div>
          <div>
            <p className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--ink-primary)] tabular-nums">
              {ALL_PROFESSIONS.length}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[var(--ink-secondary)]">
              Career Perspectives
            </p>
          </div>
          <div>
            <p className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--accent)] tabular-nums inline-flex items-center gap-2">
              <Flame className="w-6 h-6" aria-hidden="true" />
              <span>
                {currentStreak} {currentStreak === 1 ? "day" : "days"}
              </span>
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[var(--ink-secondary)]">
              Your Current Streak
            </p>
          </div>
        </div>
      </section>

      {/* 3. Try One Case Right Now */}
      {sampleCase && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[var(--ink-secondary)] mb-2">
                Interactive Preview
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[var(--ink-primary)]">
                Try One Case Right Now
              </h2>
            </div>

            <div
              role="group"
              aria-label="Preview question format"
              className="inline-flex items-center p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] self-start"
            >
              {(["MCQ", "MSQ"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSampleMode(mode)}
                  aria-pressed={sampleMode === mode}
                  className={`min-h-[40px] px-4 py-1.5 rounded-md text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    sampleMode === mode
                      ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-subtle)]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border border-transparent"
                  }`}
                >
                  {mode === "MCQ" ? "Single Choice (MCQ)" : "Multi-Select (MSQ)"}
                </button>
              ))}
            </div>
          </div>

          <CaseSolver
            item={sampleCase}
            headingLevel="h3"
            footerSlot={
              <Link
                to={`/case/${encodeURIComponent(sampleCase.id)}`}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--accent)] transition-colors duration-150"
              >
                <span>Open full reading view</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            }
          />
        </section>
      )}

      {/* 4. How CasePulse Works — 3 Question Types */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-elevated)]/55">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold tracking-widest uppercase text-[var(--ink-secondary)] mb-2">
              How CasePulse Works
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[var(--ink-primary)]">
              Three lenses built to stop rote memorization
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <article className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] rounded-xl p-6 flex flex-col">
              <div
                style={{
                  backgroundColor: "var(--chip-new-bg)",
                  color: "var(--chip-new-ink)",
                  borderColor: "var(--chip-new-border)",
                }}
                className="w-10 h-10 rounded-lg border flex items-center justify-center mb-4"
              >
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </div>
              <p
                style={{ color: "var(--chip-new-ink)" }}
                className="text-xs font-semibold tracking-wider uppercase"
              >
                01 · Core Foundations
              </p>
              <h3 className="mt-2 font-serif text-xl font-semibold text-[var(--ink-primary)]">
                New Question
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)] flex-1">
                Original scenarios distilling one indispensable business concept—
                like cash conversion traps, value fencing, or bottlenecks—into a
                crisp decision.
              </p>
              <Link
                to="/explore?type=New+Question"
                style={{ color: "var(--chip-new-ink)" }}
                className="mt-5 inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium hover:underline self-start"
              >
                Explore New Questions
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </article>

            <article className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] rounded-xl p-6 flex flex-col">
              <div
                style={{
                  backgroundColor: "var(--chip-nuanced-bg)",
                  color: "var(--chip-nuanced-ink)",
                  borderColor: "var(--chip-nuanced-border)",
                }}
                className="w-10 h-10 rounded-lg border flex items-center justify-center mb-4"
              >
                <GitBranch className="w-5 h-5" aria-hidden="true" />
              </div>
              <p
                style={{ color: "var(--chip-nuanced-ink)" }}
                className="text-xs font-semibold tracking-wider uppercase"
              >
                02 · Second-Order Effects
              </p>
              <h3 className="mt-2 font-serif text-xl font-semibold text-[var(--ink-primary)]">
                Nuanced Take
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)] flex-1">
                Follow-ups linked directly to an earlier case that introduce a
                twist—covenant pressure, regulator caps, or incentive pushback—
                so you practice judgment under trade-offs.
              </p>
              <Link
                to="/explore?type=Nuanced+Take"
                style={{ color: "var(--chip-nuanced-ink)" }}
                className="mt-5 inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium hover:underline self-start"
              >
                Explore Nuanced Takes
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </article>

            <article className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] rounded-xl p-6 flex flex-col">
              <div
                style={{
                  backgroundColor: "var(--chip-real-bg)",
                  color: "var(--chip-real-ink)",
                  borderColor: "var(--chip-real-border)",
                }}
                className="w-10 h-10 rounded-lg border flex items-center justify-center mb-4"
              >
                <Building2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <p
                style={{ color: "var(--chip-real-ink)" }}
                className="text-xs font-semibold tracking-wider uppercase"
              >
                03 · Documented History
              </p>
              <h3 className="mt-2 font-serif text-xl font-semibold text-[var(--ink-primary)]">
                Real-World Case
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)] flex-1">
                Grounded in verified inflection points at companies like
                Starbucks, Southwest, SVB, LEGO, Netflix, and Stripe—with a
                &ldquo;What Actually Happened&rdquo; reveal after you submit.
              </p>
              <Link
                to="/explore?type=Real-World+Case"
                style={{ color: "var(--chip-real-ink)" }}
                className="mt-5 inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium hover:underline self-start"
              >
                Explore Real-World Cases
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* 5. Explore by Profession */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-[var(--ink-secondary)] mb-2">
              Career Perspectives
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[var(--ink-primary)]">
              Explore by Profession
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-[var(--accent)] hover:underline self-start sm:self-auto"
          >
            View full archive
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ALL_PROFESSIONS.map((profession) => {
            const count = professionCounts.get(profession) ?? 0;
            return (
              <Link
                key={profession}
                to={`/explore?profession=${encodeURIComponent(profession)}`}
                className="group border border-[var(--border-subtle)] bg-[var(--bg-surface)] rounded-xl p-5 flex flex-col justify-between min-h-[120px] hover:border-[var(--accent)] transition-colors duration-150"
              >
                <div className="flex items-start justify-between gap-2">
                  <Briefcase
                    className="w-4 h-4 text-[var(--accent)] mt-1 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs text-[var(--ink-secondary)] tabular-nums">
                    {count} {count === 1 ? "case" : "cases"}
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="font-serif text-lg font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent)] transition-colors duration-150">
                    {profession}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {PROFESSION_BLURBS[profession]}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 6. Latest Drops Preview Row */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 md:pb-24">
        <div className="pt-12 border-t border-[var(--border-subtle)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[var(--ink-secondary)] mb-2">
                Fresh Edition
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[var(--ink-primary)]">
                Latest Drops
              </h2>
            </div>
            <Link
              to="/daily"
              className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-[var(--accent)] hover:underline self-start sm:self-auto"
            >
              Open Today&apos;s Drop
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {latestDrops.map((item, idx) => (
              <CasePreviewCard
                key={item.id}
                item={item}
                compact
                staggerIndex={idx}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
