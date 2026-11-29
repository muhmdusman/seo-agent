"""Bounded Reddit and web discovery for market research.

Reddit access order:
1. Official OAuth API (app-only token) when REDDIT_CLIENT_ID/SECRET are set.
   This is the only route that also returns top comments.
2. Reddit's public JSON search. Often blocked for server IPs, so a 401/403/429
   switches it off for a cool-down period instead of being retried per query.
3. ``site:reddit.com`` metasearch through ddgs, which needs no key.

Web results come from ddgs metasearch. Every public function returns
normalised hits and never raises, so one bad query cannot sink a run.
"""

from __future__ import annotations

import asyncio
import logging
import random
import time
from typing import Any
from urllib.parse import urlparse

import httpx

from core.config import settings

logger = logging.getLogger(__name__)

RESULTS_PER_QUERY = 8
MAX_ATTEMPTS = 3
RETRY_BASE_SECONDS = 1.0
HTTP_TIMEOUT = httpx.Timeout(12.0, connect=6.0)
SNIPPET_CHARS = 700
COMMENT_CHARS = 280
PUBLIC_JSON_COOLDOWN_SECONDS = 600

_REDDIT_TOKEN_URL = "https://www.reddit.com/api/v1/access_token"
_REDDIT_OAUTH_BASE = "https://oauth.reddit.com"
_REDDIT_PUBLIC_BASE = "https://www.reddit.com"

_token: dict[str, Any] = {"value": "", "expires_at": 0.0}
_token_lock = asyncio.Lock()
_public_json_blocked_until = 0.0
# ddgs backends rate-limit aggressively; keep metasearch calls serialised-ish.
_ddgs_semaphore = asyncio.Semaphore(2)


def is_reddit(url: str) -> bool:
    host = (urlparse(url).hostname or "").lower()
    return host in ("reddit.com", "redd.it") or host.endswith(".reddit.com")


def subreddit_from_url(url: str) -> str:
    parts = urlparse(url).path.split("/")
    return f"r/{parts[2]}" if len(parts) > 2 and parts[1].lower() == "r" and parts[2] else ""


def _clean(text: Any, limit: int) -> str:
    return " ".join(str(text or "").split())[:limit]


def _hit(url: str, title: str, snippet: str, source: str, query: str, **extra: Any) -> dict[str, Any]:
    return {
        "url": url,
        "title": _clean(title, 300),
        "snippet": _clean(snippet, SNIPPET_CHARS),
        "source": source,
        "query": query,
        "subreddit": extra.get("subreddit") or (subreddit_from_url(url) if source == "reddit" else ""),
        "score": extra.get("score"),
        "num_comments": extra.get("num_comments"),
        "created_utc": extra.get("created_utc"),
        "reddit_id": extra.get("reddit_id", ""),
        "comments": extra.get("comments", []),
        "backend": extra.get("backend", ""),
    }


# ---------------------------------------------------------------------------
# ddgs metasearch
# ---------------------------------------------------------------------------

def _ddgs_text(query: str, max_results: int) -> list[dict[str, Any]]:
    from ddgs import DDGS  # imported lazily so tests and boot don't need it

    return DDGS(timeout=10).text(query, max_results=max_results) or []


async def _metasearch(query: str, max_results: int) -> list[dict[str, Any]]:
    for attempt in range(1, MAX_ATTEMPTS + 1):
        try:
            async with _ddgs_semaphore:
                return await asyncio.to_thread(_ddgs_text, query, max_results)
        except Exception as exc:  # DDGSException / RatelimitException / TimeoutException
            if "no results" in str(exc).lower():
                return []
            if attempt == MAX_ATTEMPTS:
                logger.warning("metasearch gave up after %d tries: %s (%s)", attempt, query, type(exc).__name__)
                return []
            delay = RETRY_BASE_SECONDS * 2 ** (attempt - 1) + random.uniform(0, RETRY_BASE_SECONDS / 2)
            await asyncio.sleep(delay)
    return []


def _normalise_metasearch(raw: list[dict[str, Any]], query: str, only_reddit: bool) -> list[dict[str, Any]]:
    hits = []
    for item in raw:
        url = str(item.get("href") or item.get("url") or "").strip()
        if not url.startswith(("http://", "https://")):
            continue
        source = "reddit" if is_reddit(url) else "web"
        if only_reddit and source != "reddit":
            continue
        hits.append(_hit(url, item.get("title", ""), item.get("body", ""), source, query, backend="metasearch"))
    return hits


# ---------------------------------------------------------------------------
# Reddit JSON (official OAuth or public)
# ---------------------------------------------------------------------------

async def _reddit_token(client: httpx.AsyncClient) -> str:
    async with _token_lock:
        if _token["value"] and _token["expires_at"] > time.time() + 60:
            return _token["value"]
        response = await client.post(
            _REDDIT_TOKEN_URL,
            data={"grant_type": "client_credentials"},
            auth=(settings.REDDIT_CLIENT_ID, settings.REDDIT_CLIENT_SECRET),
            headers={"User-Agent": settings.REDDIT_USER_AGENT},
        )
        response.raise_for_status()
        payload = response.json()
        _token["value"] = payload["access_token"]
        _token["expires_at"] = time.time() + float(payload.get("expires_in", 3600))
        return _token["value"]


