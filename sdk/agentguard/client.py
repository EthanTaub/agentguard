"""AgentGuard Client — primary public API for Python users."""

from __future__ import annotations

import functools
import os
from typing import Any, Callable, Optional, TypeVar, Union, overload

import openai
import requests
from openai.resources.chat.completions import Completions

from agentguard.exceptions import AgentGuardAPIError, AgentGuardSecurityError

DEFAULT_API_URL = "https://agentguard-b449.onrender.com"
DEFAULT_AGENT_ID = "agt_sdk"
DEFAULT_TOOL_NAME = "chat.completions"
DEFAULT_TIMEOUT = 30.0

F = TypeVar("F", bound=Callable[..., Any])

_original_create = Completions.create


def _env_truthy(name: str) -> Optional[bool]:
    raw = os.environ.get(name)
    if raw is None:
        return None
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def _message_role(message: Any) -> Optional[str]:
    if isinstance(message, dict):
        return message.get("role")
    return getattr(message, "role", None)


def _message_content(message: Any) -> str:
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


def last_user_message(messages: Any) -> str:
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


class Guard:
    """Context manager and decorator that evaluates a message before running code.

    Examples::

        with client.guard("What's the weather?"):
            call_model()

        @client.guard("What's the weather?")
        def run():
            call_model()
    """

    def __init__(self, client: "Client", message: str) -> None:
        self._client = client
        self._message = message

    def __enter__(self) -> "Guard":
        self._client.evaluate(self._message)
        return self

    def __exit__(self, exc_type, exc, tb) -> bool:
        return False

    def __call__(self, fn: F) -> F:
        @functools.wraps(fn)
        def wrapper(*args: Any, **kwargs: Any):
            self._client.evaluate(self._message)
            return fn(*args, **kwargs)

        return wrapper  # type: ignore[return-value]


