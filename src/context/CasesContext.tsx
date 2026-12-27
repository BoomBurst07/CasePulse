import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { starterQuestions } from "../data/starterQuestions";
import type { CaseItem } from "../types/case";
import { getLatestDailyDrop, mergeAndSortCases } from "../utils/caseLogic";

interface CasesContextValue {
  cases: CaseItem[];
  casesById: Map<string, CaseItem>;
  dailyDrop: { publishedDate: string; cases: CaseItem[] };
  isLoadingRemote: boolean;
}

const CasesContext = createContext<CasesContextValue | null>(null);

export function CasesProvider({ children }: { children: React.ReactNode }) {
  const [cases, setCases] = useState<CaseItem[]>(() =>
    mergeAndSortCases(starterQuestions, null)
  );
  const [isLoadingRemote, setIsLoadingRemote] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function loadRemoteCases() {
      try {
        const response = await fetch("/data/questions.json", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return;

        const contentType = response.headers.get("content-type") ?? "";
        if (!contentType.includes("json")) return;

        const text = await response.text();
        if (!text.trim()) return;

        const parsed: unknown = JSON.parse(text);
        if (!Array.isArray(parsed)) return;

        if (active) {
          setCases(mergeAndSortCases(starterQuestions, parsed));
        }
      } catch {
        // Silently fall back to starterQuestions when /data/questions.json is absent or offline
      } finally {
        if (active) {
          setIsLoadingRemote(false);
        }
      }
    }

    void loadRemoteCases();
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const value = useMemo<CasesContextValue>(() => {
    const casesById = new Map(cases.map((c) => [c.id, c]));
    const dailyDrop = getLatestDailyDrop(cases);
    return { cases, casesById, dailyDrop, isLoadingRemote };
  }, [cases, isLoadingRemote]);

  return (
    <CasesContext.Provider value={value}>{children}</CasesContext.Provider>
  );
}

export function useCases(): CasesContextValue {
  const ctx = useContext(CasesContext);
  if (!ctx) {
    throw new Error("useCases must be used inside a CasesProvider");
  }
  return ctx;
}
