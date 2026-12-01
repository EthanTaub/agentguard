"""Backward-compatible setup entrypoint.

Prefer ``pip install .`` / ``pip install -e .`` which read ``pyproject.toml``.
This file remains for older tooling that still invokes setup.py directly.
"""

from setuptools import setup

setup()
