from playwright.async_api import Browser, Playwright, async_playwright

from app.config import settings


class BrowserManager:
    """Owns Playwright and a shared Chromium instance for the API process."""

    def __init__(self) -> None:
        self._playwright: Playwright | None = None
        self._browser: Browser | None = None

    @property
    def is_running(self) -> bool:
        return self._browser is not None

    async def start(self) -> None:
        if self._browser is not None:
            return
        self._playwright = await async_playwright().start()
        self._browser = await self._playwright.chromium.launch(headless=settings.headless)

    async def stop(self) -> None:
        if self._browser is not None:
            await self._browser.close()
            self._browser = None
        if self._playwright is not None:
            await self._playwright.stop()
            self._playwright = None

    async def navigate_and_extract(self, url: str, snippet_length: int = 500) -> dict[str, str]:
        """Open URL in a fresh tab and return title, final URL, and body text snippet."""
        if self._browser is None:
            msg = "Browser is not started"
            raise RuntimeError(msg)

        page = await self._browser.new_page()
        try:
            await page.goto(url, wait_until="domcontentloaded", timeout=settings.navigation_timeout_ms)
            title = await page.title()
            final_url = page.url
            body_text = await page.inner_text("body")
            collapsed = " ".join(body_text.split())
            snippet = collapsed[:snippet_length]
            return {
                "title": title,
                "final_url": final_url,
                "text_snippet": snippet,
            }
        finally:
            await page.close()
