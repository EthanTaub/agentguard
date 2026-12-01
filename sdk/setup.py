from pathlib import Path

from setuptools import find_packages, setup

_here = Path(__file__).parent
_readme = _here / "README.md"
_long_description = _readme.read_text(encoding="utf-8") if _readme.is_file() else ""

setup(
    name="agentguard",
    version="0.1.0",
    description="Python SDK that guards OpenAI chat completions with AgentGuard",
    long_description=_long_description,
    long_description_content_type="text/markdown",
    author="AgentGuard Contributors",
    url="https://github.com/example/agentguard",
    packages=find_packages(),
    python_requires=">=3.9",
    install_requires=[
        "openai",
        "requests",
    ],
)
