import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  BarChart3,
  BookOpen,
  Calendar,
  Compass,
  Info,
  Moon,
  Sun,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useCases } from "../context/CasesContext";

const NAV_ITEMS = [
  { to: "/daily", label: "Today", icon: Calendar, match: (p: string) => p.startsWith("/daily") },
  { to: "/explore", label: "Explore", icon: Compass, match: (p: string) => p.startsWith("/explore") || p.startsWith("/case/") },
  { to: "/progress", label: "Progress", icon: BarChart3, match: (p: string) => p.startsWith("/progress") },
  { to: "/about", label: "About", icon: Info, match: (p: string) => p.startsWith("/about") },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const { cases } = useCases();
  const { pathname } = useLocation();

  const isReadingRoute =
    pathname.startsWith("/case/") || pathname.startsWith("/daily");

  // Smooth top reading progress hairline on case/solver routes
  const [readProgress, setReadProgress] = useState(0);
  useEffect(() => {
    if (!isReadingRoute) {
      setReadProgress(0);
      return;
    }

    let rafId = 0;
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(1, Math.max(0, scrollTop / docHeight)));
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

  // Sliding active underline indicator in desktop nav
  const navRef = useRef<HTMLElement | null>(null);
  const linkRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
  const [indicator, setIndicator] = useState<{
    left: number;
    width: number;
    visible: boolean;
  }>({ left: 0, width: 0, visible: false });

  useLayoutEffect(() => {
    const activeItem = NAV_ITEMS.find((item) => item.match(pathname));
    const navEl = navRef.current;
    const linkEl = activeItem ? linkRefs.current.get(activeItem.to) : null;

    if (!navEl || !linkEl) {
      setIndicator((prev) => ({ ...prev, visible: false }));
      return;
    }

    const navRect = navEl.getBoundingClientRect();
    const linkRect = linkEl.getBoundingClientRect();
    setIndicator({
      left: linkRect.left - navRect.left,
      width: linkRect.width,
      visible: true,
    });
  }, [pathname]);

  useEffect(() => {
    const onResize = () => {
      const activeItem = NAV_ITEMS.find((item) => item.match(pathname));
      const navEl = navRef.current;
      const linkEl = activeItem ? linkRefs.current.get(activeItem.to) : null;
      if (!navEl || !linkEl) return;
      const navRect = navEl.getBoundingClientRect();
      const linkRect = linkEl.getBoundingClientRect();
      setIndicator({
        left: linkRect.left - navRect.left,
        width: linkRect.width,
        visible: true,
      });
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors duration-200">
      {/* Publication Masthead + Slim Nav Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
        {/* Reading / scroll progress hairline on case/solver routes */}
        {isReadingRoute && (
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-0 h-[2px] bg-transparent overflow-hidden pointer-events-none"
          >
            <div
              className="h-full bg-[var(--accent)] origin-left transition-transform duration-100 ease-out"
              style={{ transform: `scaleX(${readProgress})` }}
            />
          </div>
        )}

        <div className="max-w-6xl mx-auto h-12 md:h-14 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Editorial Wordmark */}
          <Link
            to="/"
            className="font-serif text-xl md:text-[22px] font-semibold tracking-tight text-[var(--ink-primary)] whitespace-nowrap shrink-0 rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
          >
            CasePulse
          </Link>

          {/* Zone 2: 4 focused primary destinations (md+) with sliding underline */}
          <nav
            ref={navRef}
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 relative h-full"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = item.match(pathname);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  ref={(el) => {
                    if (el) {
                      linkRefs.current.set(item.to, el);
                    } else {
                      linkRefs.current.delete(item.to);
                    }
                  }}
                  className={`inline-flex items-center h-full px-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-[var(--accent)] rounded ${
                    isActive
                      ? "text-[var(--accent)]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {item.label}
                </NavLink>
              );
            })}

            {/* Spring-damped sliding editorial indicator */}
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-[2px] bg-[var(--accent)] pointer-events-none transition-[transform,width,opacity] duration-[260ms]"
              style={{
                transitionTimingFunction: "var(--ease-editorial)",
                transform: `translate3d(${indicator.left}px, 0, 0)`,
                width: `${indicator.width}px`,
                opacity: indicator.visible ? 1 : 0,
              }}
            />
          </nav>

          {/* Zone 3: Clean Theme Toggle */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light newsprint theme"
                  : "Switch to dark espresso theme"
              }
              title={
                theme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] transition-colors duration-150 cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
              ) : (
                <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Smooth non-blocking route transition container */}
      <main className="flex-1 pb-16 md:pb-0">
        <div key={pathname} className="route-enter">
          {children}
        </div>
      </main>

      {/* Cohesive Editorial Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/65 pb-16 md:pb-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
            <div className="md:col-span-5">
              <Link
                to="/"
                className="font-serif text-2xl font-semibold tracking-tight text-[var(--ink-primary)]"
              >
                CasePulse
              </Link>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] max-w-sm">
                An independent, free daily journal for building sharper business
                judgment across finance, strategy, operations, product, and
                accounting. No paywalls, no accounts, stored privately on your
                device.
              </p>
              <p className="mt-4 text-xs text-[var(--ink-secondary)] tabular-nums">
                {cases.length} curated cases in the public archive
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-semibold tracking-wider text-[var(--ink-secondary)] uppercase mb-4">
                Read &amp; Practice
              </h3>
              <ul className="space-y-1 text-sm">
                <li>
                  <Link
                    to="/daily"
                    className="inline-flex items-center min-h-[36px] text-[var(--ink-primary)]/85 hover:text-[var(--accent)] transition-colors"
                  >
                    Today&apos;s Drop
                  </Link>
                </li>
                <li>
                  <Link
                    to="/explore"
                    className="inline-flex items-center min-h-[36px] text-[var(--ink-primary)]/85 hover:text-[var(--accent)] transition-colors"
                  >
                    Explore Archive
                  </Link>
                </li>
                <li>
                  <Link
                    to="/progress"
                    className="inline-flex items-center min-h-[36px] text-[var(--ink-primary)]/85 hover:text-[var(--accent)] transition-colors"
                  >
                    My Progress
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about"
                    className="inline-flex items-center min-h-[36px] text-[var(--ink-primary)]/85 hover:text-[var(--accent)] transition-colors"
                  >
                    Methodology &amp; About
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-semibold tracking-wider text-[var(--ink-secondary)] uppercase mb-4">
                Case Formats
              </h3>
              <ul className="space-y-1 text-sm">
                <li>
                  <Link
                    to="/explore?type=New+Question"
                    className="inline-flex items-center min-h-[36px] text-[var(--ink-primary)]/85 hover:text-[var(--accent)] transition-colors"
                  >
                    New Questions
                  </Link>
                </li>
                <li>
                  <Link
                    to="/explore?type=Nuanced+Take"
                    className="inline-flex items-center min-h-[36px] text-[var(--ink-primary)]/85 hover:text-[var(--accent)] transition-colors"
                  >
                    Nuanced Takes
                  </Link>
                </li>
                <li>
                  <Link
                    to="/explore?type=Real-World+Case"
                    className="inline-flex items-center min-h-[36px] text-[var(--ink-primary)]/85 hover:text-[var(--accent)] transition-colors"
                  >
                    Real-World Cases
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--ink-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              CasePulse — Free public business case archive
            </span>
            <span>Progress saved locally in your browser</span>
          </div>
        </div>
      </footer>

      {/* Thumb-friendly Fixed Bottom Navigation Bar (<768px) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-md"
      >
        <div className="grid grid-cols-4 h-full max-w-md mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.match(pathname);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] font-medium transition-colors duration-150 ${
                  isActive
                    ? "text-[var(--accent)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-5 h-[2px] bg-[var(--accent)] rounded-b"
                  />
                )}
                <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                <span className="leading-none">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
