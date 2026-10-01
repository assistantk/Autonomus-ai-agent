from langchain_core.messages import HumanMessage, SystemMessage
from langchain_groq import ChatGroq

from app.config import settings
from app.schemas.action import AgentAction

SYSTEM_PROMPT = """You are an autonomous web browsing agent.
You receive a user goal and a page snapshot listing interactable elements as [ref] entries.
Choose exactly ONE next action to move toward the goal.

Output JSON with these fields:
- thought (required string): one sentence explaining your choice
- action_type: navigate | click | type | scroll | wait | extract | done | need_human
- ref: integer when using click/type, else null
- text: string when typing, else null
- url: full https URL when navigating, else null
- reason: optional extra note

Rules:
- Use "click" or "type" with a valid ref from the snapshot when interacting with the page.
- Use "navigate" only with a full https URL when a direct navigation is needed.
- Use "done" when the goal is already satisfied on the current page.
- Use "need_human" for CAPTCHA, login, or blocked steps.
- Do not suggest cart, checkout, or payment actions.
- Prefer the smallest safe step (one click or one field) per turn.
"""


def _require_api_key() -> str:
    if not settings.groq_api_key:
        msg = "GROQ_API_KEY is not configured"
        raise RuntimeError(msg)
    return settings.groq_api_key


def _chat_model() -> ChatGroq:
    return ChatGroq(
        model=settings.groq_model,
        api_key=_require_api_key(),
        temperature=0.2,
    )


def _normalize_action(action: AgentAction) -> AgentAction:
    thought = (action.thought or "").strip()
    if not thought and action.reason:
        thought = action.reason.strip()
    if not thought:
        thought = f"Proceeding with {action.action_type.value}."
    return action.model_copy(update={"thought": thought})


async def propose_next_action(user_prompt: str, snapshot_text: str) -> AgentAction:
    """Ask the LLM for the next AgentAction given goal and observation."""
    human_content = f"User goal:\n{user_prompt}\n\nPage snapshot:\n{snapshot_text}"
    messages = [
        SystemMessage(content=SYSTEM_PROMPT),
        HumanMessage(content=human_content),
    ]
    llm = _chat_model()
    last_error: Exception | None = None

    # json_mode avoids Groq tool-call schema failures on openai/gpt-oss-* models.
    for method in ("json_mode", "function_calling"):
        try:
            model = llm.with_structured_output(AgentAction, method=method)
            result = await model.ainvoke(messages)
            parsed = result if isinstance(result, AgentAction) else AgentAction.model_validate(result)
            return _normalize_action(parsed)
        except Exception as exc:  # noqa: BLE001
            last_error = exc
            continue

    msg = f"LLM structured output failed: {last_error}"
    raise RuntimeError(msg) from last_error
