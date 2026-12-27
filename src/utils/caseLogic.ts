import {
  ALL_DIFFICULTIES,
  ALL_DOMAINS,
  ALL_FORMATS,
  ALL_PROFESSIONS,
  ALL_QUESTION_TYPES,
  ALL_STATUS_FILTERS,
  type ArchiveFilters,
  type CaseDifficulty,
  type CaseDomain,
  type CaseFormat,
  type CaseItem,
  type CaseProfession,
  type OptionId,
  type QuestionType,
  type SortOption,
  type StatusFilter,
  type UserProgress,
} from "../types/case";

export interface SubmissionEvaluation {
  isExactMatch: boolean;
  correctChosenCount: number;
  missedCount: number;
  trapChosenCount: number;
  totalCorrectCount: number;
  feedbackHeadline: string;
  feedbackSummary: string;
}

const VALID_OPTION_IDS = new Set<OptionId>(["A", "B", "C", "D", "E"]);
const DIFFICULTY_RANK: Record<CaseDifficulty, number> = {
  Foundational: 1,
  Intermediate: 2,
  Executive: 3,
};
const TYPE_RANK: Record<QuestionType, number> = {
  "New Question": 1,
  "Nuanced Take": 2,
  "Real-World Case": 3,
};

export const DEFAULT_FILTERS: ArchiveFilters = {
  query: "",
  questionType: "",
  domain: "",
  profession: "",
  format: "",
  difficulty: "",
  status: "All",
  sort: "newest",
};

export function evaluateSubmission(
  item: Pick<CaseItem, "format" | "correctOptionIds">,
  selectedIds: OptionId[]
): SubmissionEvaluation {
  const uniqueSelected = Array.from(new Set(selectedIds));
  const correctSet = new Set(item.correctOptionIds);

  let correctChosenCount = 0;
  let trapChosenCount = 0;
  for (const id of uniqueSelected) {
    if (correctSet.has(id)) {
      correctChosenCount += 1;
    } else {
      trapChosenCount += 1;
    }
  }

  const totalCorrectCount = correctSet.size;
  const missedCount = Math.max(0, totalCorrectCount - correctChosenCount);
  const isExactMatch =
    totalCorrectCount > 0 &&
    correctChosenCount === totalCorrectCount &&
    trapChosenCount === 0;

  if (isExactMatch) {
    return {
      isExactMatch: true,
      correctChosenCount,
      missedCount: 0,
      trapChosenCount: 0,
      totalCorrectCount,
      feedbackHeadline:
        item.format === "MSQ" ? "Exact Match" : "Right Decision",
      feedbackSummary:
        item.format === "MSQ"
          ? `All ${totalCorrectCount} right levers selected with zero traps chosen.`
          : "You avoided the distractors and identified the core driver.",
    };
  }

  if (item.format === "MSQ") {
    const parts: string[] = [];
    if (missedCount > 0) parts.push(`${missedCount} missed`);
    if (trapChosenCount > 0) {
      parts.push(
        `${trapChosenCount} ${trapChosenCount === 1 ? "trap" : "traps"} chosen`
      );
    }
    const label = correctChosenCount > 0 ? "Partial Match" : "Missed the Mark";
    return {
      isExactMatch: false,
      correctChosenCount,
      missedCount,
      trapChosenCount,
      totalCorrectCount,
      feedbackHeadline: label,
      feedbackSummary: `${correctChosenCount} of ${totalCorrectCount} right${
        parts.length ? ` — ${parts.join(", ")}` : ""
      }.`,
    };
  }

  return {
    isExactMatch: false,
    correctChosenCount: 0,
    missedCount: totalCorrectCount,
    trapChosenCount,
    totalCorrectCount,
    feedbackHeadline: "Trap Selected",
    feedbackSummary:
      "Your pick captures a common business blind spot. Compare the options below.",
  };
}

export function extractCompanyLabel(companyContext?: string): string {
  const raw = (companyContext ?? "").trim();
  if (!raw) return "";

  const prefix = raw.split(/\s+[—–-]\s+|\s*:\s+/)[0]?.trim() ?? raw;
  const match = prefix.match(/^(.+?)\s*\(([^)]+)\)$/);
  if (match) {
    return `${match[1].trim()} · ${match[2].trim()}`;
  }
  return prefix.length > 36 ? `${prefix.slice(0, 33).trim()}…` : prefix;
}

