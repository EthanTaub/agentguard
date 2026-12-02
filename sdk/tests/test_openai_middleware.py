from types import SimpleNamespace
from unittest.mock import MagicMock, patch

import pytest
import requests

from agentguard import (
    AgentGuardAPIError,
    AgentGuardSecurityError,
    Client,
    __version__,
    create,
    evaluate,
    guard,
    last_user_message,
    patch_openai,
    ping,
    reset_default_client,
)


@pytest.fixture(autouse=True)
def _reset_client():
    reset_default_client()
    yield
    reset_default_client()


def _passed_response(extra=None):
    mock_response = MagicMock()
    data = {"status": "passed"}
    if extra:
        data.update(extra)
    mock_response.json.return_value = data
    mock_response.status_code = 200
    mock_response.raise_for_status = MagicMock()
    return mock_response


def _blocked_response(note="jailbreak detected", policies=None):
    mock_response = MagicMock()
    mock_response.json.return_value = {
        "status": "blocked",
        "note": note,
        "matched_policies": policies or ["pol_jailbreak"],
    }
    mock_response.status_code = 200
    mock_response.raise_for_status = MagicMock()
    return mock_response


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


class TestClientConfig:
    def test_explicit_constructor_fields(self):
        client = Client(
            api_url="https://example.test/",
            api_key="secret",
            agent_id="agt_test",
            timeout=12.5,
            fail_open=True,
        )
        assert client.api_url == "https://example.test"
        assert client.api_key == "secret"
        assert client.agent_id == "agt_test"
        assert client.timeout == 12.5
        assert client.fail_open is True
        assert client.evaluate_url == "https://example.test/v1/evaluate"

    def test_version_bumped(self):
        assert __version__ == "0.3.0"


class TestPing:
    @patch("agentguard.client.requests.get")
    def test_client_ping_ok(self, mock_get):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {"status": "ok"}
        mock_get.return_value = mock_response

        result = Client(api_url="https://example.test").ping()
        assert result == {"status": "ok"}
        mock_get.assert_called_once()
        args, kwargs = mock_get.call_args
        assert args[0] == "https://example.test/healthz"

    @patch("agentguard.client.requests.get")
    def test_module_ping_ok(self, mock_get):
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {"status": "ok"}
        mock_get.return_value = mock_response

        assert ping()["status"] == "ok"

    @patch("agentguard.client.requests.get")
    def test_ping_fail_closed_on_network_error(self, mock_get):
        mock_get.side_effect = requests.ConnectionError("down")
        with pytest.raises(AgentGuardAPIError):
            Client(api_url="https://example.test").ping()

    @patch("agentguard.client.requests.get")
    def test_ping_fail_open_on_network_error(self, mock_get):
        mock_get.side_effect = requests.ConnectionError("down")
        result = Client(api_url="https://example.test", fail_open=True).ping()
        assert result["status"] == "ok"
        assert "fail-open" in result.get("note", "")


class TestEvaluate:
    @patch("agentguard.client.requests.post")
    def test_blocked_raises_security_error_with_details(self, mock_post):
        mock_post.return_value = _blocked_response(
            note="matched jailbreak policy",
            policies=["pol_jailbreak"],
        )

        with pytest.raises(AgentGuardSecurityError) as exc_info:
            evaluate("malicious prompt")

        err = exc_info.value
        assert err.status == "blocked"
        assert err.matched_policies == ["pol_jailbreak"]
        assert err.note == "matched jailbreak policy"
        assert "matched jailbreak policy" in str(err)
        assert "status='blocked'" in str(err)

        mock_post.assert_called_once()
        _, kwargs = mock_post.call_args
        assert kwargs["json"]["message"] == "malicious prompt"
        assert "agent_id" in kwargs["json"]
        assert kwargs["json"]["tool_name"] == "chat.completions"

    @patch("agentguard.client.requests.post")
    def test_passed_returns_payload_on_client(self, mock_post):
        mock_post.return_value = _passed_response()
        client = Client(api_url="https://ag.test", agent_id="agt_x")
        data = client.evaluate("benign prompt")
        assert data["status"] == "passed"
        _, kwargs = mock_post.call_args
        assert kwargs["json"]["agent_id"] == "agt_x"
        assert kwargs["timeout"] == 30.0

    @patch("agentguard.client.requests.post")
    def test_module_evaluate_passed_does_not_raise(self, mock_post):
        mock_post.return_value = _passed_response()
        evaluate("benign prompt")  # should not raise

    @patch("agentguard.client.requests.post")
    def test_http_error_fail_closed(self, mock_post):
        mock_response = MagicMock()
        mock_response.status_code = 503
        mock_response.reason = "Service Unavailable"
        mock_response.json.return_value = {"error": "backend down"}
        mock_response.text = '{"error":"backend down"}'
        mock_post.return_value = mock_response

        client = Client(api_url="https://ag.test", fail_open=False)
        with pytest.raises(AgentGuardAPIError) as exc_info:
            client.evaluate("hi")
        assert exc_info.value.status_code == 503
        assert "backend down" in str(exc_info.value)

    @patch("agentguard.client.requests.post")
    def test_http_error_fail_open(self, mock_post):
        mock_response = MagicMock()
        mock_response.status_code = 503
        mock_response.reason = "Service Unavailable"
        mock_response.json.return_value = {"error": "backend down"}
        mock_post.return_value = mock_response

        client = Client(api_url="https://ag.test", fail_open=True)
        data = client.evaluate("hi")
        assert data["status"] == "passed"
        assert "fail-open" in data["note"]

    @patch("agentguard.client.requests.post")
    def test_network_error_fail_closed(self, mock_post):
        mock_post.side_effect = requests.ConnectionError("dns failed")
        client = Client(fail_open=False)
        with pytest.raises(AgentGuardAPIError, match="unreachable"):
            client.evaluate("hi")

    @patch("agentguard.client.requests.post")
    def test_network_error_fail_open(self, mock_post):
        mock_post.side_effect = requests.Timeout("slow")
        client = Client(fail_open=True)
        data = client.evaluate("hi")
        assert data["status"] == "passed"

    @patch("agentguard.client.requests.post")
    def test_sends_api_key_headers(self, mock_post):
        mock_post.return_value = _passed_response()
        client = Client(api_key="k_test")
        client.evaluate("hi")
        headers = mock_post.call_args.kwargs["headers"]
        assert headers["X-API-Key"] == "k_test"
        assert headers["Authorization"] == "Bearer k_test"


