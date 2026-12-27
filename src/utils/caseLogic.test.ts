import test from "node:test";
import assert from "node:assert/strict";
import { starterQuestions } from "../data/starterQuestions";
import {
  DEFAULT_FILTERS,
  computeProgressStats,
  computeStreak,
  countActiveFilters,
  evaluateSubmission,
  extractCompanyLabel,
  filterAndSortCases,
  filtersFromSearchParams,
  formatPublishedDate,
  getLatestDailyDrop,
  isValidCaseItem,
  mergeAndSortCases,
  searchParamsFromFilters,
} from "./caseLogic";
import type { CaseItem, UserProgress } from "../types/case";

test("starter dataset satisfies exact editorial distribution requirements", () => {
  assert.equal(starterQuestions.length, 18);

  const types = new Map<string, number>();
  const domains = new Set<string>();
  const professions = new Set<string>();
  const ids = new Set(starterQuestions.map((c) => c.id));

  for (const item of starterQuestions) {
    types.set(item.questionType, (types.get(item.questionType) ?? 0) + 1);
    domains.add(item.domain);
    professions.add(item.profession);
    if (item.questionType === "Nuanced Take") {
      assert.ok(item.evolvesFromId, `${item.id} must have evolvesFromId`);
      assert.ok(
        ids.has(item.evolvesFromId),
        `${item.id} evolvesFromId ${item.evolvesFromId} must exist`
      );
    }
    if (item.questionType === "Real-World Case") {
      assert.ok(item.companyContext.length > 0, `${item.id} must have companyContext`);
    }
  }

  assert.equal(types.get("New Question"), 6);
  assert.equal(types.get("Nuanced Take"), 6);
  assert.equal(types.get("Real-World Case"), 6);
  assert.equal(domains.size, 8);
  assert.equal(professions.size, 8);
});

test("MCQ evaluation distinguishes right decision from trap", () => {
  const mcq = { format: "MCQ" as const, correctOptionIds: ["B" as const] };
  const right = evaluateSubmission(mcq, ["B"]);
  assert.equal(right.isExactMatch, true);
  assert.equal(right.feedbackHeadline, "Right Decision");

  const wrong = evaluateSubmission(mcq, ["A"]);
  assert.equal(wrong.isExactMatch, false);
  assert.equal(wrong.trapChosenCount, 1);
  assert.equal(wrong.missedCount, 1);
});

test("MSQ evaluation reports exact and partial match counts clearly", () => {
  const msq = {
    format: "MSQ" as const,
    correctOptionIds: ["A" as const, "C" as const, "E" as const],
  };
  const exact = evaluateSubmission(msq, ["C", "A", "E"]);
  assert.equal(exact.isExactMatch, true);
  assert.equal(exact.feedbackHeadline, "Exact Match");

  const partial = evaluateSubmission(msq, ["A", "C", "D"]);
  assert.equal(partial.isExactMatch, false);
  assert.equal(partial.correctChosenCount, 2);
  assert.equal(partial.missedCount, 1);
  assert.equal(partial.trapChosenCount, 1);
  assert.equal(partial.feedbackSummary, "2 of 3 right — 1 missed, 1 trap chosen.");
});

test("extractCompanyLabel parses company and year prefix safely", () => {
  assert.equal(
    extractCompanyLabel("Southwest Airlines (2022) — During Winter Storm Elliott..."),
    "Southwest Airlines · 2022"
  );
  assert.equal(
    extractCompanyLabel("Blockbuster & Netflix (2000–2010) — Famous pricing case."),
    "Blockbuster & Netflix · 2000–2010"
  );
  assert.equal(extractCompanyLabel(""), "");
  assert.equal(extractCompanyLabel(undefined), "");
});

test("formatPublishedDate produces IST-friendly readable dates and handles invalid input", () => {
  assert.equal(formatPublishedDate("2026-12-21"), "Dec 21, 2026");
  assert.equal(formatPublishedDate("bad-date"), "Undated");
  assert.equal(formatPublishedDate(""), "Undated");
});

test("computeStreak counts consecutive IST solved dates", () => {
  assert.equal(computeStreak([], "2026-12-21"), 0);
  assert.equal(
    computeStreak(["2026-12-19", "2026-12-20", "2026-12-21"], "2026-12-21"),
    3
  );
  assert.equal(
    computeStreak(["2026-12-19", "2026-12-20"], "2026-12-21"),
    2
  );
  assert.equal(computeStreak(["2026-12-18"], "2026-12-21"), 0);
});

test("mergeAndSortCases deduplicates by id preferring remote and ignores malformed items", () => {
  const override: CaseItem = {
    ...starterQuestions[0],
    title: "Updated Working Capital Case",
  };
  const merged = mergeAndSortCases(starterQuestions, [
    override,
    { id: "BAD" },
    null,
    "oops",
  ]);
  assert.equal(merged.length, starterQuestions.length);
  const found = merged.find((c) => c.id === override.id);
  assert.equal(found?.title, "Updated Working Capital Case");
  assert.ok(merged[0].publishedDate >= merged[merged.length - 1].publishedDate);
});