export function formatPublishedDate(dateStr?: string): string {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
    return "Undated";
  }
  const [year, month, day] = dateStr.trim().split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day, 6, 30, 0)); // midday IST
  if (Number.isNaN(utc.getTime())) return "Undated";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(utc);
}

export function getIstDateKey(date: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(date); // YYYY-MM-DD
}

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export function computeStreak(
  solvedDates: string[],
  referenceDateKey: string = getIstDateKey()
): number {
  const validSet = new Set(
    solvedDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
  );
  if (validSet.size === 0) return 0;

  let cursor = referenceDateKey;
  if (!validSet.has(cursor)) {
    const yesterday = shiftDateKey(referenceDateKey, -1);
    if (!validSet.has(yesterday)) {
      return 0;
    }
    cursor = yesterday;
  }

  let streak = 0;
  while (validSet.has(cursor)) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}

export function isValidCaseItem(value: unknown): value is CaseItem {
  if (!value || typeof value !== "object") return false;
  const obj = value as Record<string, unknown>;

  if (typeof obj.id !== "string" || obj.id.trim().length === 0) return false;
  if (typeof obj.publishedDate !== "string") return false;
  if (typeof obj.title !== "string" || obj.title.trim().length === 0) {
    return false;
  }
  if (typeof obj.scenario !== "string" || obj.scenario.trim().length === 0) {
    return false;
  }
  if (!ALL_FORMATS.includes(obj.format as CaseFormat)) return false;
  if (!ALL_DIFFICULTIES.includes(obj.difficulty as CaseDifficulty)) return false;
  if (!ALL_QUESTION_TYPES.includes(obj.questionType as QuestionType)) {
    return false;
  }
  if (!ALL_DOMAINS.includes(obj.domain as CaseDomain)) return false;
  if (!ALL_PROFESSIONS.includes(obj.profession as CaseProfession)) return false;
  if (typeof obj.keyFramework !== "string") return false;
  if (typeof obj.executiveDebrief !== "string") return false;

  if (
    !Array.isArray(obj.options) ||
    obj.options.length < 4 ||
    obj.options.length > 5
  ) {
    return false;
  }
  const seenOptionIds = new Set<OptionId>();
  for (const opt of obj.options) {
    if (!opt || typeof opt !== "object") return false;
    const o = opt as Record<string, unknown>;
    if (!VALID_OPTION_IDS.has(o.id as OptionId)) return false;
    if (seenOptionIds.has(o.id as OptionId)) return false;
    if (
      typeof o.text !== "string" ||
      o.text.trim().length === 0 ||
      typeof o.trapExplanation !== "string"
    ) {
      return false;
    }
    seenOptionIds.add(o.id as OptionId);
  }

  if (
    !Array.isArray(obj.correctOptionIds) ||
    obj.correctOptionIds.length === 0 ||
    !obj.correctOptionIds.every(
      (id) =>
        VALID_OPTION_IDS.has(id as OptionId) &&
        seenOptionIds.has(id as OptionId)
    )
  ) {
    return false;
  }

  return true;
}

export function normalizeCaseItem(raw: CaseItem): CaseItem {
  return {
    ...raw,
    id: raw.id.trim(),
    publishedDate: (raw.publishedDate ?? "").trim(),
    title: raw.title.trim(),
    scenario: raw.scenario.trim(),
    keyFramework: (raw.keyFramework ?? "").trim(),
    executiveDebrief: (raw.executiveDebrief ?? "").trim(),
    companyContext:
      typeof raw.companyContext === "string" ? raw.companyContext.trim() : "",
    evolvesFromId:
      typeof raw.evolvesFromId === "string" ? raw.evolvesFromId.trim() : "",
  };
}

export function mergeAndSortCases(
  starter: CaseItem[],
  remote: unknown
): CaseItem[] {
  const byId = new Map<string, CaseItem>();

  for (const item of starter) {
    if (isValidCaseItem(item)) {
      const normalized = normalizeCaseItem(item);
      byId.set(normalized.id, normalized);
    }
  }

  if (Array.isArray(remote)) {
    for (const candidate of remote) {
      if (isValidCaseItem(candidate)) {
        const normalized = normalizeCaseItem(candidate);
        byId.set(normalized.id, normalized); // prefer remote version on ID collision
      }
    }
  }

  return sortCases(Array.from(byId.values()), "newest");
}

