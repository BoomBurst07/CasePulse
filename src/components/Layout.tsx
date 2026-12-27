import React, { memo, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  BarChart3,
  BookOpen,
  Calendar,
  Compass,
  Flame,
  Info,
  Moon,
  Sun,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useCases } from "../context/CasesContext";
import { useProgress } from "../context/ProgressContext";
import {
  EDITORIAL_EASE,
  EDITORIAL_SPRING,
  PageTransition,
} from "./MotionPrimitives";

const NAV_ITEMS = [
  {
    to: "/daily",
    label: "Today",
    icon: Calendar,
    match: (p: string) => p.startsWith("/daily"),
  },
  {
    to: "/explore",
    label: "Explore",
    icon: Compass,
    match: (p: string) => p.startsWith("/explore") || p.startsWith("/case/"),
  },
  {
    to: "/progress",
    label: "Progress",
    icon: BarChart3,
    match: (p: string) => p.startsWith("/progress"),
  },
  {
    to: "/about",
    label: "About",
    icon: Info,
    match: (p: string) => p.startsWith("/about"),
  },
] as const;

const HeaderStreakBadge = memo(function HeaderStreakBadge() {
  const { currentStreak } = useProgress();
  return (
    <Link
      to="/progress"
      aria-label={`Current streak: ${currentStreak} ${
        currentStreak === 1 ? "day" : "days"
      }. View progress.`}
      className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-[34px] px-2.5 rounded-lg border border-border-subtle bg-elevated hover:border-border-strong text-xs font-medium text-ink-primary transition-colors duration-150 whitespace-nowrap shrink-0"
    >
      <Flame
        className="w-3.5 h-3.5 text-warn-ink shrink-0"
        aria-hidden="true"
      />
      <span className="font-mono font-medium tabular-nums">
        {currentStreak}d
      </span>
    </Link>
  );
});

const FooterArchiveCount = memo(function FooterArchiveCount() {
  const { cases } = useCases();
  return (
    <p className="mt-4 font-mono text-xs text-ink-muted tabular-nums">
      {cases.length} {cases.length === 1 ? "case" : "cases"} in the public archive
    </p>
  );
});

