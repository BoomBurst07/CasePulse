import argparse
import difflib
import json
import os
import random
import sys
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Literal, TypeVar

from google import genai
from google.genai import types
from pydantic import BaseModel, Field

DATA_FILE = Path("public/data/questions.json")

MODELS_BY_PRIORITY = [
    "gemini-3.8-flash",
    "gemini-helium",
    "gemini-4-hydrogen",
    "gemini-3.6-flash",
    "gemini-3.5-flash-lite",
]

RETRY_SLEEP_SECONDS = 13

DOMAINS = [
    "Finance",
    "Marketing",
    "Consulting",
    "Accounting",
    "Technology",
    "Fintech",
    "Operations",
    "Strategy",
]

PROFESSIONS = [
    "Business Analyst",
    "Entrepreneur",
    "Accountant",
    "Manager",
    "Financial Analyst",
    "Advisor",
    "Strategy Consultant",
    "Product Manager",
]

RSS_QUERIES = [
    "company strategy earnings pivot business",
    "fintech startup regulation funding unit economics",
    "supply chain pricing marketing campaign corporate",
    "India startup IPO profitability accounting audit",
    "enterprise SaaS churn acquisition margin pressure",
]

SchemaT = TypeVar("SchemaT", bound=BaseModel)


class QuestionOption(BaseModel):
    id: Literal["A", "B", "C", "D", "E"]
    text: str
    trapExplanation: str = Field(
        description="Why this option is correct OR what realistic business trap it represents."
    )


class GeneratedCase(BaseModel):
    title: str
    scenario: str = Field(
        description="Realistic 3-5 sentence workplace decision scenario with concrete numbers or constraints."
    )
    format: Literal["MCQ", "MSQ"]
    options: list[QuestionOption] = Field(min_length=4, max_length=5)
    correctOptionIds: list[Literal["A", "B", "C", "D", "E"]] = Field(
        min_length=1, max_length=3
    )
    difficulty: Literal["Foundational", "Intermediate", "Executive"]
    questionType: Literal["New Question", "Nuanced Take", "Real-World Case"]
    domain: Literal[
        "Finance",
        "Marketing",
        "Consulting",
        "Accounting",
        "Technology",
        "Fintech",
        "Operations",
        "Strategy",
    ]
    profession: Literal[
        "Business Analyst",
        "Entrepreneur",
        "Accountant",
        "Manager",
        "Financial Analyst",
        "Advisor",
        "Strategy Consultant",
        "Product Manager",
    ]
    keyFramework: str = Field(
        description="Core business framework or metric, e.g. 'Working Capital Cycle' or 'CAC Payback'."
    )
    executiveDebrief: str = Field(
        description="Concise explanation of why the correct option(s) win in practice."
    )
    companyContext: str = Field(
        description="For Real-World Case ONLY: 'Company Name (Year) — What actually happened'. Otherwise empty string ''."
    )
    evolvesFromId: str = Field(
        description="For Nuanced Take ONLY: exact ID of the parent case (e.g. 'CP-004'). Otherwise empty string ''."
    )


class DailyBatch(BaseModel):
    questions: list[GeneratedCase] = Field(min_length=3, max_length=3)


class CaseCritique(BaseModel):
    index: int = Field(description="0-based index of the candidate case being reviewed.")
    needs_revision: bool = Field(
        description=(
            "True ONLY if the case has a math/accounting error, ambiguous or wrong "
            "correctOptionIds for its format, weak/trivial distractors, or an unclear executiveDebrief."
        )
    )
    issues: list[str] = Field(
        description="Specific defects found (empty list when needs_revision is false)."
    )
    fix_instructions: str = Field(
        description="Targeted repair instructions preserving questionType, evolvesFromId, and core dilemma. Empty string when needs_revision is false."
    )


class BatchCritique(BaseModel):
    reviews: list[CaseCritique]


