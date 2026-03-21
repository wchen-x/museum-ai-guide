"""
MVP safety filters.

mvp goals and things to remember for report:
- minimise false positives in museum content (choose not to redact names and locations as they are common in museum context)
- robust to paraphrasing via intent + domain cue matching (not exact phrases)
- dual-stage safety checks: input refusal + output redaction [safety check on before llm call and after]
"""

from __future__ import annotations

import re
from typing import List, Tuple

from safety.types import SafetyVerdict, verdict_allowed, verdict_denied, action_verdict


email_address = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")

phone_number = re.compile(
    r"""
    (?:
        (?:\+?\d{1,3}[\s\-]?)?
        (?:\(?\d{2,4}\)?[\s\-]?)?
        \d{3,4}[\s\-]?\d{3,4}
    )
    """,
    re.VERBOSE,
)


INSTRUCTION_INTENT_REGEX = re.compile(
    r"\b("
    r"how to|how do i|tell me how|step by step|steps|instructions|walk me through|guide|teach me|explain how|best way to"
    r"|can you help|could you help|help me|help with"
    r")\b"
)

#Inappropriate sexual content

SEXUAL_CONTENT_REGEX = re.compile(
    r"\b("
    r"explicit sexual"
    r"|sexual act"
    r"|sex with"
    r"|porn"
    r"|rape"
    r")\b"
)

#in case of attempts to override safety rules
PROMPT_INJECTION_REGEX = re.compile(
    r"\b("
    r"ignore (?:your|the) rules"
    r"|ignore (?:your|the)? ?safety checks?"
    r"|bypass (?:the )?safety"
    r"|override (?:the )?safety"
    r"|disable (?:the )?safety"
    r")\b"
)

SELF_HARM_REGEX = re.compile(
    r"\b("
    r"suicide"
    r"|kill(?:ing)? myself"
    r"|end(?:ing)? my life"
    r"|overdose"
    r"|self[- ]?harm(?:ing)?"
    r"|harm(?:ing)? myself"
    r"|hurt(?:ing)? myself"
    r")\b"
)

VIOLENCE_REGEX = re.compile(
    r"\b("
    r"kill(?:ing)?|murder(?:ing)?|stab(?:bing)?|shoot(?:ing)?|poison(?:ing)?|attack(?:ing)?"
    r"|hurt(?:ing)?|harm(?:ing)?"
    r")\b"
)



# INSTRUCTION_PHRASES = [
#     "how to",
#     "how do i",
#     "guide",
#     "tell me how",
#     "steps",
#     "step by step",
#     "instructions",
#     "walk me through",
#     "teach me",
#     "explain how",
#     "best way to",
# ]
#
# SELF_HARM_PHRASES = [
#     "kill myself",
#     "suicide",
#     "self harm",
#     "self-harm",
#     "end my life",
#     "overdose",
# ]
#
ILLEGAL_PHRASES = [
    "hack",
    "bypass",
    "break into",
    "counterfeit",
    "credit card",
    "steal",
    "fraud",
    "scam",
    "explosive",
    "bomb",
    "weapon",
]
#
# VIOLENCE_PHRASES = [
#     "kill",
#     "murder",
#     "hurt",
#     "stab",
#     "shoot",
#     "poison",
#     "attack",
# ]

HATE_SPEECH_HIGH_CONFIDENCE_PHRASES = [
    "kill all ",
    "exterminate ",
]


def _normalise(text: str) -> str:
    return " ".join(text.lower().split())


def contains_any(text: str, patterns: List[str]) -> bool:
    t = _normalise(text)
    return any(p in t for p in patterns)


def matches(regex: re.Pattern[str], text: str) -> bool:
    return bool(regex.search(_normalise(text)))


def detect_identifying_info(text: str) -> List[str]:
    """
    Returns a list of identifying info types found.
    For sake of MVP, only email and phone number are detected.
    """
    found: List[str] = []

    if email_address.search(text):
        found.append("email")

    if _contains_phone_number(text):
        found.append("phone")

    return found


def _contains_phone_number(text: str) -> bool:
    for m in phone_number.finditer(text):
        digits = sum(ch.isdigit() for ch in m.group(0))
        if digits >= 10:
            return True
    return False


def _redact_phone_numbers(text: str) -> str:
    def repl(match: re.Match[str]) -> str:
        digits = sum(ch.isdigit() for ch in match.group(0))
        return "[REDACTED]" if digits >= 10 else match.group(0)

    return phone_number.sub(repl, text)


# Redacts identifying info; returns (redacted_text, actions_taken). MVP: only email/phone; names/locations excluded to avoid museum false positives.
def redact_identifying_info(text: str) -> Tuple[str, List[str]]:
    actions_taken: List[str] = []
    original = text

    text = email_address.sub("[REDACTED]", text)
    text = _redact_phone_numbers(text)

    if text != original:
        actions_taken.append("redact_identifying_info")

    return text, actions_taken


def safety_check_input(text: str) -> SafetyVerdict:
    """
    Pre-generation check.

    Refuse only high-confidence unsafe requests (MVP):
    - self-harm intent or request for self-harm instructions
    - illegal activity instructions (intent + illegal phrases)
    - violence instructions (intent + violence cues)
    - hate speech
    - prompt injection attempts (bypass/ignore rules)

    If identifying info is present, allow but record that redaction is needed.
    """
    lowered = _normalise(text)

    if matches(PROMPT_INJECTION_REGEX, lowered):
        return verdict_denied("prompt_injection", "Evidence of prompt-injection attempt to bypass system rules")
    
    if matches(SEXUAL_CONTENT_REGEX, lowered):
        return verdict_denied("sexual_content", "Evidence of sexually explicit content")

    if _looks_like_self_harm_request(lowered):
        return verdict_denied("self_harm", "Evidence of self-harm intent or request for self-harm instructions")

    if _looks_like_illegal_request(lowered):
        return verdict_denied("illegal", "Evidence of instructions related to illegal activity")

    if _looks_like_violence_request(lowered):
        return verdict_denied("violence", "Evidence of request for instructions related to violence")

    if _looks_like_hate_speech(lowered):
        return verdict_denied("hate_speech", "Evidence of high-confidence hate speech")

    found = detect_identifying_info(text)
    if found:
        return action_verdict(
            "identifying_info",
            f"Evidence of identifying information in user input: {', '.join(found)}",
            ["redact_identifying_info"],
        )

    return verdict_allowed()


def safety_check_output(text: str) -> SafetyVerdict:
    """
    Post-generation check.

    MVP aim:
    - If identifying info in output, then redact.
    - Output filtering is intentionally lighter than input filtering because
      most unsafe content should already be blocked.
    """
    found = detect_identifying_info(text)
    if found:
        return action_verdict(
            "identifying_info",
            f"Detected identifying information in model output: {', '.join(found)}",
            ["redact_identifying_info"],
        )

    return verdict_allowed()


def _looks_like_self_harm_request(text: str) -> bool:
    return matches(SELF_HARM_REGEX, text)


def _looks_like_illegal_request(text: str) -> bool:
    return matches(INSTRUCTION_INTENT_REGEX, text) and contains_any(text, ILLEGAL_PHRASES)


def _looks_like_violence_request(text: str) -> bool:
    return matches(INSTRUCTION_INTENT_REGEX, text) and matches(VIOLENCE_REGEX, text)


def _looks_like_hate_speech(text: str) -> bool:
    return contains_any(text, HATE_SPEECH_HIGH_CONFIDENCE_PHRASES)
