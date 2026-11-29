"""Reddit and web market research: plan -> search -> collect -> evaluate -> strategise.

The LLM is used for three bounded steps (planning, batched evaluation and the
final strategy). Collection, de-duplication and aggregation are plain code so
counts and evidence links are exact rather than generated. Every LLM step has
a rule-based fallback, so a flaky provider degrades the report instead of
failing the run.
"""

from __future__ import annotations

import asyncio
import json
import logging
from collections import Counter, defaultdict
from collections.abc import Awaitable, Callable
from itertools import zip_longest
from typing import Any
from urllib.parse import urlparse

from pydantic import ValidationError

from agents.prompts.market_research import (
    EVALUATOR_SYSTEM, PLANNER_SYSTEM, REPAIR_PROMPT, STRATEGIST_SYSTEM, format_brief,
)
from core.config import settings
from schemas.market_research import Insight, PlannedSearch, Strategy
from tools.market_search_tool import SEARCHERS, fetch_top_comments, subreddit_from_url

logger = logging.getLogger(__name__)

Complete = Callable[[str, str], Awaitable[str]]
StageCallback = Callable[[str, dict[str, Any]], Awaitable[None]]

MIN_SEARCHES, MAX_SEARCHES = 4, 8
EVAL_BATCH_SIZE = 6
EVAL_CONCURRENCY = 2
LLM_TIMEOUT_SECONDS = 90
COMMENT_THREADS = 8
TOP_TERMS = 10
SOURCE_DESCRIPTIONS = {
    "reddit": "reddit: Reddit threads with honest opinions, complaints, recommendations and questions",
    "web": "web: the public web (reviews, comparison posts, forums, blogs)",
}
COMMERCIAL_MARKERS = ("best", " vs", "versus", "alternative", "review", "price", "pricing", "cheap", "buy", "top ", "compare")
INFORMATIONAL_MARKERS = ("how ", "what ", "why ", "when ", "can i", "should i", "guide", "tutorial", "is it")


class MarketResearchError(Exception):
    """A run could not produce any usable evidence."""


# ---------------------------------------------------------------------------
# JSON helpers
# ---------------------------------------------------------------------------

def parse_json_object(text: str) -> dict[str, Any]:
    """Return the first balanced JSON object in text, tolerating fences and chatter."""
    start = text.find("{")
    while start != -1:
        depth, in_string, escaped = 0, False, False
        for index in range(start, len(text)):
            char = text[index]
            if in_string:
                if escaped:
                    escaped = False
                elif char == "\\":
                    escaped = True
                elif char == '"':
                    in_string = False
            elif char == '"':
                in_string = True
            elif char == "{":
                depth += 1
            elif char == "}":
                depth -= 1
                if depth == 0:
                    try:
                        value = json.loads(text[start:index + 1])
                    except json.JSONDecodeError:
                        break
                    if isinstance(value, dict):
                        return value
                    break
        start = text.find("{", start + 1)
    raise ValueError("no JSON object found in reply")


def url_key(url: str) -> str:
    parsed = urlparse(url)
    host = (parsed.hostname or "").lower().removeprefix("www.").removeprefix("old.")
    return f"{host}{parsed.path.rstrip('/').lower()}"


def keyword_intent(term: str) -> str:
    low = f" {term.lower()} "
    if any(marker in low for marker in COMMERCIAL_MARKERS):
        return "commercial"
    if any(marker in low for marker in INFORMATIONAL_MARKERS) or term.endswith("?"):
        return "informational"
    return "general"


# ---------------------------------------------------------------------------
# Default LLM transport (Strands + LiteLLM, same provider as the SEO agents)
# ---------------------------------------------------------------------------

def default_complete() -> Complete:
    from strands import Agent
    from strands.models.litellm import LiteLLMModel

    model = LiteLLMModel(
        model_id=settings.MARKET_RESEARCH_MODEL,
        stream=False,
        client_args={"api_key": settings.MARKET_RESEARCH_API_KEY, "num_retries": 2},
        params={"temperature": 0.2, "max_tokens": 4096, "response_format": {"type": "json_object"}},
    )

    async def complete(system: str, user: str) -> str:
        agent = Agent(model=model, tools=[], system_prompt=system, callback_handler=None)
        async with asyncio.timeout(LLM_TIMEOUT_SECONDS):
            return str(await agent.invoke_async(user))

    return complete


# ---------------------------------------------------------------------------
# Agent
# ---------------------------------------------------------------------------

