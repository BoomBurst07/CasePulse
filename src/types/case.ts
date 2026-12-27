export type OptionId = "A" | "B" | "C" | "D" | "E";

export type CaseFormat = "MCQ" | "MSQ";

export type CaseDifficulty = "Foundational" | "Intermediate" | "Executive";

export type QuestionType = "New Question" | "Nuanced Take" | "Real-World Case";

export type CaseDomain =
  | "Finance"
  | "Marketing"
  | "Consulting"
  | "Accounting"
  | "Technology"
  | "Fintech"
  | "Operations"
  | "Strategy";

export type CaseProfession =
  | "Business Analyst"
  | "Entrepreneur"
  | "Accountant"
  | "Manager"
  | "Financial Analyst"
  | "Advisor"
  | "Strategy Consultant"
  | "Product Manager";

export interface CaseOption {
  id: OptionId;
  text: string;
  trapExplanation: string;
}

export interface CaseItem {
  id: string;
  publishedDate: string; // "YYYY-MM-DD"
  title: string;
  scenario: string;
  format: CaseFormat;
  options: CaseOption[];
  correctOptionIds: OptionId[];
  difficulty: CaseDifficulty;
  questionType: QuestionType;
  domain: CaseDomain;
  profession: CaseProfession;
  keyFramework: string;
  executiveDebrief: string;
  companyContext: string; // empty string "" if not a Real-World Case
  evolvesFromId: string; // empty string "" if not a Nuanced Take
}

export interface SolvedRecord {
  caseId: string;
  selectedOptionIds: OptionId[];
  isExactMatch: boolean;
  correctChosenCount: number;
  missedCount: number;
  trapChosenCount: number;
  totalCorrectCount: number;
  solvedAt: string; // ISO string
  solvedDateKey: string; // "YYYY-MM-DD" in IST-friendly local date
}

export interface UserProgress {
  solvedById: Record<string, SolvedRecord>;
  bookmarkedIds: string[];
  solvedDates: string[]; // unique "YYYY-MM-DD" dates when user solved at least 1 case
}

export type SortOption =
  | "newest"
  | "oldest"
  | "difficulty-asc"
  | "difficulty-desc"
  | "question-type"
  | "domain-asc"
  | "profession-asc";

export type StatusFilter = "All" | "Unsolved" | "Solved" | "Bookmarked";

export interface ArchiveFilters {
  query: string;
  questionType: QuestionType | "";
  domain: CaseDomain | "";
  profession: CaseProfession | "";
  format: CaseFormat | "";
  difficulty: CaseDifficulty | "";
  status: StatusFilter;
  sort: SortOption;
}

export const ALL_QUESTION_TYPES: QuestionType[] = [
  "New Question",
  "Nuanced Take",
  "Real-World Case",
];

export const ALL_DOMAINS: CaseDomain[] = [
  "Finance",
  "Marketing",
  "Consulting",
  "Accounting",
  "Technology",
  "Fintech",
  "Operations",
  "Strategy",
];

export const ALL_PROFESSIONS: CaseProfession[] = [
  "Business Analyst",
  "Entrepreneur",
  "Accountant",
  "Manager",
  "Financial Analyst",
  "Advisor",
  "Strategy Consultant",
  "Product Manager",
];

export const ALL_FORMATS: CaseFormat[] = ["MCQ", "MSQ"];

export const ALL_DIFFICULTIES: CaseDifficulty[] = [
  "Foundational",
  "Intermediate",
  "Executive",
];

export const ALL_STATUS_FILTERS: StatusFilter[] = [
  "All",
  "Unsolved",
  "Solved",
  "Bookmarked",
];
