"""AgentGuard SDK exceptions."""

from __future__ import annotations

from typing import Any, Mapping, Optional, Sequence


class AgentGuardError(Exception):
    """Base class for all AgentGuard SDK errors."""

    def __init__(
        self,
        message: str,
        *,
        status: Optional[str] = None,
        status_code: Optional[int] = None,
        matched_policies: Optional[Sequence[str]] = None,
        note: Optional[str] = None,
        response: Optional[Mapping[str, Any]] = None,
    ) -> None:
        super().__init__(message)
        self.status = status
        self.status_code = status_code
        self.matched_policies = list(matched_policies or [])
        self.note = note
        self.response = dict(response) if response is not None else None

    def __str__(self) -> str:
        parts = [super().__str__()]
        if self.status is not None:
            parts.append(f"status={self.status!r}")
        if self.status_code is not None:
            parts.append(f"http={self.status_code}")
        if self.matched_policies:
            parts.append(f"policies={self.matched_policies!r}")
        if self.note:
            parts.append(f"note={self.note!r}")
        return " | ".join(parts)


class AgentGuardSecurityError(AgentGuardError):
    """Raised when AgentGuard blocks a request (policy match)."""


class AgentGuardAPIError(AgentGuardError):
    """Raised when the evaluate API is unreachable or returns an error.

    With the default fail-closed policy, network failures and non-2xx
    responses raise this instead of letting the OpenAI call proceed.
    """
