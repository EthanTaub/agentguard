"""Additive edge-case coverage for Client / message helpers (beyond happy path)."""

from types import SimpleNamespace
from unittest.mock import MagicMock, patch

import pytest
import requests

from agentguard import (
    AgentGuardAPIError,
    AgentGuardSecurityError,
    Client,
    evaluate_url,
    last_user_message,
    reset_default_client,
)
from agentguard.client import _message_content


@pytest.fixture(autouse=True)
def _reset_client():
    reset_default_client()
    yield
    reset_default_client()


def _json_response(payload, status_code=200):
    mock_response = MagicMock()
    mock_response.status_code = status_code
    mock_response.json.return_value = payload
    mock_response.text = str(payload)
    mock_response.reason = "OK" if status_code < 400 else "Error"
    return mock_response


class TestMessageContentEdges:
    def test_non_string_non_list_content_stringified(self):
        assert _message_content({"role": "user", "content": 42}) == "42"

    def test_list_with_string_parts_and_object_parts(self):
        part = SimpleNamespace(text="obj-text")
        messages = [
            {
                "role": "user",
                "content": [
                    "plain-",
                    {"type": "text", "text": None},
                    {"type": "image_url", "image_url": {"url": "x"}},
                    part,
                ],
            }
        ]
        assert last_user_message(messages) == "plain-obj-text"

    def test_whitespace_only_user_is_kept(self):
        messages = [
            {"role": "user", "content": "kept"},
            {"role": "user", "content": "   "},
        ]
        # Non-empty whitespace is truthy, so it wins as the "last" user message.
        assert last_user_message(messages) == "   "


class TestClientEnvAndHeaders:
    def test_env_api_url_strips_slash(self, monkeypatch):
        monkeypatch.setenv("AGENTGUARD_API_URL", "https://example.test/guard/")
        monkeypatch.delenv("AGENTGUARD_API_KEY", raising=False)
        reset_default_client()
        client = Client()
        assert client.api_url == "https://example.test/guard"
        assert evaluate_url() == "https://example.test/guard/v1/evaluate"

    def test_env_fail_open_truthy(self, monkeypatch):
        monkeypatch.setenv("AGENTGUARD_FAIL_OPEN", "yes")
        client = Client()
        assert client.fail_open is True

    def test_explicit_empty_api_key_skips_auth_headers(self):
        client = Client(api_key="")
        headers = client._headers()
        assert "X-API-Key" not in headers
        assert "Authorization" not in headers


class TestEvaluateEdges:
    @patch("agentguard.client.requests.post")
    def test_unexpected_status_raises_security_error(self, mock_post):
        mock_post.return_value = _json_response({"status": "weird"})
        with pytest.raises(AgentGuardSecurityError, match="Unexpected"):
            Client(api_url="https://ag.test").evaluate("hello")

    @patch("agentguard.client.requests.post")
    def test_invalid_json_fail_closed(self, mock_post):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.side_effect = ValueError("no json")
        mock_response.text = "not-json"
        mock_post.return_value = mock_response

        with pytest.raises(AgentGuardAPIError, match="invalid JSON"):
            Client(api_url="https://ag.test", fail_open=False).evaluate("hi")

    @patch("agentguard.client.requests.post")
    def test_invalid_json_fail_open(self, mock_post):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.side_effect = ValueError("no json")
        mock_post.return_value = mock_response

        data = Client(api_url="https://ag.test", fail_open=True).evaluate("hi")
        assert data["status"] == "passed"
        assert "fail-open" in data["note"]

    @patch("agentguard.client.requests.post")
    def test_non_object_json_fail_closed(self, mock_post):
        mock_post.return_value = _json_response(["not", "an", "object"])
        with pytest.raises(AgentGuardAPIError, match="non-object"):
            Client(api_url="https://ag.test", fail_open=False).evaluate("hi")

    @patch("agentguard.client.requests.post")
    def test_matched_policies_non_list_coerced(self, mock_post):
        mock_post.return_value = _json_response(
            {"status": "blocked", "note": "nope", "matched_policies": "pol_one"}
        )
        with pytest.raises(AgentGuardSecurityError) as exc_info:
            Client(api_url="https://ag.test").evaluate("bad")
        assert exc_info.value.matched_policies == ["pol_one"]


class TestCreateEdges:
    @patch("agentguard.client._original_create")
    @patch("agentguard.client.openai.OpenAI")
    @patch("agentguard.client.requests.post")
    def test_messages_from_positional_args(
        self, mock_post, mock_openai_cls, mock_original
    ):
        mock_post.return_value = _json_response({"status": "passed"})
        mock_openai_cls.return_value = MagicMock()
        expected = MagicMock(name="completion")
        mock_original.return_value = expected

        messages = [{"role": "user", "content": "positional"}]
        result = Client(api_url="https://ag.test").create(messages)

        assert result is expected
        assert mock_post.call_args.kwargs["json"]["message"] == "positional"

    @patch("agentguard.client._original_create")
    @patch("agentguard.client.openai.OpenAI")
    @patch("agentguard.client.requests.post")
    def test_empty_messages_evaluates_empty_prompt(
        self, mock_post, mock_openai_cls, mock_original
    ):
        mock_post.return_value = _json_response({"status": "passed"})
        mock_openai_cls.return_value = MagicMock()
        mock_original.return_value = MagicMock()

        Client(api_url="https://ag.test").create(model="gpt-4o-mini", messages=[])
        assert mock_post.call_args.kwargs["json"]["message"] == ""


class TestGuardEdges:
    @patch("agentguard.client.requests.post")
    def test_bare_decorator_requires_string_prompt(self, mock_post):
        client = Client(api_url="https://ag.test")

        @client.guard
        def run(count: int):
            return count

        with pytest.raises(TypeError, match="string message/prompt"):
            run(3)
        mock_post.assert_not_called()

    @patch("agentguard.client.requests.post")
    def test_bare_decorator_message_kwarg(self, mock_post):
        mock_post.return_value = _json_response({"status": "passed"})
        client = Client(api_url="https://ag.test")

        @client.guard
        def run(*, message: str):
            return message

        assert run(message="via kw") == "via kw"
        assert mock_post.call_args.kwargs["json"]["message"] == "via kw"


class TestPingEdges:
    @patch("agentguard.client.requests.get")
    def test_ping_http_error_fail_closed(self, mock_get):
        mock_response = MagicMock()
        mock_response.status_code = 502
        mock_response.reason = "Bad Gateway"
        mock_response.text = "bad"
        mock_get.return_value = mock_response

        with pytest.raises(AgentGuardAPIError):
            Client(api_url="https://ag.test", fail_open=False).ping()

    @patch("agentguard.client.requests.get")
    def test_ping_non_dict_json_wrapped(self, mock_get):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = ["ok"]
        mock_get.return_value = mock_response

        result = Client(api_url="https://ag.test").ping()
        assert result["status"] == "ok"
        assert result["raw"] == ["ok"]
