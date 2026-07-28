"""
Google Gemini API client wrapper.

Keeps the same interface as the previous Claude client so the rest
of the application does not need to change.
"""

import os
import logging
from pathlib import Path

from dotenv import load_dotenv
from google import genai

# Load .env
load_dotenv(dotenv_path=Path(__file__).parent / ".env")

logger = logging.getLogger("f1-analyst.gemini")

GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.6-flash")
_api_key = os.getenv("GEMINI_API_KEY")


class GeminiAPIError(Exception):
    """Raised when the Gemini API cannot fulfil a request."""


if not _api_key:
    _client = None
else:
    _client = genai.Client(api_key=_api_key)


def get_claude_response(system_prompt: str, user_message: str) -> str:
    """
    Generates a response using Google Gemini.
    """

    if _client is None:
        raise GeminiAPIError(
            "GEMINI_API_KEY is not configured on the server."
        )

    prompt = f"""
SYSTEM:
{system_prompt}

USER:
{user_message}
"""

    try:
        response = _client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
        )

        if response.text:
            return response.text.strip()

        raise GeminiAPIError("Gemini returned an empty response.")

    except Exception as exc:
        logger.error("Gemini API error: %s", exc)
        raise GeminiAPIError(str(exc)) from exc