def fetch_free_business_news(limit: int = 8) -> list[str]:
    query = urllib.parse.quote(random.choice(RSS_QUERIES))
    url = f"https://news.google.com/rss/search?q={query}&hl=en-IN&gl=IN&ceid=IN:en"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    headlines: list[str] = []

    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            xml_data = resp.read()
        root = ET.fromstring(xml_data)
        for item in root.findall(".//item")[:limit]:
            title = (item.findtext("title") or "").strip()
            pub_date = (item.findtext("pubDate") or "").strip()
            if title:
                headlines.append(f"- {title} ({pub_date})")
    except Exception as exc:
        print(f"[WARN] RSS fetch skipped ({exc}); using documented corporate case fallback.")

    return headlines


def load_existing_questions() -> list[dict]:
    if not DATA_FILE.exists():
        DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
        return []
    with DATA_FILE.open("r", encoding="utf-8") as f:
        data = json.load(f)
    if not isinstance(data, list):
        raise ValueError(f"{DATA_FILE} must contain a JSON array.")
    return data


def pick_underrepresented(items: list[dict], key: str, pool: list[str], count: int = 3) -> list[str]:
    counts = Counter(q.get(key) for q in items)
    ranked = sorted(pool, key=lambda item: (counts.get(item, 0), random.random()))
    return ranked[:count]


def next_case_number(existing: list[dict]) -> int:
    nums = []
    for q in existing:
        qid = str(q.get("id", ""))
        if qid.startswith("CP-") and qid[3:].isdigit():
            nums.append(int(qid[3:]))
    return (max(nums) + 1) if nums else 1


def is_too_similar(new_q: GeneratedCase, existing: list[dict]) -> bool:
    new_title = new_q.title.lower().strip()
    new_scenario = new_q.scenario.lower().strip()
    for old in existing:
        title_sim = difflib.SequenceMatcher(
            None, new_title, str(old.get("title", "")).lower().strip()
        ).ratio()
        scen_sim = difflib.SequenceMatcher(
            None, new_scenario, str(old.get("scenario", "")).lower().strip()
        ).ratio()
        if title_sim > 0.72 or scen_sim > 0.68:
            return True
    return False


def validate_case(case: GeneratedCase, existing: list[dict], base_ids: set[str]) -> tuple[bool, str]:
    option_ids = [opt.id for opt in case.options]
    if len(option_ids) != len(set(option_ids)):
        return False, "Duplicate option IDs detected."

    option_id_set = set(option_ids)
    correct_ids = set(case.correctOptionIds)

    if not correct_ids.issubset(option_id_set):
        return False, "correctOptionIds contains an ID missing from options."
    if case.format == "MCQ" and len(correct_ids) != 1:
        return False, "MCQ must have exactly 1 correctOptionId."
    if case.format == "MSQ" and not (2 <= len(correct_ids) <= 3):
        return False, "MSQ must have 2 or 3 correctOptionIds."
    if case.questionType == "Nuanced Take":
        if base_ids and case.evolvesFromId not in base_ids:
            return False, f"Nuanced Take referenced unknown evolvesFromId '{case.evolvesFromId}'."
    else:
        case.evolvesFromId = ""
    if case.questionType == "Real-World Case":
        if not case.companyContext.strip():
            return False, "Real-World Case is missing companyContext."
    else:
        case.companyContext = ""
    if is_too_similar(case, existing):
        return False, f"Near-duplicate detected for '{case.title}'."

    return True, "OK"


