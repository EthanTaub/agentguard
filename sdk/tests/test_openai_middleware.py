from types import SimpleNamespace
from unittest.mock import MagicMock, patch

import pytest

from agentguard import AgentGuardSecurityError, install, last_user_message, patch_openai
from agentguard.openai_middleware import create, evaluate


class TestLastUserMessage:
    def test_simple_user_message(self):
        messages = [{"role": "user", "content": "hello"}]
        assert last_user_message(messages) == "hello"

    def test_skips_system_and_assistant(self):
        messages = [
            {"role": "system", "content": "You are helpful."},
            {"role": "user", "content": "first"},
            {"role": "assistant", "content": "reply"},
            {"role": "user", "content": "second"},
        ]
        assert last_user_message(messages) == "second"

    def test_tool_call_conversation_finds_prior_user(self):
        messages = [
            {"role": "user", "content": "What's the weather in Austin?"},
            {
                "role": "assistant",
                "content": None,
                "tool_calls": [
                    {
                        "id": "call_1",
                        "type": "function",
                        "function": {
                            "name": "get_weather",
                            "arguments": '{"city":"Austin"}',
                        },
                    }
                ],
            },
            {
                "role": "tool",
                "tool_call_id": "call_1",
                "content": '{"temp": 72}',
            },
        ]
        assert last_user_message(messages) == "What's the weather in Austin?"

    def test_legacy_function_role_skipped(self):
        messages = [
            {"role": "user", "content": "run the search"},
            {
                "role": "assistant",
                "content": None,
                "function_call": {"name": "search", "arguments": "{}"},
            },
            {"role": "function", "name": "search", "content": '{"hits": []}'},
        ]
        assert last_user_message(messages) == "run the search"

    def test_skips_empty_user_messages(self):
        messages = [
            {"role": "user", "content": "real prompt"},
            {"role": "assistant", "content": "ok"},
            {"role": "user", "content": ""},
            {"role": "user", "content": None},
        ]
        assert last_user_message(messages) == "real prompt"

    def test_multimodal_content_parts(self):
        messages = [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": "describe "},
                    {"type": "image_url", "image_url": {"url": "https://x"}},
                    {"type": "text", "text": "this"},
                ],
            }
        ]
        assert last_user_message(messages) == "describe this"

    def test_object_style_messages(self):
        messages = [
            SimpleNamespace(role="user", content="from object"),
            SimpleNamespace(role="assistant", content=None, tool_calls=[]),
            SimpleNamespace(role="tool", content='{"ok": true}'),
        ]
        assert last_user_message(messages) == "from object"

    def test_empty_or_none_messages(self):
        assert last_user_message([]) == ""
        assert last_user_message(None) == ""


class TestEvaluate:
    @patch("agentguard.openai_middleware.requests.post")
    def test_blocked_raises_security_error(self, mock_post):
        mock_response = MagicMock()
        mock_response.json.return_value = {"status": "blocked", "reason": "jailbreak"}
        mock_response.raise_for_status = MagicMock()
        mock_post.return_value = mock_response

        with pytest.raises(AgentGuardSecurityError, match="blocked"):
            evaluate("malicious prompt")

        mock_post.assert_called_once()
        _, kwargs = mock_post.call_args
        assert kwargs["json"]["message"] == "malicious prompt"
        assert "agent_id" in kwargs["json"]
        assert kwargs["json"]["tool_name"] == "chat.completions"

    @patch("agentguard.openai_middleware.requests.post")
    def test_passed_does_not_raise(self, mock_post):
        mock_response = MagicMock()
        mock_response.json.return_value = {"status": "passed"}
        mock_response.raise_for_status = MagicMock()
        mock_post.return_value = mock_response

        evaluate("benign prompt")  # should not raise


class TestCreate:
    @patch("agentguard.openai_middleware._original_create")
    @patch("agentguard.openai_middleware.openai.OpenAI")
    @patch("agentguard.openai_middleware.requests.post")
    def test_passed_calls_openai(self, mock_post, mock_openai_cls, mock_original):
        mock_response = MagicMock()
        mock_response.json.return_value = {"status": "passed"}
        mock_response.raise_for_status = MagicMock()
        mock_post.return_value = mock_response

        client = MagicMock()
        mock_openai_cls.return_value = client
        expected = MagicMock(name="completion")
        mock_original.return_value = expected

        messages = [{"role": "user", "content": "hi"}]
        result = create(model="gpt-4o-mini", messages=messages)

        assert result is expected
        mock_original.assert_called_once()
        mock_post.assert_called_once()

    @patch("agentguard.openai_middleware._original_create")
    @patch("agentguard.openai_middleware.openai.OpenAI")
    @patch("agentguard.openai_middleware.requests.post")
    def test_blocked_does_not_call_openai(
        self, mock_post, mock_openai_cls, mock_original
    ):
        mock_response = MagicMock()
        mock_response.json.return_value = {"status": "blocked"}
        mock_response.raise_for_status = MagicMock()
        mock_post.return_value = mock_response

        with pytest.raises(AgentGuardSecurityError):
            create(model="gpt-4o-mini", messages=[{"role": "user", "content": "bad"}])

        mock_original.assert_not_called()
        mock_openai_cls.assert_not_called()

    @patch("agentguard.openai_middleware._original_create")
    @patch("agentguard.openai_middleware.openai.OpenAI")
    @patch("agentguard.openai_middleware.requests.post")
    def test_stream_true_evaluates_then_forwards(
        self, mock_post, mock_openai_cls, mock_original
    ):
        mock_response = MagicMock()
        mock_response.json.return_value = {"status": "passed"}
        mock_response.raise_for_status = MagicMock()
        mock_post.return_value = mock_response

        client = MagicMock()
        mock_openai_cls.return_value = client
        stream_obj = MagicMock(name="stream")
        mock_original.return_value = stream_obj

        messages = [{"role": "user", "content": "stream me"}]
        result = create(model="gpt-4o-mini", messages=messages, stream=True)

        assert result is stream_obj
        mock_post.assert_called_once()
        call_kwargs = mock_original.call_args.kwargs
        assert call_kwargs.get("stream") is True


class TestPatchOpenAI:
    @patch("agentguard.openai_middleware._original_create")
    @patch("agentguard.openai_middleware.requests.post")
    def test_patch_blocked_raises(self, mock_post, mock_original):
        from openai.resources.chat.completions import Completions

        mock_response = MagicMock()
        mock_response.json.return_value = {"status": "blocked"}
        mock_response.raise_for_status = MagicMock()
        mock_post.return_value = mock_response

        original = Completions.create
        try:
            patch_openai()
            completions = MagicMock()
            with pytest.raises(AgentGuardSecurityError):
                Completions.create(
                    completions,
                    model="gpt-4o-mini",
                    messages=[{"role": "user", "content": "bad"}],
                )
            mock_original.assert_not_called()
        finally:
            Completions.create = original

    def test_install_is_alias_for_patch_openai(self):
        from openai.resources.chat.completions import Completions

        from agentguard import openai_middleware as mod

        original = Completions.create
        try:
            with patch.object(mod, "patch_openai") as mock_patch:
                mod.install()
                mock_patch.assert_called_once_with()
        finally:
            Completions.create = original
