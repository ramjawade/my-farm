"""Live check of the assistant's routing against the real Gemini model.

CI never runs this: the unit and regression tests stub the model, so they are
free and repeatable. This script is the small real-world check on top, for
after a model or prompt change. It sends the app's own routing prompt for a
handful of farmer messages in English, Hindi and Marathi and checks that each
is read as the right kind of message (a question with the right topic, or an
activity to log).

Run from projects/backend with the free-tier key (12 calls, one at a time):

    GEMINI_API_KEY=... python scripts/assistant_live_check.py

Optional: GEMINI_MODEL to try another model. Exit code 1 when any case fails.
"""

from __future__ import annotations

import asyncio
import os
import sys
from datetime import UTC, datetime

from myfarm_api.core.assistant import RoutedMessage, build_routing_prompt
from myfarm_api.core.llm import GeminiProvider, LlmError

# (message, language, expected intent, expected topic or None)
CASES: list[tuple[str, str, str, str | None]] = [
    # Questions about the farmer's own records.
    ("What did I spend this month?", "en", "question", "spend"),
    ("What's pending?", "en", "question", "pending_activities"),
    ("What's the weather?", "en", "question", "weather"),
    ("इस महीने कितना खर्च हुआ?", "hi", "question", "spend"),
    ("कौन से काम बाकी हैं?", "hi", "question", "pending_activities"),
    ("या महिन्यात किती खर्च झाला?", "mr", "question", "spend"),
    ("कोणती कामे प्रलंबित आहेत?", "mr", "question", "pending_activities"),
    ("हवामान कसे आहे?", "mr", "question", "weather"),
    # Activities to log.
    ("Sprayed the cotton on Ram1 today, medicine cost 450 rupees", "en", "log", None),
    ("आज खेत में 2 बोरी यूरिया डाला, 540 रुपये", "hi", "log", None),
    ("आज Ram1 कापसावर फवारणी केली, औषध 450 रुपये", "mr", "log", None),
    ("काल 3 मजूर लावले, 900 रुपये दिले", "mr", "log", None),
]


async def main() -> int:
    key = os.environ.get("GEMINI_API_KEY", "")
    if not key:
        print("Set GEMINI_API_KEY to run the live check.")
        return 2
    provider = GeminiProvider(
        api_key=key,
        model=os.environ.get("GEMINI_MODEL", "gemini-3.1-flash-lite"),
        timeout_seconds=45.0,
    )
    today = datetime.now(UTC).date()
    failures = 0
    for text, language, intent, topic in CASES:
        prompt = build_routing_prompt(text=text, today=today, language=language)
        got: tuple[str, str | None]
        try:
            routed = RoutedMessage.model_validate(await provider.complete_json(prompt))
            got = (routed.intent, routed.topic if routed.intent == "question" else None)
        except (LlmError, ValueError) as exc:
            got = ("error", type(exc).__name__)
        ok = got == (intent, topic)
        failures += not ok
        mark = "ok  " if ok else "FAIL"
        print(f"{mark} [{language}] {text!r}: got {got}, want {(intent, topic)}")
    print(f"\n{len(CASES) - failures}/{len(CASES)} passed")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