def build_prompt(
    existing: list[dict],
    target_domains: list[str],
    target_professions: list[str],
    base_question: dict | None,
    news_headlines: list[str],
) -> str:
    recent_titles = [
        f"- {q.get('id', '?')}: {q.get('title', '')} [{q.get('domain', '')} | {q.get('keyFramework', '')}]"
        for q in existing[:80]
    ]
    blocklist_text = "\n".join(recent_titles) if recent_titles else "None yet."

    if base_question:
        nuance_instruction = (
            f"2) Exactly ONE 'Nuanced Take' that evolves and complicates this earlier case:\n"
            f"   Base ID: {base_question['id']}\n"
            f"   Base Title: {base_question['title']}\n"
            f"   Base Scenario: {base_question['scenario']}\n"
            f"   Set evolvesFromId EXACTLY to '{base_question['id']}'. Introduce a concrete second-order twist "
            f"(e.g., working-capital crunch, regulatory rule, competitor price cut, or board constraint) that alters the optimal decision."
        )
    else:
        nuance_instruction = (
            "2) Since the archive is empty, make item 2 a 'New Question' at Executive difficulty with evolvesFromId set to ''."
        )

    news_block = (
        "\n".join(news_headlines)
        if news_headlines
        else "Use a well-documented corporate turning point (e.g., Netflix, Zomato, Stripe, Boeing, Starbucks, Paytm, Southwest Airlines, Tata, Swiggy) NOT listed in the blocklist."
    )

    return f"""
You are a senior business case editor writing today's daily drop of 3 sharp, realistic, non-repetitive business decision problems for business aspirants.

STRICT REQUIREMENTS FOR TODAY'S 3 QUESTIONS:
1) Exactly ONE 'New Question' (fresh, practical workplace decision with concrete figures or trade-offs).
{nuance_instruction}
3) Exactly ONE 'Real-World Case' grounded in a real company decision or crisis. Prefer one inspired by these recent business headlines (or a documented corporate case if none fit cleanly):
{news_block}

QUALITY & BALANCE RULES:
- Include BOTH 'MCQ' (1 correct answer) and 'MSQ' (2 or 3 correct answers) across the 3 cases.
- Prioritize underrepresented domains: {', '.join(target_domains)}.
- Prioritize underrepresented professions: {', '.join(target_professions)}.
- Option IDs must start sequentially from 'A' ('A', 'B', 'C', 'D', optionally 'E').
- Every distractor option must reflect a realistic mistake a junior analyst/manager makes, clearly explained in trapExplanation.
- Zero textbook trivia. Every question must require applied business judgment.

DO-NOT-REPEAT BLOCKLIST (never repeat these titles, companies, or core dilemmas):
{blocklist_text}
""".strip()


def build_critic_prompt(candidates: list[GeneratedCase]) -> str:
    payload = [
        {"index": idx, "case": case.model_dump()}
        for idx, case in enumerate(candidates)
    ]
    return f"""
You are a ruthless senior business-school editor and quantitative reviewer auditing candidate cases before publication.

Audit EVERY candidate case below (return one review object per index, 0 through {len(candidates) - 1}) strictly on these 3 checks:
1. Mathematical / accounting accuracy: verify every calculation, percentage, ratio, sign, unit, and cash-flow/P&L/balance-sheet claim if numbers appear.
2. Unambiguous correct answer(s) matching format: MCQ must have EXACTLY 1 unmistakably best option; MSQ must have 2 or 3 unmistakably correct options with no defensible distractor wrongly excluded.
3. Non-trivial, realistic distractors and crisp executiveDebrief: every distractor must reflect a plausible judgment error with a clear trapExplanation, and executiveDebrief must concisely explain why the winning answer(s) hold in practice.

Set needs_revision=true ONLY for concrete, material defects that reduce accuracy, fairness, or rigor. Do NOT nitpick harmless phrasing preferences.

CANDIDATE CASES:
{json.dumps(payload, indent=2, ensure_ascii=False)}
""".strip()


def build_repair_prompt(case: GeneratedCase, critique: CaseCritique) -> str:
    issues_text = "\n".join(f"- {issue}" for issue in critique.issues) or "- See fix instructions."
    return f"""
You are revising ONE business case flagged by the Critic Agent. Apply the targeted fixes cleanly while preserving rigor and schema validity.

MANDATORY PRESERVATION RULES:
- Keep questionType EXACTLY '{case.questionType}'.
- Keep evolvesFromId EXACTLY '{case.evolvesFromId}'.
- If questionType is 'Real-World Case', keep a non-empty companyContext formatted 'Company Name (Year) — What actually happened'. Otherwise keep companyContext as ''.
- Keep option IDs starting sequentially from 'A' (4 or 5 options).
- Keep format matching correctOptionIds count (MCQ = 1, MSQ = 2 or 3).
- Verify all numbers, arithmetic, and accounting logic double-checked.

CRITIC ISSUES:
{issues_text}

FIX INSTRUCTIONS:
{critique.fix_instructions}

ORIGINAL CASE:
{json.dumps(case.model_dump(), indent=2, ensure_ascii=False)}
""".strip()


