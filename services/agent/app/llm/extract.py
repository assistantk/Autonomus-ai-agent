from langchain_core.messages import HumanMessage, SystemMessage
from urllib.parse import urlparse

from app.config import settings
from app.llm.client import _chat_model
from app.schemas.recommendation import RecommendationExtraction, RecommendationItem

EXTRACT_SYSTEM = """You extract structured recommendations from a web page snapshot.
Return 1-5 items that best answer the user's goal.
Every item MUST include a real https URL visible in the snapshot or implied by the current page.
Do not invent URLs. Do not include cart/checkout links.
If the page is a single article, return one item for that article.
Optional: summary (one line), price (if shown), source_site (hostname).
"""


async def extract_recommendations(
    user_prompt: str,
    snapshot_text: str,
    *,
    page_url: str,
    plan: str | None = None,
) -> RecommendationExtraction:
    """LLM structured extraction validated against allowlist via RecommendationItem."""
    llm = _chat_model()
    model = llm.with_structured_output(RecommendationExtraction, method="json_mode")
    context = f"User goal:\n{user_prompt}\n\nCurrent page URL:\n{page_url}\n"
    if plan:
        context += f"\nPlan:\n{plan}\n"
    context += f"\nPage snapshot:\n{snapshot_text}"

    result = await model.ainvoke(
        [SystemMessage(content=EXTRACT_SYSTEM), HumanMessage(content=context)],
    )
    extraction = result if isinstance(result, RecommendationExtraction) else RecommendationExtraction.model_validate(result)

    # Fill source_site from URL when missing
    items: list[RecommendationItem] = []
    hosts: set[str] = set(extraction.sources_used)
    for item in extraction.items:
        host = urlparse(str(item.url)).hostname
        source = item.source_site or host
        if host:
            hosts.add(host)
        items.append(
            item.model_copy(update={"source_site": source}),
        )

    return RecommendationExtraction(
        items=items,
        sources_used=sorted(hosts),
    )
