import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { CaseItem, OptionId, SolvedRecord, UserProgress } from "../types/case";
import { computeStreak, evaluateSubmission, getIstDateKey } from "../utils/caseLogic";
import {
  safeGetStorageItem,
  safeRemoveStorageItem,
  safeSetStorageItem,
} from "../utils/storage";

const STORAGE_KEY = "casepulse_progress_v1";

const EMPTY_PROGRESS: UserProgress = {
  solvedById: {},
  bookmarkedIds: [],
  solvedDates: [],
};

function loadInitialProgress(): UserProgress {
  const raw = safeGetStorageItem(STORAGE_KEY);
  if (!raw) return EMPTY_PROGRESS;

  try {
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    if (!parsed || typeof parsed !== "object") return EMPTY_PROGRESS;

    const solvedById =
      parsed.solvedById && typeof parsed.solvedById === "object"
        ? (parsed.solvedById as Record<string, SolvedRecord>)
        : {};
    const bookmarkedIds = Array.isArray(parsed.bookmarkedIds)
      ? parsed.bookmarkedIds.filter((id): id is string => typeof id === "string")
      : [];
    const solvedDates = Array.isArray(parsed.solvedDates)
      ? parsed.solvedDates.filter((d): d is string => typeof d === "string")
      : [];

    return { solvedById, bookmarkedIds, solvedDates };
  } catch {
    return EMPTY_PROGRESS;
  }
}

interface ProgressContextValue {
  progress: UserProgress;
  currentStreak: number;
  recordAttempt: (item: CaseItem, selectedOptionIds: OptionId[]) => SolvedRecord;
  toggleBookmark: (caseId: string) => void;
  isBookmarked: (caseId: string) => boolean;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(loadInitialProgress);

  const persist = useCallback((next: UserProgress) => {
    setProgress(next);
    safeSetStorageItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const recordAttempt = useCallback(
    (item: CaseItem, selectedOptionIds: OptionId[]): SolvedRecord => {
      const evaluation = evaluateSubmission(item, selectedOptionIds);
      const todayKey = getIstDateKey();
      const record: SolvedRecord = {
        caseId: item.id,
        selectedOptionIds: Array.from(new Set(selectedOptionIds)),
        isExactMatch: evaluation.isExactMatch,
        correctChosenCount: evaluation.correctChosenCount,
        missedCount: evaluation.missedCount,
        trapChosenCount: evaluation.trapChosenCount,
        totalCorrectCount: evaluation.totalCorrectCount,
        solvedAt: new Date().toISOString(),
        solvedDateKey: todayKey,
      };

      setProgress((prev) => {
        const solvedDates = prev.solvedDates.includes(todayKey)
          ? prev.solvedDates
          : [...prev.solvedDates, todayKey].sort();
        const next: UserProgress = {
          ...prev,
          solvedById: {
            ...prev.solvedById,
            [item.id]: record,
          },
          solvedDates,
        };
        safeSetStorageItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      });

      return record;
    },
    []
  );

  const toggleBookmark = useCallback((caseId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(caseId);
      const bookmarkedIds = exists
        ? prev.bookmarkedIds.filter((id) => id !== caseId)
        : [caseId, ...prev.bookmarkedIds];
      const next: UserProgress = { ...prev, bookmarkedIds };
      safeSetStorageItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const isBookmarked = useCallback(
    (caseId: string) => progress.bookmarkedIds.includes(caseId),
    [progress.bookmarkedIds]
  );

  const resetProgress = useCallback(() => {
    safeRemoveStorageItem(STORAGE_KEY);
    persist(EMPTY_PROGRESS);
  }, [persist]);

  const value = useMemo<ProgressContextValue>(() => {
    return {
      progress,
      currentStreak: computeStreak(progress.solvedDates),
      recordAttempt,
      toggleBookmark,
      isBookmarked,
      resetProgress,
    };
  }, [progress, recordAttempt, toggleBookmark, isBookmarked, resetProgress]);

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used inside a ProgressProvider");
  }
  return ctx;
}
