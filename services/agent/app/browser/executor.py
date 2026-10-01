import asyncio
from typing import Any

from playwright.async_api import Page

from app.config import settings
from app.schemas.action import ActionType, AgentAction
from app.security.allowlist import assert_url_allowed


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


async def execute_action(page: Page, action: AgentAction) -> dict[str, Any]:
    """Apply one AgentAction on the current Playwright page."""
    action_type = action.action_type

    if action_type == ActionType.NAVIGATE:
        if not action.url:
            msg = "navigate requires url"
            raise ValueError(msg)
        assert_url_allowed(action.url, settings.allowlist_path)
        await page.goto(
            action.url,
            wait_until="domcontentloaded",
            timeout=settings.navigation_timeout_ms,
        )
        return {"status": "ok", "detail": "navigated", "final_url": page.url}

    if action_type == ActionType.CLICK:
        if action.ref is None:
            msg = "click requires ref"
            raise ValueError(msg)
        element = await _resolve_element(page, action.ref)
        await element.click()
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
