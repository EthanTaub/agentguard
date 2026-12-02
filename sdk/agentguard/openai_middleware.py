"""OpenAI middleware helpers (module-level convenience API).

Prefer :class:`agentguard.Client` for new code. These functions remain for
drop-in imports like ``from agentguard import create, patch_openai``.
"""

from __future__ import annotations

from agentguard.client import (
    DEFAULT_AGENT_ID,
    DEFAULT_API_URL,
    DEFAULT_TIMEOUT,
    DEFAULT_TOOL_NAME,
    Client,
    Guard,
    get_default_client,
    last_user_message,
    reset_default_client,
)

# Re-export for tests / older imports that patch this module's requests.post.
import requests  # noqa: F401


def evaluate_url() -> str:
    return get_default_client().evaluate_url


def ping() -> dict:
    """GET ``/healthz`` via the default client (cold-start wake-up)."""
    return get_default_client().ping()


def evaluate(message: str) -> None:
    """POST the user message to the AgentGuard API.

    Raises AgentGuardSecurityError when the API returns status \"blocked\".
    """
    get_default_client().evaluate(message)


def create(*args, **kwargs):
    """Wrapper for openai.chat.completions.create with an AgentGuard check first.

    Always evaluates before calling OpenAI. When ``stream=True`` is passed,
    the guard still runs first; streaming only starts if the request passes.
    """
    return get_default_client().create(*args, **kwargs)


def patch_openai():
    """Intercept client.chat.completions.create (openai Chat Completions API).

    Evaluation always runs before the underlying OpenAI call. Streaming
    (``stream=True``) is supported after a pass: the stream is only started
    once AgentGuard allows the request.
    """
    get_default_client().patch_openai()


def install():
    """Convenience alias for :func:`patch_openai`."""
    return patch_openai()


def guard(message):
    """Module-level guard using the default client (context manager / decorator)."""
    return get_default_client().guard(message)


__all__ = [
    "DEFAULT_AGENT_ID",
    "DEFAULT_API_URL",
    "DEFAULT_TIMEOUT",
    "DEFAULT_TOOL_NAME",
    "Client",
    "Guard",
    "create",
    "evaluate",
    "evaluate_url",
    "get_default_client",
    "guard",
    "install",
    "last_user_message",
    "patch_openai",
    "ping",
    "reset_default_client",
]
