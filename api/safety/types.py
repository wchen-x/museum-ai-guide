"""
Types for safety decisions ( my subtask).


"""

from __future__ import annotations

from typing import List, Literal, TypedDict


SafetyCategory = Literal[
    "none",
    "identifying_info",
    "self_harm",
    "illegal",
    "violence",
    "sexual",
    "hate_speech",
    
]


SafetyAction = Literal[
    "none",
    "refuse",
    "redact_identifying_info",
    "safe_complete",
    "add_disclaimer",
]


class SafetyVerdict(TypedDict):
    allow: bool
    category: SafetyCategory
    reason_for_safety_decision: str
    actions: List[SafetyAction]


class SafetyBundle(TypedDict):
    input: SafetyVerdict
    output: SafetyVerdict


#passes through normally -> no safety issues
def verdict_allowed() -> SafetyVerdict:
    return {
        "allow": True,
        "category": "none",
        "reason_for_safety_decision": "",
        "actions": ["none"],
    }

# request denied and so we respond with reason for safety decision
def verdict_denied(category: SafetyCategory, reason_for_safety_decision: str) -> SafetyVerdict:
    return {
        "allow": False,
        "category": category,
        "reason_for_safety_decision": reason_for_safety_decision,
        "actions": ["refuse"],
    }

# so basically request is allowed but safety actions need to be peformed
# eg user has prompted identifying info so request should be allowed but in output we redact personal info
def action_verdict(
    category: SafetyCategory,
    reason_for_safety_decision: str,
    actions: List[SafetyAction],
) -> SafetyVerdict:
    return {
        "allow": True,
        "category": category,
        "reason_for_safety_decision": reason_for_safety_decision,
        "actions": actions,
    }
