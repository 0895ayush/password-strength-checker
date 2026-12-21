import re
from typing import TypedDict

from .password_checker import get_password_length


_KEYBOARD_ROWS = ("qwertyuiop", "asdfghjkl", "zxcvbnm")


class PatternAnalysis(TypedDict):
    detected: bool
    patterns: list[str]
    recommendation: str


def _longest_sequential_run(value: str) -> int:
    longest = 1
    current_length = 1
    direction = 0

    for previous, current in zip(value, value[1:]):
        difference = ord(current) - ord(previous)
        if difference in (-1, 1):
            if difference == direction:
                current_length += 1
            else:
                current_length = 2
            direction = difference
            longest = max(longest, current_length)
        else:
            current_length = 1
            direction = 0

    return longest


def _has_significant_keyboard_sequence(password: str) -> bool:
    minimum_length = max(5, (len(password) + 1) // 2)
    normalized = password.casefold()

    for row in _KEYBOARD_ROWS:
        for layout in (row, row[::-1]):
            for start in range(len(layout) - minimum_length + 1):
                sequence = layout[start : start + minimum_length]
                if sequence in normalized:
                    return True
    return False


def _has_repeated_words(password: str) -> bool:
    normalized = password.casefold()
    words = re.findall(r"\b[^\W\d_]{3,}\b", normalized)
    if len(words) != len(set(words)):
        return True

    repeated_word = re.fullmatch(r"([a-z]{3,})\1+", normalized)
    repeated_character = re.fullmatch(r"(.)\1+", password, flags=re.DOTALL)
    return repeated_word is not None and repeated_character is None


def _has_predictable_combination(password: str) -> bool:
    normalized = password.casefold()
    minimum_length = max(6, (len(password) + 1) // 2)

    for match in re.finditer(r"([a-z]+)(\d+)|(\d+)([a-z]+)", normalized):
        letters = match.group(1) or match.group(4)
        numbers = match.group(2) or match.group(3)
        if (
            len(match.group()) >= minimum_length
            and len(letters) >= 3
            and _longest_sequential_run(numbers) >= 4
        ):
            return True
    return False


def analyze_password_patterns(password: str) -> PatternAnalysis:
    """Identify prominent predictable patterns without penalizing short fragments."""
    get_password_length(password)
    minimum_sequence_length = max(4, (len(password) + 1) // 2)
    normalized = password.casefold()
    letter_runs = re.findall(r"[a-z]+", normalized)
    number_runs = re.findall(r"\d+", password)
    patterns = []

    if any(_longest_sequential_run(run) >= minimum_sequence_length for run in number_runs):
        patterns.append("Sequential numerical pattern")
    if any(_longest_sequential_run(run) >= minimum_sequence_length for run in letter_runs):
        patterns.append("Sequential alphabetical pattern")
    repeated_run = re.search(r"(.)\1{3,}", password, flags=re.DOTALL)
    if repeated_run is not None and len(repeated_run.group()) >= minimum_sequence_length:
        patterns.append("Repeated characters")
    if _has_significant_keyboard_sequence(password):
        patterns.append("Common keyboard sequence")
    if _has_repeated_words(password):
        patterns.append("Repeated words")
    if _has_predictable_combination(password):
        patterns.append("Predictable combination")

    detected = bool(patterns)
    return {
        "detected": detected,
        "patterns": patterns,
        "recommendation": (
            "Password requires improvement."
            if detected
            else "No obvious predictable patterns found; this is not a complete strength assessment."
        ),
    }