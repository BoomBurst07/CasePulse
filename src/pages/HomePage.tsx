import { memo, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Flame,
  GitBranch,
} from "lucide-react";
import { useCases } from "../context/CasesContext";
import { useProgress } from "../context/ProgressContext";
import { ALL_DOMAINS, ALL_PROFESSIONS } from "../types/case";
import { CasePreviewCard } from "../components/CasePreviewCard";
import { CaseSolver } from "../components/CaseSolver";
import {
  AnimatedNumber,
  EDITORIAL_EASE,
  EDITORIAL_SPRING,
  EditorialReveal,
  StaggerGroup,
  StaggerItem,
} from "../components/MotionPrimitives";
import heroDesk640 from "../assets/images/editorial-strategy-desk-640.webp";
import heroDesk960 from "../assets/images/editorial-strategy-desk-960.webp";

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

const LENSES = [
  {
    index: "01",
    type: "New Question",
    label: "Core Foundations",
    body: "Original scenarios distilling one indispensable business concept—cash conversion traps, value fencing, or operational bottlenecks—into a crisp decision.",
    icon: BookOpen,
    inkClass: "text-chip-new-ink",
    href: "/explore?type=New+Question",
    cta: "Explore New Questions",
  },
  {
    index: "02",
    type: "Nuanced Take",
    label: "Second-Order Effects",
    body: "Follow-ups linked directly to an earlier case that introduce a real constraint—covenant pressure, regulator caps, or incentive pushback.",
    icon: GitBranch,
    inkClass: "text-chip-nuanced-ink",
    href: "/explore?type=Nuanced+Take",
    cta: "Explore Nuanced Takes",
  },
  {
    index: "03",
    type: "Real-World Case",
    label: "Documented History",
    body: "Grounded in verified inflection points at Starbucks, Southwest, SVB, LEGO, Netflix, and Stripe—with a What Actually Happened reveal after submit.",
    icon: Building2,
    inkClass: "text-chip-real-ink",
    href: "/explore?type=Real-World+Case",
    cta: "Explore Real-World Cases",
  },
] as const;