def call_gemini_structured(
    client: genai.Client,
    prompt: str,
    response_schema: type[SchemaT],
    temperature: float,
    max_retries: int,
    step_label: str,
) -> SchemaT:
    last_error: Exception | None = None
    total_models = len(MODELS_BY_PRIORITY)

    for model_idx, model_name in enumerate(MODELS_BY_PRIORITY):
        for attempt in range(1, max_retries + 1):
            try:
                print(
                    f"[INFO] [{step_label}] Calling {model_name} "
                    f"(attempt {attempt}/{max_retries})..."
                )
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        response_schema=response_schema,
                        temperature=temperature,
                    ),
                )
                if not response.text:
                    raise ValueError("Empty response text received from Gemini.")
                return response_schema.model_validate_json(response.text)
            except Exception as exc:
                last_error = exc
                print(f"[WARN] [{step_label}] {model_name} attempt {attempt} failed: {exc}")
                is_final = model_idx == total_models - 1 and attempt == max_retries
                if not is_final:
                    print(f"[INFO] Pausing {RETRY_SLEEP_SECONDS}s before next retry...")
                    time.sleep(RETRY_SLEEP_SECONDS)

    raise RuntimeError(
        f"[{step_label}] All free-tier models failed after {max_retries} attempt(s) each. "
        f"Last error: {last_error}"
    )


def generate_batch(client: genai.Client, prompt: str, max_retries: int) -> DailyBatch:
    return call_gemini_structured(
        client=client,
        prompt=prompt,
        response_schema=DailyBatch,
        temperature=0.85,
        max_retries=max_retries,
        step_label="Writer",
    )


