import os

import openai
import requests
from openai.resources.chat.completions import Completions

from agentguard.exceptions import AgentGuardSecurityError

DEFAULT_API_URL = "https://agentguard-b449.onrender.com"
DEFAULT_AGENT_ID = "agt_sdk"
DEFAULT_TOOL_NAME = "chat.completions"


def _api_base_url() -> str:
    return os.environ.get("AGENTGUARD_API_URL", DEFAULT_API_URL).rstrip("/")


def evaluate_url() -> str:
    return f"{_api_base_url()}/v1/evaluate"


_original_create = Completions.create


def _message_role(message):
    if isinstance(message, dict):
        return message.get("role")
    return getattr(message, "role", None)


def _message_content(message):
    """Extract text content from a chat message (dict or object).

    Handles string content, multimodal content parts, and None (common on
    assistant tool-call messages).
    """
    if isinstance(message, dict):
        content = message.get("content", "")
    else:
        content = getattr(message, "content", "")
    if content is None:
        return ""
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        parts = []
        for part in content:
            if isinstance(part, dict) and part.get("type") == "text":
                parts.append(part.get("text") or "")
            elif isinstance(part, str):
                parts.append(part)
            else:
                text = getattr(part, "text", None)
                if text:
                    parts.append(text)
        return "".join(parts)
    return str(content)


def last_user_message(messages):
    """Return the content of the last non-empty user message.

    Skips assistant / tool / function roles (including tool-call turns) so
    conversations with function calling still yield a useful user prompt.
    """
    for message in reversed(messages or []):
        if _message_role(message) == "user":
            content = _message_content(message)
            if content:
                return content
    return ""


def _request_headers() -> dict:
    """Optional auth header when AGENTGUARD_API_KEY is set."""
    api_key = os.environ.get("AGENTGUARD_API_KEY", "").strip()
    if not api_key:
        return {}
    return {"X-API-Key": api_key}


def evaluate(message: str) -> None:
    """POST the user message to the AgentGuard API.

    Raises AgentGuardSecurityError when the API returns status \"blocked\".
    """
    payload = {
        "message": message,
        "agent_id": os.environ.get("AGENTGUARD_AGENT_ID", DEFAULT_AGENT_ID),
        "tool_name": DEFAULT_TOOL_NAME,
    }
    response = requests.post(
        evaluate_url(),
        json=payload,
        headers=_request_headers(),
        timeout=30,
    )
    response.raise_for_status()
    data = response.json()
    if data.get("status") == "blocked":
        raise AgentGuardSecurityError("Request blocked by AgentGuard")
    if data.get("status") != "passed":
        raise AgentGuardSecurityError(
            f"Unexpected AgentGuard status: {data.get('status')!r}"
        )


def create(*args, **kwargs):
    """Wrapper for openai.chat.completions.create with an AgentGuard check first.

    Always evaluates before calling OpenAI. When ``stream=True`` is passed,
    the guard still runs first; streaming only starts if the request passes.
    """
    messages = kwargs.get("messages")
    if messages is None and args:
        messages = args[0]
    evaluate(last_user_message(messages))
    client = openai.OpenAI()
    return _original_create(client.chat.completions, *args, **kwargs)


def patch_openai():
    """Intercept client.chat.completions.create (openai Chat Completions API).

    Evaluation always runs before the underlying OpenAI call. Streaming
    (``stream=True``) is supported after a pass: the stream is only started
    once AgentGuard allows the request.
    """

    def guarded_create(self, *args, **kwargs):
        messages = kwargs.get("messages")
        if messages is None and args:
            messages = args[0]
        evaluate(last_user_message(messages))
        return _original_create(self, *args, **kwargs)

    Completions.create = guarded_create


def install():
    """Convenience alias for :func:`patch_openai`."""
    return patch_openai()