const InteractivePreviewSection = memo(function InteractivePreviewSection() {
  const { cases } = useCases();
  const [sampleMode, setSampleMode] = useState<"MCQ" | "MSQ">("MCQ");

  const sampleCase = useMemo(() => {
    const preferredId = sampleMode === "MCQ" ? "CP-013" : "CP-002";
    return (
      cases.find((c) => c.id === preferredId) ??
      cases.find((c) => c.format === sampleMode) ??
      cases[0]
    );
  }, [cases, sampleMode]);

  if (!sampleCase) return null;

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="font-mono text-[11px] font-medium tracking-wider uppercase text-ink-muted mb-2">
            Interactive Preview
          </p>
          <h2 className="type-h2 font-semibold text-ink-primary">
            Try One Case Right Now
          </h2>
        </div>

        <div
          role="group"
          aria-label="Preview question format"
          className="inline-flex items-center p-1 rounded-lg bg-subtle border border-border-subtle self-start"
        >
          {(["MCQ", "MSQ"] as const).map((mode) => {
            const active = sampleMode === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setSampleMode(mode)}
                aria-pressed={active}
                className={`relative min-h-[44px] md:min-h-[36px] px-4 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap transition-colors duration-150 ${
                  active ? "text-ink-primary" : "text-ink-secondary hover:text-ink-primary"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="home-sample-mode-pill"
                    transition={EDITORIAL_SPRING}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-md bg-elevated border border-border-subtle"
                  />
                )}
                <span className="relative z-10">
                  {mode === "MCQ" ? "Single Choice (MCQ)" : "Multi-Select (MSQ)"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={sampleCase.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
        >
          <CaseSolver
            item={sampleCase}
            headingLevel="h3"
            footerSlot={
              <Link
                to={`/case/${encodeURIComponent(sampleCase.id)}`}
                className="group inline-flex items-center gap-1.5 min-h-[44px] px-2 text-sm font-medium text-ink-secondary hover:text-accent transition-colors duration-150"
              >
                <span>Open full reading view</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 md:group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            }
          />
        </motion.div>
      </AnimatePresence>
    </section>
  );
});

const StatsStrip = memo(function StatsStrip() {
  const { cases } = useCases();
  const { currentStreak } = useProgress();

  return (
    <div className="mt-12 md:mt-16 py-8 border-y border-border-subtle grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
      <div>
        <p className="font-mono text-3xl sm:text-[34px] font-medium text-ink-primary tabular-nums leading-none">
          <AnimatedNumber value={cases.length} />
        </p>
        <p className="mt-2 text-xs sm:text-sm text-ink-muted">
          Total Cases in Archive
        </p>
      </div>
      <div>
        <p className="font-mono text-3xl sm:text-[34px] font-medium text-ink-primary tabular-nums leading-none">
          <AnimatedNumber value={ALL_DOMAINS.length} />
        </p>
        <p className="mt-2 text-xs sm:text-sm text-ink-muted">
          Core Business Domains
        </p>
      </div>
      <div>
        <p className="font-mono text-3xl sm:text-[34px] font-medium text-ink-primary tabular-nums leading-none">
          <AnimatedNumber value={ALL_PROFESSIONS.length} />
        </p>
        <p className="mt-2 text-xs sm:text-sm text-ink-muted">
          Career Perspectives
        </p>
      </div>
      <div>
        <p className="font-mono text-3xl sm:text-[34px] font-medium text-accent tabular-nums leading-none inline-flex items-center gap-2">
          <Flame className="w-6 h-6 text-warn-ink shrink-0" aria-hidden="true" />
          <span>
            <AnimatedNumber value={currentStreak} />
            <span className="ml-1 font-sans text-lg font-medium text-ink-secondary">
              {currentStreak === 1 ? "day" : "days"}
            </span>
          </span>
        </p>
        <p className="mt-2 text-xs sm:text-sm text-ink-muted">
          Your Current Streak
        </p>
      </div>
    </div>
  );
});

export function HomePage() {
  const { cases, dailyDrop } = useCases();
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const reduced = useReducedMotion();

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroSectionRef,
    offset: ["start start", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 26]);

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
      {/* 1. Asymmetric Editorial Hero */}
      <section
        ref={heroSectionRef}
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 md:pt-16 md:pb-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <EditorialReveal immediate y={8} duration={0.38}>
              <p className="font-mono text-[11px] font-medium tracking-widest uppercase text-accent mb-4">
                Daily Business Judgment Journal
              </p>
              <h1 className="type-display font-semibold text-ink-primary max-w-xl">
                Real business judgment, one sharp case a day
              </h1>
              <p className="mt-5 type-lead text-ink-secondary max-w-xl">
                Practice high-stakes trade-offs across finance, marketing,
                consulting, accounting, technology, fintech, operations, and
                strategy. Read a tight scenario, commit to a decision, and
                inspect the executive debrief in under three minutes.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/daily"
                  className="group inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-lg bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium transition-colors duration-150 whitespace-nowrap"
                >
                  <span>Start Today&apos;s Drop</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 md:group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  to="/explore"
                  className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 rounded-lg border border-border-subtle bg-elevated hover:border-border-strong hover:bg-subtle text-ink-primary text-sm font-medium transition-colors duration-150 whitespace-nowrap"
                >
                  Browse All Cases
                </Link>
              </div>
            </EditorialReveal>
          </div>

          <figure className="lg:col-span-5 flex flex-col">
            <div className="relative aspect-[960/717] rounded-xl overflow-hidden border border-border-subtle bg-subtle">
              {!heroImgFailed ? (
                <motion.img
                  src={heroDesk960}
                  srcSet={`${heroDesk640} 640w, ${heroDesk960} 960w`}
                  sizes="(min-width: 1024px) 42vw, 100vw"
                  width={960}
                  height={717}
                  decoding="async"
                  fetchPriority="high"
                  alt="A forest green linen casebook, open cream notebook, brass fountain pen, and reading glasses resting on a sunlit travertine desk"
                  onError={() => setHeroImgFailed(true)}
                  style={reduced ? undefined : { y: parallaxY, scale: 1.05 }}
                  className="w-full h-full object-cover will-change-transform"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <span className="font-serif text-3xl text-accent">
                    CasePulse
                  </span>
                  <span className="mt-2 text-xs text-ink-secondary">
                    Daily business cases &amp; executive debriefs
                  </span>
                </div>
              )}
            </div>
            <figcaption className="mt-2.5 text-xs text-ink-muted">
              Edition archive updated daily · Free public study tool
            </figcaption>
          </figure>
        </div>

        {/* 2. Dynamic Tabular Stats Strip */}
        <StatsStrip />
      </section>

      {/* 3. Signature Interactive Preview Centerpiece */}
      <InteractivePreviewSection />

      {/* 4. Editorial Rule-Separated 3-Lens Showcase */}
      <section className="border-y border-border-subtle bg-subtle/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="max-w-2xl mb-10">
            <h2 className="type-h2 font-semibold text-ink-primary">
              Three lenses built to stop rote memorization
            </h2>
          </div>

          <StaggerGroup className="grid grid-cols-1 md:grid-cols-3 border-y border-border-subtle divide-y md:divide-y-0 md:divide-x divide-border-subtle">
            {LENSES.map((lens) => {
              const Icon = lens.icon;
              return (
                <StaggerItem
                  key={lens.type}
                  className="py-7 md:py-8 md:px-7 first:md:pl-0 last:md:pr-0 flex flex-col"
                >
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span
                      className={`font-mono text-xs font-medium tracking-wider uppercase tabular-nums ${lens.inkClass}`}
                    >
                      {lens.index} · {lens.label}
                    </span>
                    <Icon
                      className={`w-4 h-4 shrink-0 ${lens.inkClass}`}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="type-h3 font-semibold text-ink-primary">
                    {lens.type}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary flex-1">
                    {lens.body}
                  </p>
                  <Link
                    to={lens.href}
                    className={`group mt-6 inline-flex items-center gap-1.5 min-h-[44px] md:min-h-[36px] text-sm font-medium hover:underline self-start ${lens.inkClass}`}
                  >
                    <span>{lens.cta}</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-200 md:group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      {/* 5. Explore by Profession — Precision Hairline Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <h2 className="type-h2 font-semibold text-ink-primary">
            Explore by Profession
          </h2>
          <Link
            to="/explore"
            className="group inline-flex items-center gap-1.5 min-h-[44px] md:min-h-[36px] text-sm font-medium text-accent hover:underline self-start sm:self-auto"
          >
            <span>View full archive</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 md:group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border-subtle border border-border-subtle rounded-xl overflow-hidden">
          {ALL_PROFESSIONS.map((profession) => {
            const count = professionCounts.get(profession) ?? 0;
            return (
              <Link
                key={profession}
                to={`/explore?profession=${encodeURIComponent(profession)}`}
                className="group bg-elevated hover:bg-subtle/70 p-5 flex flex-col justify-between min-h-[124px] transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
              >
                <div className="flex items-start justify-between gap-2">
                  <Briefcase
                    className="w-4 h-4 text-accent mt-0.5 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs text-ink-muted tabular-nums">
                    {count} {count === 1 ? "case" : "cases"}
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="font-serif text-lg font-semibold text-ink-primary group-hover:text-accent transition-colors duration-150">
                    {profession}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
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
        <div className="pt-12 border-t border-border-subtle">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="type-h2 font-semibold text-ink-primary">
                Latest Drops
              </h2>
            </div>
            <Link
              to="/daily"
              className="group inline-flex items-center gap-1.5 min-h-[44px] md:min-h-[36px] text-sm font-medium text-accent hover:underline self-start sm:self-auto"
            >
              <span>Open Today&apos;s Drop</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 md:group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>

          <StaggerGroup className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {latestDrops.map((item) => (
              <StaggerItem key={item.id} className="flex [&>article]:w-full">
                <CasePreviewCard item={item} compact />
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>
    </div>
  );
}
