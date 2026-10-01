from langchain_core.messages import HumanMessage, SystemMessage
from langchain_groq import ChatGroq

from app.config import settings
from app.schemas.action import AgentAction

SYSTEM_PROMPT = """You are an autonomous web browsing agent.
You receive a user goal and a page snapshot listing interactable elements as [ref] entries.
Choose exactly ONE next action to move toward the goal.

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


def get_structured_action_model():
    """Groq chat model with JSON schema constrained to AgentAction."""
    llm = ChatGroq(
        model=settings.groq_model,
        api_key=_require_api_key(),
        temperature=0.2,
    )
    return llm.with_structured_output(AgentAction)


async def propose_next_action(user_prompt: str, snapshot_text: str) -> AgentAction:
    """Ask the LLM for the next AgentAction given goal and observation."""
    model = get_structured_action_model()
    human_content = f"User goal:\n{user_prompt}\n\nPage snapshot:\n{snapshot_text}"
    messages = [
        SystemMessage(content=SYSTEM_PROMPT),
        HumanMessage(content=human_content),
    ]
    result = await model.ainvoke(messages)
    if isinstance(result, AgentAction):
        return result
    return AgentAction.model_validate(result)
