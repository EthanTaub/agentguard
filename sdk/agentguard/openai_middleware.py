import openai
import requests
from openai.resources.chat.completions import Completions

from agentguard.exceptions import AgentGuardSecurityError

EVALUATE_URL = "http://localhost:8080/v1/evaluate"

_original_create = Completions.create


def _message_role(message):
    if isinstance(message, dict):
        return message.get("role")
    return getattr(message, "role", None)


def _message_content(message):
    if isinstance(message, dict):
        content = message.get("content", "")
    else:
        content = getattr(message, "content", "")
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        parts = []
        for part in content:
            if isinstance(part, dict) and part.get("type") == "text":
                parts.append(part.get("text", ""))
            elif isinstance(part, str):
                parts.append(part)
        return "".join(parts)
    return "" if content is None else str(content)


def last_user_message(messages):
    """Return the content of the last user message in a chat messages array."""
    for message in reversed(messages or []):
        if _message_role(message) == "user":
            return _message_content(message)
    return ""


def evaluate(message: str) -> None:
    """POST the user message to the local AgentGuard API.

    Raises AgentGuardSecurityError when the API returns status \"blocked\".
    """
    response = requests.post(EVALUATE_URL, json={"message": message}, timeout=30)
    response.raise_for_status()
    data = response.json()
    if data.get("status") == "blocked":
        raise AgentGuardSecurityError("Request blocked by AgentGuard")
    if data.get("status") != "passed":
        raise AgentGuardSecurityError(
            f"Unexpected AgentGuard status: {data.get('status')!r}"
        )


def create(*args, **kwargs):
    """Wrapper for openai.chat.completions.create with an AgentGuard check first."""
    messages = kwargs.get("messages")
    if messages is None and args:
        messages = args[0]
    evaluate(last_user_message(messages))
    client = openai.OpenAI()
    return _original_create(client.chat.completions, *args, **kwargs)


def patch_openai():
    """Intercept client.chat.completions.create (openai Chat Completions API)."""

    def guarded_create(self, *args, **kwargs):
        evaluate(last_user_message(kwargs.get("messages")))
        return _original_create(self, *args, **kwargs)

    Completions.create = guarded_create