export function sortCases(cases: CaseItem[], sort: SortOption): CaseItem[] {
  const copy = [...cases];
  copy.sort((a, b) => {
    switch (sort) {
      case "oldest":
        return (
          a.publishedDate.localeCompare(b.publishedDate) ||
          a.id.localeCompare(b.id)
        );
      case "difficulty-asc":
        return (
          DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty] ||
          b.publishedDate.localeCompare(a.publishedDate) ||
          b.id.localeCompare(a.id)
        );
      case "difficulty-desc":
        return (
          DIFFICULTY_RANK[b.difficulty] - DIFFICULTY_RANK[a.difficulty] ||
          b.publishedDate.localeCompare(a.publishedDate) ||
          b.id.localeCompare(a.id)
        );
      case "question-type":
        return (
          TYPE_RANK[a.questionType] - TYPE_RANK[b.questionType] ||
          b.publishedDate.localeCompare(a.publishedDate) ||
          a.id.localeCompare(b.id)
        );
      case "domain-asc":
        return (
          a.domain.localeCompare(b.domain) ||
          b.publishedDate.localeCompare(a.publishedDate) ||
          a.id.localeCompare(b.id)
        );
      case "profession-asc":
        return (
          a.profession.localeCompare(b.profession) ||
          b.publishedDate.localeCompare(a.publishedDate) ||
          a.id.localeCompare(b.id)
        );
      case "newest":
      default:
        return (
          b.publishedDate.localeCompare(a.publishedDate) ||
          b.id.localeCompare(a.id)
        );
    }
  });
  return copy;
}

