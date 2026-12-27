import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  CheckSquare,
  CircleDot,
  GitBranch,
  Layers,
} from "lucide-react";
import { EditorialReveal } from "../components/MotionPrimitives";
import libraryStudy640 from "../assets/images/editorial-library-study-640.webp";
import libraryStudy1200 from "../assets/images/editorial-library-study-1200.webp";

const TAXONOMY_TYPES = [
  {
    name: "New Question",
    description:
      "Original scenarios isolating one core mechanism—cash conversion traps, price fencing, or bottleneck capacity—without historical hints.",
    icon: BookOpen,
    badgeClass: "bg-chip-new-bg text-chip-new-ink border-chip-new-border",
    href: "/explore?type=New+Question",
  },
  {
    name: "Nuanced Take",
    description:
      "A direct sequel to an earlier case adding a real-world constraint—covenant squeeze, regulator caps, or incentive pushback—so textbook rules get stress-tested.",
    icon: GitBranch,
    badgeClass:
      "bg-chip-nuanced-bg text-chip-nuanced-ink border-chip-nuanced-border",
    href: "/explore?type=Nuanced+Take",
  },
  {
    name: "Real-World Case",
    description:
      "Verified inflection points drawn from public corporate history, complete with a concise What Actually Happened debrief after you commit.",
    icon: Building2,
    badgeClass: "bg-chip-real-bg text-chip-real-ink border-chip-real-border",
    href: "/explore?type=Real-World+Case",
  },
] as const;

