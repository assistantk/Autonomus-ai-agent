import base64
from typing import Any

from playwright.async_api import Page

EXTRACT_INTERACTABLES_JS = """
(maxRefs) => {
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

  return visible.slice(0, maxRefs).map((el, index) => {
    const tag = el.tagName.toLowerCase();
    const text = (el.innerText || el.getAttribute('aria-label') ||
      el.getAttribute('placeholder') || el.getAttribute('name') || '').trim();
    const href = el.href || el.getAttribute('href') || null;
    let role = el.getAttribute('role') || tag;
    if (tag === 'a' && href) role = 'link';
    if (tag === 'button') role = 'button';
    return {
      ref: index + 1,
      tag,
      role,
      name: text.slice(0, 120),
      href: href ? String(href).slice(0, 500) : null,
      input_type: el.getAttribute('type'),
    };
  });
}
"""


def format_snapshot_text(title: str, url: str, elements: list[dict[str, Any]]) -> str:
    """Human/LLM-readable listing of interactable refs."""
    lines = [f"Page title: {title}", f"URL: {url}", "", "Interactable elements:"]
    if not elements:
        lines.append("(none captured)")
        return "\n".join(lines)

    for item in elements:
        ref = item["ref"]
        role = item.get("role") or item.get("tag")
        name = item.get("name") or "(no label)"
        line = f'[{ref}] {role} "{name}"'
        href = item.get("href")
        if href:
            line += f" href={href}"
        input_type = item.get("input_type")
        if input_type:
            line += f" type={input_type}"
        lines.append(line)

    return "\n".join(lines)


async def capture_interactables(page: Page, max_refs: int) -> list[dict[str, Any]]:
    """Return up to max_refs visible interactable elements with numeric refs."""
    raw = await page.evaluate(EXTRACT_INTERACTABLES_JS, max_refs)
    if not isinstance(raw, list):
        return []
    return raw


async def capture_screenshot_base64(page: Page) -> tuple[str, str]:
    """PNG screenshot as base64 string; returns (mime_type, base64_data)."""
    png_bytes = await page.screenshot(type="png", full_page=False)
    encoded = base64.standard_b64encode(png_bytes).decode("ascii")
    return "image/png", encoded


async def build_page_snapshot(page: Page, max_refs: int) -> dict[str, Any]:
    """Full observation payload for one loaded page."""
    title = await page.title()
    url = page.url
    elements = await capture_interactables(page, max_refs)
    snapshot_text = format_snapshot_text(title, url, elements)
    mime, screenshot_base64 = await capture_screenshot_base64(page)
    return {
        "title": title,
        "final_url": url,
        "elements": elements,
        "element_count": len(elements),
        "snapshot_text": snapshot_text,
        "screenshot_mime": mime,
        "screenshot_base64": screenshot_base64,
    }