class TestCreate:
    @patch("agentguard.client._original_create")
    @patch("agentguard.client.openai.OpenAI")
    @patch("agentguard.client.requests.post")
    def test_passed_calls_openai(self, mock_post, mock_openai_cls, mock_original):
        mock_post.return_value = _passed_response()
        client = MagicMock()
        mock_openai_cls.return_value = client
        expected = MagicMock(name="completion")
        mock_original.return_value = expected

        messages = [{"role": "user", "content": "hi"}]
        result = create(model="gpt-4o-mini", messages=messages)

        assert result is expected
        mock_original.assert_called_once()
        mock_post.assert_called_once()

    @patch("agentguard.client._original_create")
    @patch("agentguard.client.openai.OpenAI")
    @patch("agentguard.client.requests.post")
    def test_blocked_does_not_call_openai(
        self, mock_post, mock_openai_cls, mock_original
    ):
        mock_post.return_value = _blocked_response()

        with pytest.raises(AgentGuardSecurityError):
            create(model="gpt-4o-mini", messages=[{"role": "user", "content": "bad"}])

        mock_original.assert_not_called()
        mock_openai_cls.assert_not_called()

    @patch("agentguard.client._original_create")
    @patch("agentguard.client.openai.OpenAI")
    @patch("agentguard.client.requests.post")
    def test_stream_true_evaluates_then_forwards(
        self, mock_post, mock_openai_cls, mock_original
    ):
        mock_post.return_value = _passed_response()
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

    @patch("agentguard.client._original_create")
    @patch("agentguard.client.openai.OpenAI")
    @patch("agentguard.client.requests.post")
    def test_client_create_uses_instance_config(
        self, mock_post, mock_openai_cls, mock_original
    ):
        mock_post.return_value = _passed_response()
        mock_openai_cls.return_value = MagicMock()
        mock_original.return_value = MagicMock()

        ag = Client(api_url="https://custom.test", agent_id="agt_custom", timeout=5)
        ag.create(model="gpt-4o-mini", messages=[{"role": "user", "content": "hi"}])

        kwargs = mock_post.call_args.kwargs
        assert kwargs["json"]["agent_id"] == "agt_custom"
        assert kwargs["timeout"] == 5
        assert str(mock_post.call_args.args[0]).startswith("https://custom.test/")


class TestPatchOpenAI:
    @patch("agentguard.client._original_create")
    @patch("agentguard.client.requests.post")
    def test_patch_blocked_raises(self, mock_post, mock_original):
        from openai.resources.chat.completions import Completions

        mock_post.return_value = _blocked_response()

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

    @patch("agentguard.client._original_create")
    @patch("agentguard.client.requests.post")
    def test_client_patch_uses_instance(self, mock_post, mock_original):
        from openai.resources.chat.completions import Completions

        mock_post.return_value = _passed_response()
        mock_original.return_value = MagicMock()

        original = Completions.create
        try:
            ag = Client(agent_id="agt_patched")
            ag.patch_openai()
            Completions.create(
                MagicMock(),
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": "ok"}],
            )
            assert mock_post.call_args.kwargs["json"]["agent_id"] == "agt_patched"
        finally:
            Completions.create = original


class TestGuardContextAndDecorator:
    @patch("agentguard.client.requests.post")
    def test_context_manager_evaluates(self, mock_post):
        mock_post.return_value = _passed_response()
        client = Client()
        ran = False
        with client.guard("block me not"):
            ran = True
        assert ran is True
        assert mock_post.call_args.kwargs["json"]["message"] == "block me not"

    @patch("agentguard.client.requests.post")
    def test_context_manager_blocked(self, mock_post):
        mock_post.return_value = _blocked_response()
        client = Client()
        with pytest.raises(AgentGuardSecurityError):
            with client.guard("bad"):
                raise AssertionError("should not enter block")

    @patch("agentguard.client.requests.post")
    def test_decorator_with_fixed_message(self, mock_post):
        mock_post.return_value = _passed_response()
        client = Client()

        @client.guard("fixed prompt")
        def run():
            return 42

        assert run() == 42
        assert mock_post.call_args.kwargs["json"]["message"] == "fixed prompt"

    @patch("agentguard.client.requests.post")
    def test_bare_decorator_uses_prompt_arg(self, mock_post):
        mock_post.return_value = _passed_response()
        client = Client()

        @client.guard
        def run(prompt: str):
            return prompt.upper()

        assert run("hello there") == "HELLO THERE"
        assert mock_post.call_args.kwargs["json"]["message"] == "hello there"

    @patch("agentguard.client.requests.post")
    def test_module_level_guard(self, mock_post):
        mock_post.return_value = _passed_response()
        with guard("module prompt"):
            pass
        assert mock_post.call_args.kwargs["json"]["message"] == "module prompt"
