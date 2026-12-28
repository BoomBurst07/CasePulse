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
from typing import Literal

from google import genai
from google.genai import types
from pydantic import BaseModel, Field

DATA_FILE = Path("public/data/questions.json")

MODELS_BY_PRIORITY = [
    "gemini-3.8-flash",
    "gemini-4-hydrogen",
    "gemini-3.5-flash-lite",
]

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


def generate_batch(prompt: str) -> DailyBatch:
    if not os.getenv("GEMINI_API_KEY"):
        raise RuntimeError("GEMINI_API_KEY environment variable is not set.")

    client = genai.Client()
    last_error = None

    for model_name in MODELS_BY_PRIORITY:
        for attempt in range(1, 3):
            try:
                print(f"[INFO] Calling {model_name} (attempt {attempt})...")
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        response_schema=DailyBatch,
                        temperature=0.85,
                    ),
                )
                return DailyBatch.model_validate_json(response.text)
            except Exception as exc:
                last_error = exc
                print(f"[WARN] {model_name} attempt {attempt} failed: {exc}")
                time.sleep(13)

    raise RuntimeError(f"All free-tier models failed. Last error: {last_error}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate daily CasePulse business cases.")
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Generate and validate cases without modifying public/data/questions.json.",
    )
    args = parser.parse_args()

    existing = load_existing_questions()
    ist = timezone(timedelta(hours=5, minutes=30))
    today_ist = datetime.now(ist).strftime("%Y-%m-%d")

    already_today = sum(1 for q in existing if q.get("publishedDate") == today_ist)
    if already_today >= 3 and os.getenv("FORCE_RUN", "").lower() != "true" and not args.dry_run:
        print(f"[INFO] {already_today} cases already exist for {today_ist}. Skipping.")
        return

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

    batch = generate_batch(prompt)
    next_num = next_case_number(existing)
    new_records: list[dict] = []

    for case in batch.questions:
        ok, reason = validate_case(case, existing + new_records, base_ids)
        if not ok:
            print(f"[SKIP] Rejected '{case.title}': {reason}")
            continue

        record = case.model_dump()
        record["id"] = f"CP-{next_num:03d}"
        record["publishedDate"] = today_ist
        new_records.append(record)
        base_ids.add(record["id"])
        next_num += 1
        print(
            f"[OK] Prepared {record['id']} | {record['questionType']} | "
            f"{record['domain']} | {record['profession']} | {record['title']}"
        )

    if not new_records:
        raise RuntimeError("No valid non-repetitive cases passed validation in this run.")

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
