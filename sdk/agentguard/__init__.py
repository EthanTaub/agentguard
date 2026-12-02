"""AgentGuard — guard OpenAI chat completions before they reach the model."""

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
from agentguard.exceptions import (
    AgentGuardAPIError,
    AgentGuardError,
    AgentGuardSecurityError,
)
from agentguard.openai_middleware import (
    create,
    evaluate,
    evaluate_url,
    guard,
    install,
    patch_openai,
    ping,
)

__version__ = "0.3.0"

__all__ = [
    "AgentGuardAPIError",
    "AgentGuardError",
    "AgentGuardSecurityError",
    "Client",
    "DEFAULT_AGENT_ID",
    "DEFAULT_API_URL",
    "DEFAULT_TIMEOUT",
    "DEFAULT_TOOL_NAME",
    "Guard",
    "__version__",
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