test("getLatestDailyDrop groups all cases from the most recent date", () => {
  const drop = getLatestDailyDrop(starterQuestions);
  assert.equal(drop.publishedDate, "2026-12-21");
  assert.equal(drop.cases.length, 3);
  assert.ok(drop.cases.every((c) => c.publishedDate === "2026-12-21"));
});

test("filterAndSortCases combines keyword search, facets, status, and sorting", () => {
  const progress: Pick<UserProgress, "solvedById" | "bookmarkedIds"> = {
    solvedById: {
      "CP-013": {
        caseId: "CP-013",
        selectedOptionIds: ["B"],
        isExactMatch: true,
        correctChosenCount: 1,
        missedCount: 0,
        trapChosenCount: 0,
        totalCorrectCount: 1,
        solvedAt: "2026-12-21T08:00:00.000Z",
        solvedDateKey: "2026-12-21",
      },
    },
    bookmarkedIds: ["CP-001", "CP-013"],
  };

  const financeSolved = filterAndSortCases(
    starterQuestions,
    { ...DEFAULT_FILTERS, domain: "Finance", status: "Solved" },
    progress
  );
  assert.equal(financeSolved.length, 1);
  assert.equal(financeSolved[0].id, "CP-013");

  const searchMatches = filterAndSortCases(
    starterQuestions,
    { ...DEFAULT_FILTERS, query: "svb" },
    progress
  );
  assert.equal(searchMatches.length, 1);
  assert.equal(searchMatches[0].id, "CP-013");

  const sortedDiffAsc = filterAndSortCases(
    starterQuestions,
    { ...DEFAULT_FILTERS, sort: "difficulty-asc" },
    progress
  );
  assert.equal(sortedDiffAsc[0].difficulty, "Foundational");
  assert.equal(sortedDiffAsc[sortedDiffAsc.length - 1].difficulty, "Executive");
});

test("URL search param roundtrip preserves active filters and sort", () => {
  const filters = {
    ...DEFAULT_FILTERS,
    query: "liquidity",
    domain: "Finance" as const,
    format: "MSQ" as const,
    sort: "difficulty-desc" as const,
  };
  const params = searchParamsFromFilters(filters);
  const parsed = filtersFromSearchParams(params);
  assert.deepEqual(parsed, filters);
  assert.equal(countActiveFilters(parsed), 3);
});

test("computeProgressStats calculates MCQ/MSQ breakdown and domain mastery", () => {
  const progress: UserProgress = {
    solvedById: {
      "CP-001": {
        caseId: "CP-001",
        selectedOptionIds: ["B"],
        isExactMatch: true,
        correctChosenCount: 1,
        missedCount: 0,
        trapChosenCount: 0,
        totalCorrectCount: 1,
        solvedAt: "2026-12-21T08:00:00.000Z",
        solvedDateKey: "2026-12-21",
      },
      "CP-002": {
        caseId: "CP-002",
        selectedOptionIds: ["A", "B"],
        isExactMatch: false,
        correctChosenCount: 1,
        missedCount: 2,
        trapChosenCount: 1,
        totalCorrectCount: 3,
        solvedAt: "2026-12-21T09:00:00.000Z",
        solvedDateKey: "2026-12-21",
      },
    },
    bookmarkedIds: ["CP-001"],
    solvedDates: ["2026-12-21"],
  };

  const stats = computeProgressStats(starterQuestions, progress);
  assert.equal(stats.totalSolved, 2);
  assert.equal(stats.exactMatches, 1);
  assert.equal(stats.overallAccuracyPct, 50);
  assert.equal(stats.mcq.solved, 1);
  assert.equal(stats.mcq.accuracyPct, 100);
  assert.equal(stats.msq.solved, 1);
  assert.equal(stats.msq.accuracyPct, 0);
  assert.equal(stats.domainMastery.length, 8);
});

test("isValidCaseItem enforces 4-5 unique options and matching correctOptionIds", () => {
  const valid = starterQuestions[0];
  assert.equal(isValidCaseItem(valid), true);

  assert.equal(
    isValidCaseItem({ ...valid, options: valid.options.slice(0, 3) }),
    false
  );
  assert.equal(
    isValidCaseItem({
      ...valid,
      options: [
        ...valid.options,
        { id: "E", text: "Fifth option", trapExplanation: "Valid" },
      ],
    }),
    true
  );
  assert.equal(
    isValidCaseItem({
      ...valid,
      options: [
        ...valid.options,
        { id: "E", text: "Fifth", trapExplanation: "x" },
        { id: "A", text: "Sixth", trapExplanation: "x" },
      ],
    }),
    false
  );
  assert.equal(
    isValidCaseItem({ ...valid, correctOptionIds: ["E"] }),
    false
  );
  assert.equal(
    isValidCaseItem({ ...valid, correctOptionIds: [] }),
    false
  );
  assert.equal(
    isValidCaseItem({
      ...valid,
      options: [
        { ...valid.options[0], text: "   " },
        ...valid.options.slice(1),
      ],
    }),
    false
  );
});