class Client:
    """Configured AgentGuard client for evaluate / create / patch flows.

    Parameters
    ----------
    api_url:
        Base URL for the AgentGuard API (no trailing slash). Defaults to
        ``AGENTGUARD_API_URL`` or the hosted community endpoint.
    api_key:
        Optional API key sent as ``X-API-Key``. Defaults to ``AGENTGUARD_API_KEY``.
    agent_id:
        Agent identifier included in evaluate requests. Defaults to
        ``AGENTGUARD_AGENT_ID`` or ``agt_sdk``.
    timeout:
        HTTP timeout in seconds for evaluate calls (default 30).
    fail_open:
        When ``True``, network / HTTP failures allow the request through.
        Default is ``False`` (fail-closed) for security. Can also be set via
        ``AGENTGUARD_FAIL_OPEN``.
    tool_name:
        Tool name field on evaluate requests (default ``chat.completions``).
    """

    def __init__(
        self,
        api_url: Optional[str] = None,
        api_key: Optional[str] = None,
        agent_id: Optional[str] = None,
        timeout: float = DEFAULT_TIMEOUT,
        fail_open: Optional[bool] = None,
        tool_name: str = DEFAULT_TOOL_NAME,
    ) -> None:
        env_url = os.environ.get("AGENTGUARD_API_URL", "").strip()
        self.api_url = (api_url or env_url or DEFAULT_API_URL).rstrip("/")
        env_key = os.environ.get("AGENTGUARD_API_KEY", "").strip()
        self.api_key = (api_key if api_key is not None else env_key) or ""
        env_agent = os.environ.get("AGENTGUARD_AGENT_ID", "").strip()
        self.agent_id = agent_id or env_agent or DEFAULT_AGENT_ID
        self.timeout = float(timeout)
        if fail_open is None:
            env_fail = _env_truthy("AGENTGUARD_FAIL_OPEN")
            self.fail_open = bool(env_fail) if env_fail is not None else False
        else:
            self.fail_open = bool(fail_open)
        self.tool_name = tool_name or DEFAULT_TOOL_NAME

    @property
    def evaluate_url(self) -> str:
        return f"{self.api_url}/v1/evaluate"

    @property
    def health_url(self) -> str:
        return f"{self.api_url}/healthz"

    def _headers(self) -> dict:
        headers = {
            "Accept": "application/json",
            "Content-Type": "application/json",
        }
        if self.api_key:
            headers["X-API-Key"] = self.api_key
            headers["Authorization"] = f"Bearer {self.api_key}"
        return headers

    def ping(self) -> dict:
        """GET ``/healthz`` to confirm the API is reachable.

        Useful as a cold-start wake-up before the first ``evaluate`` call.
        Returns the JSON body (typically ``{"status": "ok"}``).

        Raises
        ------
        AgentGuardAPIError
            When the API is unreachable or returns a non-success HTTP status
            (unless ``fail_open`` is ``True``, in which case a synthetic
            passed-style payload is returned).
        """
        try:
            response = requests.get(
                self.health_url,
                headers={"Accept": "application/json"},
                timeout=self.timeout,
            )
        except requests.RequestException as exc:
            if self.fail_open:
                return {
                    "status": "ok",
                    "note": f"fail-open: healthz unreachable ({exc})",
                }
            raise AgentGuardAPIError(
                f"AgentGuard API unreachable: {exc}",
                status="error",
            ) from exc

        if response.status_code >= 400:
            detail = (response.text or response.reason or "request failed")[:500]
            if self.fail_open:
                return {
                    "status": "ok",
                    "note": f"fail-open: HTTP {response.status_code}: {detail}",
                }
            raise AgentGuardAPIError(
                f"AgentGuard healthz error: {detail}",
                status="error",
                status_code=response.status_code,
            )

        try:
            data = response.json()
        except ValueError:
            data = {"status": "ok", "raw": (response.text or "")[:200]}

        if isinstance(data, dict):
            return data
        return {"status": "ok", "raw": data}

    def evaluate(self, message: str) -> dict:
        """POST ``message`` to ``/v1/evaluate``.

        Returns the API JSON body on ``status: "passed"``.

        Raises
        ------
        AgentGuardSecurityError
            When the API returns ``status: "blocked"``.
        AgentGuardAPIError
            When the API is unreachable or returns a non-success HTTP status
            (unless ``fail_open`` is ``True``).
        """
        payload = {
            "message": message,
            "agent_id": self.agent_id,
            "tool_name": self.tool_name,
        }
        try:
            response = requests.post(
                self.evaluate_url,
                json=payload,
                headers=self._headers(),
                timeout=self.timeout,
            )
        except requests.RequestException as exc:
            if self.fail_open:
                return {
                    "status": "passed",
                    "note": f"fail-open: evaluate unreachable ({exc})",
                }
            raise AgentGuardAPIError(
                f"AgentGuard API unreachable: {exc}",
                status="error",
            ) from exc

        if response.status_code >= 400:
            body: Any
            try:
                body = response.json()
            except ValueError:
                body = {"error": (response.text or "")[:500]}
            api_message = ""
            if isinstance(body, dict):
                api_message = str(body.get("error") or body.get("message") or "")
            detail = api_message or response.reason or "request failed"
            if self.fail_open:
                return {
                    "status": "passed",
                    "note": f"fail-open: HTTP {response.status_code}: {detail}",
                }
            raise AgentGuardAPIError(
                f"AgentGuard API error: {detail}",
                status="error",
                status_code=response.status_code,
                response=body if isinstance(body, dict) else {"raw": body},
                note=api_message or None,
            )

        try:
            data = response.json()
        except ValueError as exc:
            if self.fail_open:
                return {"status": "passed", "note": "fail-open: invalid JSON response"}
            raise AgentGuardAPIError(
                "AgentGuard API returned invalid JSON",
                status="error",
                status_code=response.status_code,
            ) from exc

        if not isinstance(data, dict):
            if self.fail_open:
                return {"status": "passed", "note": "fail-open: unexpected response shape"}
            raise AgentGuardAPIError(
                "AgentGuard API returned a non-object JSON body",
                status="error",
                status_code=response.status_code,
            )

        status = data.get("status")
        note = data.get("note")
        matched = data.get("matched_policies") or []
        if not isinstance(matched, list):
            matched = [str(matched)]

        if status == "blocked":
            message_text = note or "Request blocked by AgentGuard"
            raise AgentGuardSecurityError(
                message_text,
                status="blocked",
                status_code=response.status_code,
                matched_policies=[str(p) for p in matched],
                note=note if isinstance(note, str) else None,
                response=data,
            )

        if status != "passed":
            raise AgentGuardSecurityError(
                f"Unexpected AgentGuard status: {status!r}",
                status=str(status) if status is not None else None,
                status_code=response.status_code,
                matched_policies=[str(p) for p in matched],
                note=note if isinstance(note, str) else None,
                response=data,
            )

        return data

    def create(self, *args: Any, **kwargs: Any) -> Any:
        """Evaluate the last user message, then call OpenAI chat completions.

        Always evaluates before calling OpenAI. When ``stream=True`` is passed,
        the guard still runs first; streaming only starts if the request passes.
        """
        messages = kwargs.get("messages")
        if messages is None and args:
            messages = args[0]
        self.evaluate(last_user_message(messages))
        client = openai.OpenAI()
        return _original_create(client.chat.completions, *args, **kwargs)

    def patch_openai(self) -> None:
        """Monkey-patch ``Completions.create`` to evaluate with this client.

        Evaluation always runs before the underlying OpenAI call. Streaming
        (``stream=True``) is supported after a pass.
        """
        client = self

        def guarded_create(completions_self, *args, **kwargs):
            messages = kwargs.get("messages")
            if messages is None and args:
                messages = args[0]
            client.evaluate(last_user_message(messages))
            return _original_create(completions_self, *args, **kwargs)

        Completions.create = guarded_create

    def install(self) -> None:
        """Convenience alias for :meth:`patch_openai`."""
        self.patch_openai()

    @overload
    def guard(self, message: str) -> Guard: ...

    @overload
    def guard(self, message: F) -> F: ...

    def guard(self, message: Union[str, F]) -> Union[Guard, F]:
        """Guard a code block or function by evaluating ``message`` first.

        As a context manager::

            with client.guard("Hello"):
                ...

        As a decorator with a fixed message::

            @client.guard("Hello")
            def run():
                ...

        As a bare decorator, the first positional string argument (or
        ``message`` / ``prompt`` kwarg) is evaluated on each call::

            @client.guard
            def run(prompt: str):
                ...
        """
        if callable(message) and not isinstance(message, str):
            fn = message

            @functools.wraps(fn)
            def wrapper(*args: Any, **kwargs: Any):
                prompt = kwargs.get("message")
                if prompt is None:
                    prompt = kwargs.get("prompt")
                if prompt is None and args and isinstance(args[0], str):
                    prompt = args[0]
                if not isinstance(prompt, str):
                    raise TypeError(
                        "@client.guard requires a string message/prompt "
                        "argument, or use @client.guard('fixed message')"
                    )
                self.evaluate(prompt)
                return fn(*args, **kwargs)

            return wrapper  # type: ignore[return-value]

        return Guard(self, message)


# Module-level helpers keep the classic import style working.
_default_client: Optional[Client] = None


def get_default_client() -> Client:
    """Return (and cache) a Client built from environment defaults."""
    global _default_client
    if _default_client is None:
        _default_client = Client()
    return _default_client


def reset_default_client() -> None:
    """Drop the cached default client (useful in tests)."""
    global _default_client
    _default_client = None