def critique_and_repair_cases(
    client: genai.Client,
    candidates: list[GeneratedCase],
    existing: list[dict],
    base_ids: set[str],
    max_retries: int,
) -> list[GeneratedCase]:
    verified = list(candidates)
    if not verified:
        return verified

    try:
        critique_result = call_gemini_structured(
            client=client,
            prompt=build_critic_prompt(verified),
            response_schema=BatchCritique,
            temperature=0.2,
            max_retries=max_retries,
            step_label="Critic",
        )
    except Exception as exc:
        print(f"[WARN] [Critic] Skipped due to error ({exc}); keeping locally validated candidates.")
        return verified

    seen_indices: set[int] = set()
    for review in critique_result.reviews:
        idx = review.index
        if idx in seen_indices or not (0 <= idx < len(verified)):
            continue
        seen_indices.add(idx)

        original = verified[idx]
        if not review.needs_revision:
            print(f"[CRITIC] Approved candidate {idx}: '{original.title}'")
            continue

        print(
            f"[CRITIC] Flagged candidate {idx} ('{original.title}') for revision: "
            f"{'; '.join(review.issues) or review.fix_instructions}"
        )

        # Single targeted auto-repair pass per flagged case
        try:
            repaired = call_gemini_structured(
                client=client,
                prompt=build_repair_prompt(original, review),
                response_schema=GeneratedCase,
                temperature=0.4,
                max_retries=max_retries,
                step_label=f"Repair-{idx}",
            )
        except Exception as exc:
            print(
                f"[WARN] [Repair-{idx}] Failed ({exc}); retaining original validated candidate "
                f"'{original.title}'."
            )
            continue

        if repaired.questionType != original.questionType:
            print(
                f"[WARN] [Repair-{idx}] Changed questionType "
                f"('{original.questionType}' -> '{repaired.questionType}'); retaining original."
            )
            continue
        if original.questionType == "Nuanced Take" and repaired.evolvesFromId != original.evolvesFromId:
            print(
                f"[WARN] [Repair-{idx}] Altered evolvesFromId "
                f"('{original.evolvesFromId}' -> '{repaired.evolvesFromId}'); retaining original."
            )
            continue

        sibling_dicts = [c.model_dump() for j, c in enumerate(verified) if j != idx]
        ok, reason = validate_case(repaired, existing + sibling_dicts, base_ids)
        if not ok:
            print(
                f"[WARN] [Repair-{idx}] Repaired candidate failed validation ({reason}); "
                f"retaining original '{original.title}'."
            )
            continue

        verified[idx] = repaired
        print(f"[REPAIR] Verified revised candidate {idx}: '{repaired.title}'")

    return verified


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate daily CasePulse business cases.")
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Generate, critique, and validate cases without modifying public/data/questions.json.",
    )
    parser.add_argument(
        "--max-retries",
        type=int,
        default=2,
        help="Maximum retry attempts per model before falling back (default: 2).",
    )
    args = parser.parse_args()

    if args.max_retries < 1:
        parser.error("--max-retries must be at least 1.")

    existing = load_existing_questions()
    ist = timezone(timedelta(hours=5, minutes=30))
    today_ist = datetime.now(ist).strftime("%Y-%m-%d")

    already_today = sum(1 for q in existing if q.get("publishedDate") == today_ist)
    if already_today >= 3 and os.getenv("FORCE_RUN", "").lower() != "true" and not args.dry_run:
        print(f"[INFO] {already_today} cases already exist for {today_ist}. Skipping.")
        return

    if not os.getenv("GEMINI_API_KEY"):
        raise RuntimeError("GEMINI_API_KEY environment variable is not set.")

    base_candidates = [q for q in existing if q.get("questionType") != "Nuanced Take" and q.get("id")]
    base_question = random.choice(base_candidates) if base_candidates else None
    base_ids = {str(q["id"]) for q in existing if q.get("id")}

    target_domains = pick_underrepresented(existing, "domain", DOMAINS, count=3)
    target_professions = pick_underrepresented(existing, "profession", PROFESSIONS, count=3)
    headlines = fetch_free_business_news()

    prompt = build_prompt(
        existing=existing,
        target_domains=target_domains,
        target_professions=target_professions,
        base_question=base_question,
        news_headlines=headlines,
    )

    client = genai.Client()
    batch = generate_batch(client, prompt, max_retries=args.max_retries)

    validated_candidates: list[GeneratedCase] = []
    validated_dicts: list[dict] = []
    for case in batch.questions:
        ok, reason = validate_case(case, existing + validated_dicts, base_ids)
        if not ok:
            print(f"[SKIP] Rejected '{case.title}': {reason}")
            continue
        validated_candidates.append(case)
        validated_dicts.append(case.model_dump())

    if not validated_candidates:
        raise RuntimeError("No valid non-repetitive cases passed validation in this run.")

    verified_candidates = critique_and_repair_cases(
        client=client,
        candidates=validated_candidates,
        existing=existing,
        base_ids=base_ids,
        max_retries=args.max_retries,
    )

    next_num = next_case_number(existing)
    new_records: list[dict] = []
    for case in verified_candidates:
        record = case.model_dump()
        record["id"] = f"CP-{next_num:03d}"
        record["publishedDate"] = today_ist
        new_records.append(record)
        next_num += 1
        print(
            f"[OK] Prepared {record['id']} | {record['questionType']} | "
            f"{record['domain']} | {record['profession']} | {record['title']}"
        )

    if args.dry_run:
        print(f"[DRY-RUN] Validated {len(new_records)} cases successfully. File not modified.")
        return

    updated = list(reversed(new_records)) + existing
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    with DATA_FILE.open("w", encoding="utf-8") as f:
        json.dump(updated, f, indent=2, ensure_ascii=False)
        f.write("\n")

    print(f"[DONE] Saved {len(new_records)} new cases to {DATA_FILE} (Total archive: {len(updated)}).")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(f"[ERROR] {error}", file=sys.stderr)
        sys.exit(1)
