import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { CasesProvider } from "./context/CasesContext";
import { ProgressProvider } from "./context/ProgressContext";
import { ThemeProvider } from "./context/ThemeContext";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";

// Route-level code splitting keeps the initial `/` LCP bundle lean
const DailyDropPage = lazy(() =>
  import("./pages/DailyDropPage").then((m) => ({ default: m.DailyDropPage }))
);
const ExplorePage = lazy(() =>
  import("./pages/ExplorePage").then((m) => ({ default: m.ExplorePage }))
);
const CaseDetailPage = lazy(() =>
  import("./pages/CaseDetailPage").then((m) => ({ default: m.CaseDetailPage }))
);
const ProgressPage = lazy(() =>
  import("./pages/ProgressPage").then((m) => ({ default: m.ProgressPage }))
);
const AboutPage = lazy(() =>
  import("./pages/AboutPage").then((m) => ({ default: m.AboutPage }))
);

function RouteFallback() {
  return (
    <div
      className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center"
      role="status"
      aria-live="polite"
    >
      <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
        Loading edition…
      </p>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <ThemeProvider>
          <CasesProvider>
            <ProgressProvider>
              <BrowserRouter>
                <ScrollToTop />
                <Layout>
                  <Suspense fallback={<RouteFallback />}>
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/daily" element={<DailyDropPage />} />
                      <Route path="/explore" element={<ExplorePage />} />
                      <Route path="/case/:id" element={<CaseDetailPage />} />
                      <Route path="/progress" element={<ProgressPage />} />
                      <Route path="/about" element={<AboutPage />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </Suspense>
                </Layout>
              </BrowserRouter>
            </ProgressProvider>
          </CasesProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </MotionConfig>
  );
}