const ThemeToggleButton = memo(function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        isDark
          ? "Switch to light alabaster theme"
          : "Switch to dark obsidian theme"
      }
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="relative inline-flex items-center justify-center w-11 h-11 rounded-lg text-ink-secondary hover:text-ink-primary hover:bg-subtle transition-colors duration-150 cursor-pointer shrink-0"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ opacity: 0, rotate: -28, scale: 0.82 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 28, scale: 0.82 }}
          transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
          className="inline-flex items-center justify-center"
        >
          {isDark ? (
            <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
          ) : (
            <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );
});

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const isReadingRoute =
    pathname.startsWith("/case/") || pathname.startsWith("/daily");

  // Flip a single boolean when scrolled past masthead threshold (avoids per-pixel re-renders)
  const [isScrolled, setIsScrolled] = useState(false);
  useEffect(() => {
    const updateScrolled = () => {
      const next = window.scrollY > 8;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };
    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });
    return () => window.removeEventListener("scroll", updateScrolled);
  }, []);

  // Reading progress hairline driven directly via ref (zero React re-renders on scroll)
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const bar = progressBarRef.current;
    if (!isReadingRoute) {
      if (bar) bar.style.transform = "scaleX(0)";
      return;
    }

    let rafId = 0;
    const updateProgress = () => {
      const node = progressBarRef.current;
      if (!node) return;
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio =
        docHeight <= 0 ? 0 : Math.min(1, Math.max(0, scrollTop / docHeight));
      node.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isReadingRoute, pathname]);

  return (
    <div className="min-h-dvh flex flex-col bg-canvas text-ink-primary transition-colors duration-200">
      {/* Authoritative Minimal Masthead Header */}
      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
          isScrolled
            ? "bg-canvas/90 backdrop-blur-md border-border-subtle"
            : "bg-canvas border-border-subtle/50"
        }`}
      >
        {/* Reading / scroll progress hairline on case/solver routes */}
        {isReadingRoute && (
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-0 h-[2px] overflow-hidden pointer-events-none"
          >
            <div
              ref={progressBarRef}
              className="h-full bg-accent origin-left"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        )}

        <div className="max-w-6xl mx-auto h-14 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Editorial Wordmark */}
          <Link
            to="/"
            className="font-serif text-[21px] md:text-[22px] font-semibold tracking-tight text-ink-primary whitespace-nowrap shrink-0 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            CasePulse
          </Link>

          {/* Zone 2: Desktop Primary Destinations with Continuous layoutId Hairline */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 h-full"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = item.match(pathname);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative inline-flex items-center h-full px-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-accent rounded ${
                    isActive
                      ? "text-accent"
                      : "text-ink-secondary hover:text-ink-primary"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-indicator"
                      transition={EDITORIAL_SPRING}
                      aria-hidden="true"
                      className="absolute bottom-0 inset-x-0 h-[2px] bg-accent pointer-events-none"
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Zone 3: Tabular Streak Badge + Animated Theme Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <HeaderStreakBadge />
            <ThemeToggleButton />
          </div>
        </div>
      </header>

      {/* GPU-only non-blocking route transition */}
      <main className="flex-1">
        <PageTransition routeKey={pathname}>{children}</PageTransition>
      </main>

      {/* Editorial Footer (safe-area cleared above fixed mobile nav) */}
      <footer className="border-t border-border-subtle bg-subtle/60 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
            <div className="md:col-span-5">
              <Link
                to="/"
                className="font-serif text-2xl font-semibold tracking-tight text-ink-primary"
              >
                CasePulse
              </Link>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary max-w-sm">
                A free, independent daily journal for building sharper business
                judgment across finance, strategy, operations, product, and
                accounting. No paywalls, no accounts, stored locally on your
                device.
              </p>
              <FooterArchiveCount />
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-semibold tracking-wider text-ink-muted uppercase mb-3">
                Journal
              </h3>
              <ul className="space-y-0.5 text-sm">
                <li>
                  <Link
                    to="/daily"
                    className="inline-flex items-center min-h-[44px] sm:min-h-[36px] text-ink-secondary hover:text-accent transition-colors"
                  >
                    Today&apos;s Drop
                  </Link>
                </li>
                <li>
                  <Link
                    to="/explore"
                    className="inline-flex items-center min-h-[44px] sm:min-h-[36px] text-ink-secondary hover:text-accent transition-colors"
                  >
                    Explore Archive
                  </Link>
                </li>
                <li>
                  <Link
                    to="/progress"
                    className="inline-flex items-center min-h-[44px] sm:min-h-[36px] text-ink-secondary hover:text-accent transition-colors"
                  >
                    My Progress
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about"
                    className="inline-flex items-center min-h-[44px] sm:min-h-[36px] text-ink-secondary hover:text-accent transition-colors"
                  >
                    Methodology &amp; About
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-semibold tracking-wider text-ink-muted uppercase mb-3">
                Case Formats
              </h3>
              <ul className="space-y-0.5 text-sm">
                <li>
                  <Link
                    to="/explore?type=New+Question"
                    className="inline-flex items-center min-h-[44px] sm:min-h-[36px] text-ink-secondary hover:text-accent transition-colors"
                  >
                    New Questions
                  </Link>
                </li>
                <li>
                  <Link
                    to="/explore?type=Nuanced+Take"
                    className="inline-flex items-center min-h-[44px] sm:min-h-[36px] text-ink-secondary hover:text-accent transition-colors"
                  >
                    Nuanced Takes
                  </Link>
                </li>
                <li>
                  <Link
                    to="/explore?type=Real-World+Case"
                    className="inline-flex items-center min-h-[44px] sm:min-h-[36px] text-ink-secondary hover:text-accent transition-colors"
                  >
                    Real-World Cases
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-border-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              CasePulse — Open business case archive
            </span>
            <span>All progress saved privately in this browser</span>
          </div>
        </div>
      </footer>

      {/* Calm Tactile Bottom Navigation Bar (<768px) with safe-area clearance */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border-subtle bg-canvas/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 max-w-md mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.match(pathname);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex flex-col items-center justify-center min-h-[56px] text-[11px] font-medium transition-colors duration-150 ${
                  isActive
                    ? "text-accent"
                    : "text-ink-secondary hover:text-ink-primary"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-nav-indicator"
                    transition={EDITORIAL_SPRING}
                    aria-hidden="true"
                    className="absolute top-0 inset-x-4 h-[2px] bg-accent rounded-b"
                  />
                )}
                <motion.span
                  whileTap={{ scale: 0.94 }}
                  transition={{ duration: 0.12, ease: EDITORIAL_EASE }}
                  className="flex flex-col items-center justify-center gap-1 w-full h-full"
                >
                  <Icon
                    className="w-[18px] h-[18px]"
                    strokeWidth={isActive ? 2.1 : 1.75}
                    aria-hidden="true"
                  />
                  <span className="leading-none">{item.label}</span>
                </motion.span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
