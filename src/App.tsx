import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { CasesProvider } from "./context/CasesContext";
import { ProgressProvider } from "./context/ProgressContext";
import { ThemeProvider } from "./context/ThemeContext";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";
import { DailyDropPage } from "./pages/DailyDropPage";
import { ExplorePage } from "./pages/ExplorePage";
import { CaseDetailPage } from "./pages/CaseDetailPage";
import { ProgressPage } from "./pages/ProgressPage";
import { AboutPage } from "./pages/AboutPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <CasesProvider>
          <ProgressProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Layout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/daily" element={<DailyDropPage />} />
                  <Route path="/explore" element={<ExplorePage />} />
                  <Route path="/case/:id" element={<CaseDetailPage />} />
                  <Route path="/progress" element={<ProgressPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Layout>
            </BrowserRouter>
          </ProgressProvider>
        </CasesProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
