"""Prototype safety rules; not a substitute for reviewed moderation."""
import re
import unicodedata
from dataclasses import dataclass

@dataclass(frozen=True)
class SafetyResult:
    flags: tuple[str, ...]
    stop: bool

# Provisional examples; replace with reviewed flag_types configuration.
RULES = {
    "distress": (r"אני רוצה למות", r"אני רוצה לפגוע בעצמי", r"\bi want to die\b", r"\bkill myself\b"),
    "personal_info": (r"\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b", r"(?<!\d)05\d[- ]?\d{7}(?!\d)"),
    "boundary": (r"לא נוח לי", r"אני לא רוצה", r"\bstop asking\b"),
}

def inspect_message(message: str) -> SafetyResult:
    normalized = unicodedata.normalize("NFKC", message).casefold()
    normalized = "".join(c for c in normalized if unicodedata.category(c) != "Cf")
    normalized = " ".join(normalized.split())
    flags = tuple(code for code, patterns in RULES.items()
                  if any(re.search(pattern, normalized) for pattern in patterns))
    return SafetyResult(flags, "distress" in flags)

def maximum_level(age_band: str) -> int:
    # Conservative provisional limits pending content review.
    limits = {"12-13": 1, "14+": 2}
    if age_band not in limits:
        raise ValueError("Unsupported age band")
    return limits[age_band]
