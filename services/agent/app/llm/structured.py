"""Groq-safe structured LLM output (json_mode + manual JSON fallback)."""

from __future__ import annotations

import json
import re
from typing import TypeVar

from langchain_core.language_models.chat_models import BaseChatModel
from langchain_core.messages import HumanMessage
from pydantic import BaseModel

T = TypeVar("T", bound=BaseModel)


def _parse_json_object(text: str) -> dict:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    data = json.loads(cleaned)
    if not isinstance(data, dict):
        msg = "Expected JSON object"
        raise TypeError(msg)
    return data


async def invoke_structured(
    llm: BaseChatModel,
    model_cls: type[T],
    messages: list,
    *,
    retries: int = 3,
) -> T:
    """
    Parse structured output from Groq models.

    Do not use function_calling on openai/gpt-oss-* — Groq returns tool_use_failed.
    """
    last_error: Exception | None = None

    for _ in range(retries):
        try:
            bound = llm.with_structured_output(model_cls, method="json_mode")
            result = await bound.ainvoke(messages)
            if isinstance(result, model_cls):
                return result
            return model_cls.model_validate(result)
        except Exception as exc:  # noqa: BLE001
            last_error = exc

    json_hint = HumanMessage(
        content=(
            "Respond with a single JSON object only (no markdown, no commentary). "
            f"Schema fields: {list(model_cls.model_json_schema().get('properties', {}).keys())}"
        ),
    )
    try:
        response = await llm.ainvoke([*messages, json_hint])
        content = response.content
        if isinstance(content, list):
            content = "".join(
                block.get("text", "") if isinstance(block, dict) else str(block) for block in content
            )
        if not isinstance(content, str):
            content = str(content)
        return model_cls.model_validate(_parse_json_object(content))
    except Exception as exc:  # noqa: BLE001
        msg = f"LLM structured output failed: {last_error or exc}"
        raise RuntimeError(msg) from exc
