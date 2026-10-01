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
    if not href or href.lower().startswith("javascript:"):
        return None
    return href


async def _scroll_to_fragment(page: Page, fragment: str) -> None:
    """In-page #section links (Wikipedia Further reading, etc.)."""
    frag = fragment.lstrip("#")
    if not frag:
        return
    await page.evaluate(
        """
        ([id]) => {
          const el =
            document.getElementById(id) ||
            document.querySelector(`[id="${id}"]`) ||
            document.querySelector(`a[name="${id}"]`);
          if (el) {
            el.scrollIntoView({ block: "start", inline: "nearest", behavior: "instant" });
          }
        }
        """,
        [frag],
    )
    await asyncio.sleep(0.3)


async def _scroll_element_into_view(element) -> None:
    """Center element in viewport — fixes Playwright 'outside of the viewport' on long pages."""
    await element.evaluate(
        """(el) => {
          el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
        }""",
    )
    await asyncio.sleep(0.2)


async def _navigate_allowlisted(page: Page, url: str) -> None:
    validate_url_allowed(url, settings.allowlist_path)
    await page.goto(
        url,
        wait_until="domcontentloaded",
        timeout=settings.navigation_timeout_ms,
    )
    _enforce_post_navigation(page)


async def _perform_click(page: Page, element, *, pending_href: str | None) -> str:
    """
    Click ref target; for allowlisted links prefer direct navigation when click is flaky.
    Returns detail string for the action log.
    """
    click_timeout = min(settings.navigation_timeout_ms, 15_000)
    await _scroll_element_into_view(element)

    if pending_href and pending_href.startswith("#"):
        await _scroll_to_fragment(page, pending_href)
        return "scrolled_to_fragment"

    if pending_href:
        absolute = urljoin(page.url, pending_href)
        if absolute.startswith("http"):
            try:
                validate_url_allowed(absolute, settings.allowlist_path)
            except AllowlistViolationError as exc:
                host = urlparse(absolute).hostname or absolute
                msg = f"Click would open non-allowlisted host: {host}"
                raise AllowlistViolationError(msg) from exc
            await _navigate_allowlisted(page, absolute)
            return "navigated_via_link"

    try:
        await element.click(timeout=click_timeout)
        return "clicked"
    except Exception:  # noqa: BLE001
        await _scroll_element_into_view(element)
        try:
            await element.click(force=True, timeout=click_timeout)
            return "clicked_forced"
        except Exception:  # noqa: BLE001
            if pending_href:
                absolute = urljoin(page.url, pending_href)
                if absolute.startswith("http"):
                    await _navigate_allowlisted(page, absolute)
                    return "navigated_via_link_fallback"
            raise


def _enforce_post_navigation(page: Page) -> None:
    assert_page_allowed(page.url, settings.allowlist_path)


async def execute_action(page: Page, action: AgentAction) -> dict[str, Any]:
    """Apply one AgentAction on the current Playwright page."""
    action_type = action.action_type

    if action_type == ActionType.NAVIGATE:
        if not action.url:
            msg = "navigate requires url"
            raise ValueError(msg)
        await _navigate_allowlisted(page, action.url)
        return {"status": "ok", "detail": "navigated", "final_url": page.url}

    if action_type == ActionType.CLICK:
        if action.ref is None:
            msg = "click requires ref"
            raise ValueError(msg)
        element = await _resolve_element(page, action.ref)
        pending_href = await _href_if_link(element)
        detail = await _perform_click(page, element, pending_href=pending_href)
        await page.wait_for_load_state("domcontentloaded", timeout=settings.navigation_timeout_ms)
        try:
            _enforce_post_navigation(page)
        except AllowlistViolationError as exc:
            msg = f"Click navigated to blocked URL: {page.url}"
            raise AllowlistViolationError(msg) from exc
        return {"status": "ok", "detail": detail, "ref": action.ref, "final_url": page.url}

    if action_type == ActionType.TYPE:
        if action.ref is None or not action.text:
            msg = "type requires ref and text"
            raise ValueError(msg)
        element = await _resolve_element(page, action.ref)
        await _scroll_element_into_view(element)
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
