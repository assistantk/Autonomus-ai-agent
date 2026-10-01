import asyncio
from typing import Any
from urllib.parse import urljoin, urlparse

from playwright.async_api import Page

from app.config import settings
from app.schemas.action import ActionType, AgentAction
from app.security.allowlist import AllowlistViolationError, assert_page_allowed, validate_url_allowed


async def _resolve_element(page: Page, ref: int) -> Any:
    """Return the DOM node handle for snapshot ref (1-based)."""
    if ref < 1:
        msg = f"Invalid ref: {ref}"
        raise ValueError(msg)

    handle = await page.evaluate_handle(
        """
        ([ref, maxRefs]) => {
          const selector = [
            'a[href]',
            'button',
            'input:not([type=hidden])',
            'textarea',
            'select',
            '[role="button"]',
            '[role="link"]',
          ].join(',');
          const nodes = Array.from(document.querySelectorAll(selector));
          const visible = nodes.filter((el) => {
            const style = window.getComputedStyle(el);
            if (style.visibility === 'hidden' || style.display === 'none') return false;
            const rect = el.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
          });
          const list = visible.slice(0, maxRefs);
          return list[ref - 1] || null;
        }
        """,
        [ref, settings.max_snapshot_refs],
    )
    element = handle.as_element()
    if element is None:
        msg = f"Ref {ref} not found on page"
        raise ValueError(msg)
    return element


async def _href_if_link(element) -> str | None:
    href = await element.get_attribute("href")
    if not href or href.startswith("#") or href.lower().startswith("javascript:"):
        return None
    return href


def _enforce_post_navigation(page: Page) -> None:
    assert_page_allowed(page.url, settings.allowlist_path)


async def execute_action(page: Page, action: AgentAction) -> dict[str, Any]:
    """Apply one AgentAction on the current Playwright page."""
    action_type = action.action_type

    if action_type == ActionType.NAVIGATE:
        if not action.url:
            msg = "navigate requires url"
            raise ValueError(msg)
        validate_url_allowed(action.url, settings.allowlist_path)
        await page.goto(
            action.url,
            wait_until="domcontentloaded",
            timeout=settings.navigation_timeout_ms,
        )
        _enforce_post_navigation(page)
        return {"status": "ok", "detail": "navigated", "final_url": page.url}

    if action_type == ActionType.CLICK:
        if action.ref is None:
            msg = "click requires ref"
            raise ValueError(msg)
        element = await _resolve_element(page, action.ref)
        pending_href = await _href_if_link(element)
        if pending_href:
            absolute = urljoin(page.url, pending_href)
            if absolute.startswith("http"):
                try:
                    validate_url_allowed(absolute, settings.allowlist_path)
                except AllowlistViolationError as exc:
                    host = urlparse(absolute).hostname or absolute
                    msg = f"Click would open non-allowlisted host: {host}"
                    raise AllowlistViolationError(msg) from exc
        await element.click()
        await page.wait_for_load_state("domcontentloaded", timeout=settings.navigation_timeout_ms)
        try:
            _enforce_post_navigation(page)
        except AllowlistViolationError as exc:
            msg = f"Click navigated to blocked URL: {page.url}"
            raise AllowlistViolationError(msg) from exc
        return {"status": "ok", "detail": "clicked", "ref": action.ref, "final_url": page.url}

    if action_type == ActionType.TYPE:
        if action.ref is None or not action.text:
            msg = "type requires ref and text"
            raise ValueError(msg)
        element = await _resolve_element(page, action.ref)
        await element.fill(action.text)
        return {
            "status": "ok",
            "detail": "typed",
            "ref": action.ref,
            "text": action.text,
            "final_url": page.url,
        }

    if action_type == ActionType.SCROLL:
        await page.evaluate("window.scrollBy(0, Math.min(window.innerHeight, 600))")
        return {"status": "ok", "detail": "scrolled", "final_url": page.url}

    if action_type == ActionType.WAIT:
        await asyncio.sleep(1.0)
        return {"status": "ok", "detail": "waited", "final_url": page.url}

    if action_type in (ActionType.EXTRACT, ActionType.DONE, ActionType.NEED_HUMAN):
        return {"status": "ok", "detail": action_type.value, "final_url": page.url}

    msg = f"Unsupported action: {action_type}"
    raise ValueError(msg)