export function AboutPage() {
  const [imgFailed, setImgFailed] = useState(false);
  const reduced = useReducedMotion();
  const figureRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: figureRef,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [-12, 16]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
      {/* Magazine Essay Opening */}
      <header className="mb-10">
        <EditorialReveal immediate y={8} duration={0.38}>
          <p className="font-mono text-[11px] font-medium tracking-widest uppercase text-accent mb-3">
            Methodology &amp; Mission
          </p>
          <h1 className="type-h1 font-semibold text-ink-primary max-w-2xl">
            Built for deliberate thinkers, not trivia hunters
          </h1>
          <p className="mt-5 type-lead text-ink-secondary max-w-2xl">
            CasePulse is a free public publication designed to replace passive
            headline scrolling with five minutes of active business
            decision-making every day.
          </p>
        </EditorialReveal>
      </header>

      {/* Balanced Editorial Photography matching HomePage */}
      <figure ref={figureRef} className="mb-14">
        <div className="w-full aspect-[1200/670] rounded-xl overflow-hidden border border-border-subtle bg-subtle">
          {!imgFailed ? (
            <motion.img
              src={libraryStudy1200}
              srcSet={`${libraryStudy640} 640w, ${libraryStudy1200} 1200w`}
              sizes="(min-width: 896px) 832px, 100vw"
              width={1200}
              height={670}
              decoding="async"
              alt="Sunlit university business library reading room with oak desks, brass lamps, and archival shelves"
              onError={() => setImgFailed(true)}
              style={reduced ? undefined : { y: imageY, scale: 1.05 }}
              className="w-full h-full object-cover will-change-transform"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8 text-center">
              <span className="font-serif text-2xl text-accent">
                CasePulse Editorial Archive
              </span>
            </div>
          )}
        </div>
        <figcaption className="mt-2.5 text-xs text-ink-muted">
          Every problem is structured to mirror the ambiguity of a real
          executive memo.
        </figcaption>
      </figure>

      {/* Long-Form Essay Body (strict reading measure) */}
      <div className="space-y-14 max-w-[66ch]">
        {/* Section 1: The 3-Chip Taxonomy */}
        <section>
          <h2 className="type-h2 font-semibold text-ink-primary mb-3">
            The three-chip taxonomy
          </h2>
          <p className="text-[15.5px] sm:text-base leading-[1.78] text-ink-primary/90 mb-6">
            Every case carries three clickable metadata tags right underneath
            the prompt: its{" "}
            <strong className="text-ink-primary">question type</strong>, its{" "}
            <strong className="text-ink-primary">business domain</strong>, and
            the{" "}
            <strong className="text-ink-primary">career perspective</strong>{" "}
            from which you are making the call.
          </p>

          <div className="divide-y divide-border-subtle border-y border-border-subtle">
            {TAXONOMY_TYPES.map((entry) => {
              const Icon = entry.icon;
              return (
                <div key={entry.name} className="py-5 flex flex-col gap-2">
                  <Link
                    to={entry.href}
                    className={`inline-flex items-center gap-1.5 self-start min-h-[44px] md:min-h-[30px] px-2.5 py-1 rounded-md border text-xs font-medium hover:opacity-85 transition-opacity ${entry.badgeClass}`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>{entry.name}</span>
                  </Link>
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    {entry.description}
                  </p>
                </div>
              );
            })}

            <div className="py-5 flex flex-col sm:flex-row sm:items-start gap-4">
              <div className="flex-1 space-y-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-tag-domain-border bg-tag-domain-bg text-tag-domain-ink text-xs font-medium">
                  <Layers className="w-3.5 h-3.5 opacity-75" strokeWidth={1.75} aria-hidden="true" />
                  <span>Domain</span>
                </span>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  One of 8 core functions: Finance, Marketing, Consulting,
                  Accounting, Technology, Fintech, Operations, or Strategy.
                </p>
              </div>
              <div className="flex-1 space-y-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-tag-profession-border bg-tag-profession-bg text-tag-profession-ink text-xs font-medium">
                  <Briefcase className="w-3.5 h-3.5 opacity-75" strokeWidth={1.75} aria-hidden="true" />
                  <span>Profession</span>
                </span>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  The decision-maker&apos;s seat—from Business Analyst and
                  Accountant to Product Manager, Advisor, or Entrepreneur.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Nuanced Take Evolution */}
        <section>
          <h2 className="type-h2 font-semibold text-ink-primary mb-3">
            How Nuanced Takes evolve earlier cases
          </h2>
          <p className="text-[15.5px] sm:text-base leading-[1.78] text-ink-primary/90 mb-5">
            First-order textbook answers often fail the moment real constraints
            collide. Rather than presenting isolated flashcards, CasePulse
            threads related scenarios together into compounding judgment chains.
          </p>
          <aside className="border-l-[3px] border-l-chip-nuanced-ink bg-chip-nuanced-bg/55 rounded-r-lg pl-5 pr-5 py-4 space-y-2">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider uppercase text-chip-nuanced-ink">
              <GitBranch className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Lineage Pattern</span>
            </div>
            <p className="text-sm leading-relaxed text-chip-nuanced-ink">
              A foundational problem introduces the core trade-off. A follow-up{" "}
              <strong>Nuanced Take</strong> explicitly links back to it via{" "}
              <span className="font-mono">Builds on CP-xxx</span>, layering a
              second-order twist—such as debt covenants, regulatory caps, or
              franchisee pushback—so you re-evaluate your original instinct.
            </p>
          </aside>
        </section>

        {/* Section 3: Scoring Formats */}
        <section>
          <h2 className="type-h2 font-semibold text-ink-primary mb-3">
            Scoring: MCQ vs. MSQ
          </h2>
          <p className="text-[15.5px] sm:text-base leading-[1.78] text-ink-primary/90 mb-6">
            Strategic decisions rarely reduce to a single checkbox. CasePulse
            alternates between two distinct decision formats:
          </p>

          <div className="divide-y divide-border-subtle border-y border-border-subtle">
            <div className="py-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink-primary mb-1.5">
                <CircleDot
                  className="w-4 h-4 text-format-mcq-ink"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Single-Select (MCQ)</span>
              </div>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Choose the single sharpest diagnosis or recommendation. Ideal
                for pinpointing the primary bottleneck, financial distortion, or
                root cause when executives only get one shot.
              </p>
            </div>

            <div className="py-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink-primary mb-1.5">
                <CheckSquare
                  className="w-4 h-4 text-format-msq-ink"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Multi-Select (MSQ)</span>
              </div>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Select every sound lever that belongs in the plan while steering
                clear of traps. After submitting, CasePulse distinguishes an{" "}
                <strong className="text-ink-primary">Exact Match</strong> (all
                right levers, zero traps) from a{" "}
                <strong className="text-ink-primary">Partial Match</strong>{" "}
                (showing exactly how many were right, missed, or traps chosen).
              </p>
            </div>
          </div>
        </section>

        {/* Section 4: Privacy & Zero-Paywall */}
        <section>
          <h2 className="type-h2 font-semibold text-ink-primary mb-3">
            Free, open, and private by default
          </h2>
          <p className="text-[15.5px] sm:text-base leading-[1.78] text-ink-primary/90">
            CasePulse requires no login wall, no subscription, and no API keys.
            Every solved response, daily streak, bookmark, and theme preference
            remains strictly inside your own browser&apos;s{" "}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-subtle border border-border-subtle">
              localStorage
            </code>
            . Share any filtered archive link freely with study groups, MBA
            peers, or analyst cohorts.
          </p>
        </section>

        <div className="pt-8 border-t border-border-subtle flex flex-wrap items-center gap-3">
          <Link
            to="/daily"
            className="group inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-lg bg-accent hover:bg-accent-hover text-accent-ink text-sm font-medium transition-colors"
          >
            <span>Start Today&apos;s Drop</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 md:group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
          <Link
            to="/explore"
            className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 rounded-lg border border-border-subtle bg-elevated text-ink-primary hover:bg-subtle hover:border-border-strong text-sm font-medium transition-colors duration-150"
          >
            Explore All Cases
          </Link>
        </div>
      </div>
    </div>
  );
}
