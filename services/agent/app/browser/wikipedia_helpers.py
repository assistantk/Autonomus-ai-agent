"""Wikipedia-specific navigation helpers (search → article)."""

from urllib.parse import urljoin

from playwright.async_api import Page

from app.config import settings
from app.security.allowlist import assert_page_allowed


async def bootstrap_wikipedia(page: Page) -> bool:
    """
    If on Wikipedia search results, open the first article hit automatically.

    Returns True when navigation occurred.
    """
    url = page.url
    if "wikipedia.org" not in url:
        return False

    is_search = "search=" in url or "Special:Search" in url
    if not is_search:
        return False

    locator = page.locator(".mw-search-result-heading a").first
    if await locator.count() == 0:
        return False

    href = await locator.get_attribute("href")
    if not href:
        return False

    target = urljoin("https://en.wikipedia.org", href)
    await page.goto(target, wait_until="domcontentloaded", timeout=settings.navigation_timeout_ms)
    assert_page_allowed(page.url, settings.allowlist_path)
    return True