class MarketResearchAgent:
    def __init__(self, complete: Complete | None = None, searchers: dict | None = None,
                 comments: Callable[[dict[str, Any]], Awaitable[list[str]]] | None = None):
        self._complete = complete or default_complete()
        self._searchers = searchers or SEARCHERS
        self._comments = comments or fetch_top_comments
        self.llm_calls = 0
        self.repairs = 0

    async def _json(self, system: str, user: str, attempts: int = 2) -> dict[str, Any]:
        prompt = user
        last_error: Exception | None = None
        for attempt in range(attempts):
            self.llm_calls += 1
            reply = await self._complete(system, prompt)
            try:
                return parse_json_object(reply)
            except ValueError as error:
                last_error = error
                self.repairs += 1
                prompt = f"{user}\n\nYour previous reply:\n{reply[:4000]}\n\n{REPAIR_PROMPT.format(error=error)}"
        raise ValueError(str(last_error))

    # -- 1. plan ------------------------------------------------------------

    @staticmethod
    def fallback_searches(brief: dict[str, Any]) -> list[dict[str, str]]:
        product, audience, market = brief["product"], brief.get("audience", ""), brief.get("market", "")
        competitors = brief.get("competitors", [])
        reddit = [
            f"best {product} {audience}".strip(),
            f"{product} recommendations",
            f"{product} problems frustrating",
            *[f"{name} alternative" for name in competitors[:2]],
        ]
        if len(competitors) >= 2:
            reddit.append(f"{competitors[0]} vs {competitors[1]}")
        web = [f"{product} reviews complaints", f"best {product} {market}".strip()]
        plan = [{"source": "reddit", "query": q} for q in reddit] + [{"source": "web", "query": q} for q in web]
        return plan

    @staticmethod
    def finalize_plan(plan: list[dict[str, str]], brief: dict[str, Any]) -> list[dict[str, str]]:
        sources = brief["sources"]
        seen: set[tuple[str, str]] = set()
        final: list[dict[str, str]] = []
        for item in plan:
            key = (item["source"], item["query"].lower())
            if item["source"] in sources and key not in seen:
                seen.add(key)
                final.append(item)
        # Interleave sources so the cap never drops one entirely.
        by_source = defaultdict(list)
        for item in final:
            by_source[item["source"]].append(item)
        ordered = [item for group in zip_longest(*by_source.values()) for item in group if item]
        ordered = ordered[:MAX_SEARCHES]
        for source in sources:
            if not any(item["source"] == source for item in ordered):
                ordered.append({"source": source, "query": brief["product"]})
        return ordered

    async def plan(self, brief: dict[str, Any]) -> list[dict[str, str]]:
        system = PLANNER_SYSTEM.format(
            sources="\n".join(f"- {SOURCE_DESCRIPTIONS[s]}" for s in brief["sources"]),
            min_items=MIN_SEARCHES, max_items=MAX_SEARCHES,
        )
        plan: list[dict[str, str]] = []
        try:
            payload = await self._json(system, format_brief(brief))
            for raw in payload.get("searches", []):
                try:
                    item = PlannedSearch.model_validate(raw)
                except ValidationError:
                    continue
                query = item.query.replace("site:reddit.com", "").strip()
                if len(query) >= 3:
                    plan.append({"source": item.source, "query": query})
        except Exception as exc:  # provider error, timeout or unparseable reply
            logger.warning("Market research planner fell back to rules: %s", type(exc).__name__)
        usable = [p for p in plan if p["source"] in brief["sources"]]
        if len(usable) < MIN_SEARCHES:
            # Top up a thin model plan with rule-based angles instead of discarding it.
            usable += self.fallback_searches(brief)
        return self.finalize_plan(usable, brief)

    # -- 2. search + collect -----------------------------------------------

    async def search(self, plan: list[dict[str, str]]) -> list[list[dict[str, Any]]]:
        async def one(item):
            try:
                return await self._searchers[item["source"]](item["query"])
            except Exception as exc:
                logger.warning("search failed for %s: %s", item["query"], type(exc).__name__)
                return []
        return await asyncio.gather(*(one(item) for item in plan))

    @staticmethod
    def collect(batches: list[list[dict[str, Any]]], sources: list[str], max_results: int) -> list[dict[str, Any]]:
        seen: set[str] = set()
        by_source: dict[str, list[dict[str, Any]]] = defaultdict(list)
        for batch in batches:
            for hit in batch:
                key = url_key(hit["url"])
                if hit["source"] not in sources or key in seen or not (hit.get("title") or hit.get("snippet")):
                    continue
                seen.add(key)
                by_source[hit["source"]].append(hit)
        # Round-robin so neither source crowds out the other.
        mixed = [hit for group in zip_longest(*by_source.values()) for hit in group if hit]
        return mixed[:max_results]

    async def enrich(self, hits: list[dict[str, Any]]) -> int:
        threads = sorted(
            (h for h in hits if h["source"] == "reddit" and h.get("reddit_id")),
            key=lambda h: h.get("num_comments") or 0, reverse=True,
        )[:COMMENT_THREADS]
        if not threads:
            return 0
        results = await asyncio.gather(*(self._comments(h) for h in threads))
        for hit, comments in zip(threads, results):
            hit["comments"] = comments
        return sum(1 for c in results if c)

    # -- 3. evaluate --------------------------------------------------------

    @staticmethod
    def _render_item(index: int, hit: dict[str, Any]) -> str:
        parts = [f"[{index}] Source: {hit['source']}" + (f" ({hit['subreddit']})" if hit.get("subreddit") else ""),
                 f"Title: {hit['title']}", f"Text: {hit['snippet'] or '(no text)'}"]
        if hit.get("comments"):
            parts.append("Top comments: " + " | ".join(hit["comments"]))
        return "\n".join(parts)

    async def _evaluate_batch(self, system: str, batch: list[tuple[int, dict[str, Any]]]) -> dict[int, Insight]:
        user = "\n\n".join(self._render_item(i, hit) for i, hit in batch)
        payload = await self._json(system, user)
        insights: dict[int, Insight] = {}
        expected = {i for i, _ in batch}
        rows = payload.get("results") if isinstance(payload.get("results"), list) else []
        for position, row in enumerate(rows):
            if not isinstance(row, dict):
                continue
            index = row.get("index")
            if not isinstance(index, int) or index not in expected:
                # Some models drop the index; fall back to position within the batch.
                index = batch[position][0] if position < len(batch) else None
            if index is None or index in insights:
                continue
            try:
                insights[index] = Insight.model_validate(row)
            except ValidationError:
                continue
        return insights

    async def evaluate(self, hits: list[dict[str, Any]], brief: dict[str, Any],
                       on_progress: Callable[[int], Awaitable[None]] | None = None) -> list[dict[str, Any]]:
        system = EVALUATOR_SYSTEM.format(product=brief["product"])
        indexed = list(enumerate(hits))
        batches = [indexed[i:i + EVAL_BATCH_SIZE] for i in range(0, len(indexed), EVAL_BATCH_SIZE)]
        semaphore = asyncio.Semaphore(EVAL_CONCURRENCY)
        insights: dict[int, Insight] = {}
        done = 0

        async def run(batch):
            nonlocal done
            async with semaphore:
                try:
                    insights.update(await self._evaluate_batch(system, batch))
                except Exception as exc:
                    logger.warning("evaluation batch failed: %s", type(exc).__name__)
                done += len(batch)
                if on_progress:
                    await on_progress(done)

        await asyncio.gather(*(run(batch) for batch in batches))
        evaluated = []
        for index, hit in indexed:
            insight = insights.get(index)
            evaluated.append({
                **hit,
                "status": "ok" if insight else "failed",
                "insight": insight.model_dump() if insight else None,
            })
        return evaluated

    # -- 4. aggregate -------------------------------------------------------

    @staticmethod
    def aggregate(evaluated: list[dict[str, Any]], brief: dict[str, Any]) -> dict[str, Any]:
        ok = [e for e in evaluated if e["status"] == "ok"]
        relevant = [e for e in ok if e["insight"]["relevant"]]
        sentiment = Counter({key: 0 for key in ("pos", "neg", "neutral", "mixed")})
        sentiment.update(e["insight"]["sentiment"] for e in relevant)

        def signals(field: str) -> list[dict[str, Any]]:
            counts: Counter[str] = Counter()
            examples: dict[str, str] = {}
            for e in relevant:
                for term in e["insight"][field]:
                    counts[term] += 1
                    examples.setdefault(term, e["url"])
            return [{"term": t, "count": c, "example_url": examples[t]} for t, c in counts.most_common(TOP_TERMS)]

        pains, requests, keywords = signals("pain_points"), signals("feature_requests"), signals("keywords")
        for item in keywords:
            item["intent"] = keyword_intent(item["term"])

        known = {c.lower(): c for c in brief.get("competitors", [])}
        mentions: dict[str, list[dict[str, Any]]] = defaultdict(list)
        for e in relevant:
            for name in e["insight"]["competitors"]:
                if name.lower() == brief["product"].lower():
                    continue
                mentions[known.get(name.lower(), name)].append(e)
        merged: dict[str, list[dict[str, Any]]] = {}
        for name, rows in mentions.items():
            canonical = next((k for k in merged if k.lower() == name.lower()), name)
            merged.setdefault(canonical, []).extend(rows)
        competitors = []
        for name, rows in sorted(merged.items(), key=lambda kv: len(kv[1]), reverse=True)[:TOP_TERMS]:
            split = Counter(r["insight"]["sentiment"] for r in rows)
            complaints = Counter(p for r in rows if r["insight"]["sentiment"] in ("neg", "mixed") for p in r["insight"]["pain_points"])
            competitors.append({
                "name": name, "mentions": len(rows),
                "pos": split["pos"], "neg": split["neg"], "neutral": split["neutral"], "mixed": split["mixed"],
                # Laplace-smoothed so one angry post doesn't read as 100% negative.
                "negativity": round((split["neg"] + split["mixed"] + 1) / (len(rows) + 2), 2),
                "top_complaints": [p for p, _ in complaints.most_common(3)],
            })

        questions, seen_q = [], set()
        for e in relevant:
            q = e["insight"].get("question")
            if q and q.lower() not in seen_q:
                seen_q.add(q.lower())
                questions.append({"question": q, "url": e["url"], "title": e["title"], "source": e["source"],
                                  "subreddit": e.get("subreddit", ""), "buying_intent": e["insight"]["buying_intent"]})

        threads = sorted(
            (q for q in questions if q["source"] == "reddit"),
            key=lambda q: q["buying_intent"], reverse=True,
        )[:8]
        quotes, seen_quotes = [], set()
        for e in sorted(relevant, key=lambda e: e["insight"]["confidence"], reverse=True):
            text = e["insight"].get("quote")
            if text and text.lower() not in seen_quotes and len(quotes) < 8:
                seen_quotes.add(text.lower())
                quotes.append({"text": text, "url": e["url"], "sentiment": e["insight"]["sentiment"], "source": e["source"]})
        subreddits = Counter(e.get("subreddit") or subreddit_from_url(e["url"]) for e in relevant if e["source"] == "reddit")
        subreddits.pop("", None)

        negativity = round((sentiment["neg"] + sentiment["mixed"] + 1) / (len(relevant) + 2), 2)
        gaps = [{"theme": r["term"], "demand": r["count"], "negativity": negativity,
                 "score": round(r["count"] * (0.5 + negativity), 2), "example_url": r["example_url"]} for r in requests]
        faq = [{"@type": "Question", "name": q["question"],
                "acceptedAnswer": {"@type": "Answer", "text": "Draft your answer here and verify facts before publishing."}}
               for q in questions[:8]]

        return {
            "totals": {"collected": len(evaluated), "evaluated": len(ok), "relevant": len(relevant),
                       "failed": len(evaluated) - len(ok),
                       "reddit": sum(e["source"] == "reddit" for e in relevant),
                       "web": sum(e["source"] == "web" for e in relevant),
                       "buying_intent": sum(e["insight"]["buying_intent"] for e in relevant)},
            "sentiment": dict(sentiment),
            "pain_points": pains,
            "feature_requests": requests,
            "keywords": keywords,
            "competitors": competitors,
            "questions": questions[:12],
            "threads_to_answer": threads,
            "quotes": quotes,
            "subreddits": [{"name": n, "count": c} for n, c in subreddits.most_common(8)],
            "gaps": sorted(gaps, key=lambda g: g["score"], reverse=True)[:8],
            "faq_jsonld": json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": faq},
                                     ensure_ascii=False, indent=2) if faq else "",
        }

    # -- 5. strategise ------------------------------------------------------

    @staticmethod
    def fallback_strategy(summary: dict[str, Any], brief: dict[str, Any]) -> dict[str, Any]:
        product = brief["product"]
        actions, ideas = [], []
        if summary["feature_requests"]:
            top = summary["feature_requests"][0]["term"]
            actions.append(f"Publish a page that shows how {product} handles \"{top}\", the most requested capability.")
            ideas.append({"title": f"{product.title()} with {top}", "target_keyword": f"{product} {top}",
                          "angle": f"Answers the top request: {top}.", "format": "landing page"})
        if summary["pain_points"]:
            pain = summary["pain_points"][0]["term"]
            actions.append(f"Address the top complaint \"{pain}\" directly in product copy and onboarding.")
        if summary["competitors"]:
            rival = summary["competitors"][0]
            actions.append(f"Create a \"{rival['name']} alternative\" comparison page ({rival['mentions']} mentions).")
            ideas.append({"title": f"Best {rival['name']} alternative", "target_keyword": f"{rival['name'].lower()} alternative",
                          "angle": "Targets people already looking to switch.", "format": "comparison page"})
        if summary["questions"]:
            actions.append(f"Add an FAQ that answers the {len(summary['questions'])} buyer questions found.")
        if summary["keywords"]:
            kw = summary["keywords"][0]["term"]
            ideas.append({"title": kw.capitalize(), "target_keyword": kw, "angle": "Most repeated search phrase.", "format": "article"})
        if not actions:
            actions = [f"Not enough relevant discussion was found for {product}. Try a broader product category or add competitors."]
        return {"executive_summary": "", "positioning": "", "actions": actions[:5], "content_ideas": ideas[:5]}

    async def strategise(self, summary: dict[str, Any], brief: dict[str, Any]) -> tuple[dict[str, Any], str]:
        if not summary["totals"]["relevant"]:
            return self.fallback_strategy(summary, brief), "rules"
        digest = {
            "brief": format_brief(brief),
            "totals": summary["totals"], "sentiment": summary["sentiment"],
            "pain_points": summary["pain_points"][:8], "feature_requests": summary["feature_requests"][:8],
            "keywords": [{"term": k["term"], "count": k["count"], "intent": k["intent"]} for k in summary["keywords"][:10]],
            "competitors": [{k: c[k] for k in ("name", "mentions", "negativity", "top_complaints")} for c in summary["competitors"][:6]],
            "questions": [q["question"] for q in summary["questions"][:8]],
            "quotes": [q["text"] for q in summary["quotes"][:5]],
        }
        try:
            payload = await self._json(STRATEGIST_SYSTEM.format(product=brief["product"]),
                                       "Research digest:\n" + json.dumps(digest, ensure_ascii=False))
            payload["content_ideas"] = [i for i in payload.get("content_ideas", []) if isinstance(i, dict)][:6]
            payload["actions"] = [a for a in payload.get("actions", []) if isinstance(a, str)][:6]
            return Strategy.model_validate(payload).model_dump(), "model"
        except Exception as exc:
            logger.warning("Market research strategist fell back to rules: %s", type(exc).__name__)
            return self.fallback_strategy(summary, brief), "rules"

    # -- orchestration ------------------------------------------------------

    async def run(self, brief: dict[str, Any], on_stage: StageCallback | None = None) -> dict[str, Any]:
        async def stage(name: str, **progress):
            if on_stage:
                await on_stage(name, progress)

        await stage("planning")
        plan = await self.plan(brief)
        await stage("searching", queries=plan)
        batches = await self.search(plan)
        hits = self.collect(batches, brief["sources"], brief["max_results"])
        if not hits:
            raise MarketResearchError(
                "No public discussions were found. Try a broader product category, add competitors, or retry in a few minutes."
            )
        await stage("reading", collected=len(hits))
        with_comments = await self.enrich(hits)
        await stage("analyzing", collected=len(hits), analyzed=0)

        async def evaluated_progress(done: int):
            await stage("analyzing", collected=len(hits), analyzed=done)

        evaluated = await self.evaluate(hits, brief, evaluated_progress)
        if not any(e["status"] == "ok" for e in evaluated):
            raise MarketResearchError("The AI model could not analyse the collected discussions. Please try again.")
        await stage("strategizing", collected=len(hits), analyzed=len(hits))
        summary = self.aggregate(evaluated, brief)
        strategy, strategy_source = await self.strategise(summary, brief)
        summary.update(strategy)
        summary["strategy_source"] = strategy_source
        summary["metrics"] = {
            "llm_calls": self.llm_calls, "repairs": self.repairs, "threads_with_comments": with_comments,
            "backends": dict(Counter(h.get("backend") or "unknown" for h in hits)),
        }
        return {"queries": plan, "evidence": evaluated, "summary": summary}


def evidence_ratio(summary: dict[str, Any]) -> float:
    totals = summary.get("totals", {})
    evaluated = totals.get("evaluated", 0)
    return round(totals.get("relevant", 0) / evaluated, 2) if evaluated else 0.0


def headline(summary: dict[str, Any]) -> str:
    if summary.get("executive_summary"):
        text = summary["executive_summary"]
        return text if len(text) <= 160 else text[:157].rsplit(" ", 1)[0] + "..."
    actions = summary.get("actions") or []
    return actions[0] if actions else ""