def _listing_to_hits(payload: dict[str, Any], query: str, backend: str) -> list[dict[str, Any]]:
    hits = []
    for child in (payload.get("data") or {}).get("children", []):
        data = child.get("data") or {}
        permalink = data.get("permalink") or ""
        if not permalink or data.get("over_18"):
            continue
        hits.append(_hit(
            f"https://www.reddit.com{permalink}",
            data.get("title", ""),
            data.get("selftext", ""),
            "reddit",
            query,
            subreddit=data.get("subreddit_name_prefixed", ""),
            score=data.get("score"),
            num_comments=data.get("num_comments"),
            created_utc=data.get("created_utc"),
            reddit_id=data.get("id", ""),
            backend=backend,
        ))
    return hits


async def _reddit_json_search(query: str, max_results: int) -> tuple[list[dict[str, Any]] | None, str]:
    """Returns (hits, backend). hits is None when no JSON route is available."""
    global _public_json_blocked_until
    params = {"q": query, "limit": max_results, "sort": "relevance", "t": "year", "type": "link", "raw_json": 1}
    async with httpx.AsyncClient(timeout=HTTP_TIMEOUT) as client:
        if settings.REDDIT_API_ENABLED:
            try:
                token = await _reddit_token(client)
                response = await client.get(
                    f"{_REDDIT_OAUTH_BASE}/search", params=params,
                    headers={"Authorization": f"Bearer {token}", "User-Agent": settings.REDDIT_USER_AGENT},
                )
                response.raise_for_status()
                return _listing_to_hits(response.json(), query, "reddit-api"), "reddit-api"
            except Exception as exc:
                logger.warning("Reddit API search failed, falling back: %s", type(exc).__name__)

        if time.time() < _public_json_blocked_until:
            return None, ""
        try:
            response = await client.get(
                f"{_REDDIT_PUBLIC_BASE}/search.json", params=params,
                headers={"User-Agent": settings.REDDIT_USER_AGENT},
            )
            if response.status_code in (401, 403, 429):
                _public_json_blocked_until = time.time() + PUBLIC_JSON_COOLDOWN_SECONDS
                logger.info("Reddit public JSON returned %s; using metasearch for %ss",
                            response.status_code, PUBLIC_JSON_COOLDOWN_SECONDS)
                return None, ""
            response.raise_for_status()
            return _listing_to_hits(response.json(), query, "reddit-json"), "reddit-json"
        except Exception as exc:
            logger.info("Reddit public JSON unavailable: %s", type(exc).__name__)
            return None, ""


async def fetch_top_comments(hit: dict[str, Any], limit: int = 5) -> list[str]:
    """Top-level comments for one thread. Only uses the official API."""
    reddit_id = hit.get("reddit_id")
    if not (settings.REDDIT_API_ENABLED and reddit_id):
        return []
    try:
        async with httpx.AsyncClient(timeout=HTTP_TIMEOUT) as client:
            token = await _reddit_token(client)
            response = await client.get(
                f"{_REDDIT_OAUTH_BASE}/comments/{reddit_id}",
                params={"limit": limit * 2, "depth": 1, "sort": "top", "raw_json": 1},
                headers={"Authorization": f"Bearer {token}", "User-Agent": settings.REDDIT_USER_AGENT},
            )
            response.raise_for_status()
            listings = response.json()
    except Exception as exc:
        logger.info("Reddit comments unavailable for %s: %s", reddit_id, type(exc).__name__)
        return []
    if not isinstance(listings, list) or len(listings) < 2:
        return []
    comments = []
    for child in (listings[1].get("data") or {}).get("children", []):
        body = (child.get("data") or {}).get("body", "")
        if child.get("kind") == "t1" and body and body not in ("[deleted]", "[removed]"):
            comments.append(_clean(body, COMMENT_CHARS))
        if len(comments) >= limit:
            break
    return comments


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

async def search_reddit(query: str, max_results: int = RESULTS_PER_QUERY) -> list[dict[str, Any]]:
    hits, backend = await _reddit_json_search(query, max_results)
    if hits:
        logger.info("reddit search (%s): %s -> %d", backend, query, len(hits))
        return hits
    raw = await _metasearch(f"site:reddit.com {query}", max_results)
    hits = _normalise_metasearch(raw, query, only_reddit=True)
    logger.info("reddit search (metasearch): %s -> %d", query, len(hits))
    return hits


async def search_web(query: str, max_results: int = RESULTS_PER_QUERY) -> list[dict[str, Any]]:
    raw = await _metasearch(query, max_results)
    hits = _normalise_metasearch(raw, query, only_reddit=False)
    logger.info("web search: %s -> %d", query, len(hits))
    return hits


SEARCHERS = {"reddit": search_reddit, "web": search_web}


def source_status() -> list[dict[str, Any]]:
    reddit_backend = "reddit-api" if settings.REDDIT_API_ENABLED else "metasearch"
    return [
        {
            "source": "reddit",
            "active": reddit_backend,
            "comments": settings.REDDIT_API_ENABLED,
            "hint": (
                "Official Reddit API with top comments."
                if settings.REDDIT_API_ENABLED
                else "Public site:reddit.com discovery. Add REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET to include comments."
            ),
        },
        {"source": "web", "active": "metasearch", "comments": False, "hint": "Public web metasearch (reviews, forums, blogs)."},
    ]