export function filterAndSortCases(
  cases: CaseItem[],
  filters: ArchiveFilters,
  progress: Pick<UserProgress, "solvedById" | "bookmarkedIds">
): CaseItem[] {
  const q = filters.query.trim().toLowerCase();
  const bookmarkedSet = new Set(progress.bookmarkedIds);

  const filtered = cases.filter((item) => {
    if (filters.questionType && item.questionType !== filters.questionType) {
      return false;
    }
    if (filters.domain && item.domain !== filters.domain) {
      return false;
    }
    if (filters.profession && item.profession !== filters.profession) {
      return false;
    }
    if (filters.format && item.format !== filters.format) {
      return false;
    }
    if (filters.difficulty && item.difficulty !== filters.difficulty) {
      return false;
    }

    const isSolved = Boolean(progress.solvedById[item.id]);
    const isBookmarked = bookmarkedSet.has(item.id);
    if (filters.status === "Solved" && !isSolved) return false;
    if (filters.status === "Unsolved" && isSolved) return false;
    if (filters.status === "Bookmarked" && !isBookmarked) return false;

    if (q) {
      const haystack = [
        item.id,
        item.title,
        item.scenario,
        item.companyContext,
        item.keyFramework,
        item.domain,
        item.profession,
        item.questionType,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  return sortCases(filtered, filters.sort);
}

export function getLatestDailyDrop(cases: CaseItem[]): {
  publishedDate: string;
  cases: CaseItem[];
} {
  if (cases.length === 0) {
    return { publishedDate: "", cases: [] };
  }
  const latestDate = cases.reduce(
    (max, item) => (item.publishedDate > max ? item.publishedDate : max),
    cases[0].publishedDate
  );
  const dailyCases = cases
    .filter((item) => item.publishedDate === latestDate)
    .sort((a, b) => a.id.localeCompare(b.id));

  return { publishedDate: latestDate, cases: dailyCases };
}

export function countActiveFilters(filters: ArchiveFilters): number {
  let count = 0;
  if (filters.query.trim()) count += 1;
  if (filters.questionType) count += 1;
  if (filters.domain) count += 1;
  if (filters.profession) count += 1;
  if (filters.format) count += 1;
  if (filters.difficulty) count += 1;
  if (filters.status !== "All") count += 1;
  return count;
}

const VALID_SORTS = new Set<SortOption>([
  "newest",
  "oldest",
  "difficulty-asc",
  "difficulty-desc",
  "question-type",
  "domain-asc",
  "profession-asc",
]);

export function filtersFromSearchParams(
  params: URLSearchParams
): ArchiveFilters {
  const rawType = params.get("type") ?? "";
  const rawDomain = params.get("domain") ?? "";
  const rawProfession = params.get("profession") ?? "";
  const rawFormat = params.get("format") ?? "";
  const rawDifficulty = params.get("difficulty") ?? "";
  const rawStatus = params.get("status") ?? "All";
  const rawSort = params.get("sort") ?? "newest";

  return {
    query: params.get("q") ?? "",
    questionType: ALL_QUESTION_TYPES.includes(rawType as QuestionType)
      ? (rawType as QuestionType)
      : "",
    domain: ALL_DOMAINS.includes(rawDomain as CaseDomain)
      ? (rawDomain as CaseDomain)
      : "",
    profession: ALL_PROFESSIONS.includes(rawProfession as CaseProfession)
      ? (rawProfession as CaseProfession)
      : "",
    format: ALL_FORMATS.includes(rawFormat as CaseFormat)
      ? (rawFormat as CaseFormat)
      : "",
    difficulty: ALL_DIFFICULTIES.includes(rawDifficulty as CaseDifficulty)
      ? (rawDifficulty as CaseDifficulty)
      : "",
    status: ALL_STATUS_FILTERS.includes(rawStatus as StatusFilter)
      ? (rawStatus as StatusFilter)
      : "All",
    sort: VALID_SORTS.has(rawSort as SortOption)
      ? (rawSort as SortOption)
      : "newest",
  };
}

export function searchParamsFromFilters(
  filters: ArchiveFilters
): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set("q", filters.query.trim());
  if (filters.questionType) params.set("type", filters.questionType);
  if (filters.domain) params.set("domain", filters.domain);
  if (filters.profession) params.set("profession", filters.profession);
  if (filters.format) params.set("format", filters.format);
  if (filters.difficulty) params.set("difficulty", filters.difficulty);
  if (filters.status !== "All") params.set("status", filters.status);
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  return params;
}

export interface DomainMasteryRow {
  domain: CaseDomain;
  totalCases: number;
  solvedCases: number;
  exactMatches: number;
  accuracyPct: number;
}

export interface ProgressStats {
  totalSolved: number;
  exactMatches: number;
  overallAccuracyPct: number;
  mcq: { solved: number; exact: number; accuracyPct: number };
  msq: { solved: number; exact: number; accuracyPct: number };
  domainMastery: DomainMasteryRow[];
}

export function computeProgressStats(
  cases: CaseItem[],
  progress: UserProgress
): ProgressStats {
  const caseById = new Map(cases.map((c) => [c.id, c]));
  let totalSolved = 0;
  let exactMatches = 0;
  let mcqSolved = 0;
  let mcqExact = 0;
  let msqSolved = 0;
  let msqExact = 0;

  const domainMap = new Map<
    CaseDomain,
    { total: number; solved: number; exact: number }
  >();
  for (const d of ALL_DOMAINS) {
    domainMap.set(d, { total: 0, solved: 0, exact: 0 });
  }
  for (const item of cases) {
    const entry = domainMap.get(item.domain);
    if (entry) entry.total += 1;
  }

  for (const record of Object.values(progress.solvedById)) {
    const item = caseById.get(record.caseId);
    if (!item) continue;

    totalSolved += 1;
    if (record.isExactMatch) exactMatches += 1;

    if (item.format === "MCQ") {
      mcqSolved += 1;
      if (record.isExactMatch) mcqExact += 1;
    } else {
      msqSolved += 1;
      if (record.isExactMatch) msqExact += 1;
    }

    const entry = domainMap.get(item.domain);
    if (entry) {
      entry.solved += 1;
      if (record.isExactMatch) entry.exact += 1;
    }
  }

  const pct = (num: number, den: number) =>
    den === 0 ? 0 : Math.round((num / den) * 100);

  return {
    totalSolved,
    exactMatches,
    overallAccuracyPct: pct(exactMatches, totalSolved),
    mcq: {
      solved: mcqSolved,
      exact: mcqExact,
      accuracyPct: pct(mcqExact, mcqSolved),
    },
    msq: {
      solved: msqSolved,
      exact: msqExact,
      accuracyPct: pct(msqExact, msqSolved),
    },
    domainMastery: ALL_DOMAINS.map((domain) => {
      const entry = domainMap.get(domain) ?? { total: 0, solved: 0, exact: 0 };
      return {
        domain,
        totalCases: entry.total,
        solvedCases: entry.solved,
        exactMatches: entry.exact,
        accuracyPct: pct(entry.exact, entry.solved),
      };
    }),
  };
}
