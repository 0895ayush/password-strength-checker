from collections.abc import Collection
from typing import Literal, TypedDict

from .password_checker import (
    MAX_PASSWORD_LENGTH,
    analyze_password_characters,
    check_common_password,
    get_password_length,
)
from .pattern_detector import analyze_password_patterns
from .suggestions import generate_password_suggestions


class StrengthEvaluation(TypedDict):
    score: int
    strength: Literal["Weak", "Medium", "Strong"]
    guessability: Literal["High", "Moderate", "Lower"]
    length: int
    excessively_long: bool
    character_classes: list[str]
    diversity_count: int
    common_password: bool
    personal_information_detected: bool
    patterns: list[str]
    suggestions: list[str]
    disclaimer: str


_CHARACTER_CLASSES = (
    ("uppercase", "uppercase letters"),
    ("lowercase", "lowercase letters"),
    ("numbers", "numbers"),
    ("special_characters", "special characters"),
)


def _contains_personal_information(
    password: str,
    personal_information: Collection[str] | None,
) -> bool:
    if personal_information is None:
        return False

    normalized_password = password.casefold()
    return any(
        len(term.strip()) >= 3 and term.strip().casefold() in normalized_password
        for term in personal_information
    )


def evaluate_password_strength(
    password: str,
    personal_information: Collection[str] | None = None,
) -> StrengthEvaluation:
    """Return a local, educational strength estimate from existing checks."""
    length = get_password_length(password)
    character_analysis = analyze_password_characters(password)
    character_classes = [
        label
        for key, label in _CHARACTER_CLASSES
        if character_analysis[key] is True
    ]
    common_password = check_common_password(password)["is_common"] is True
    personal_information_detected = _contains_personal_information(
        password,
        personal_information,
    )
    pattern_analysis = analyze_password_patterns(password)
    patterns = pattern_analysis["patterns"]
    excessively_long = length > MAX_PASSWORD_LENGTH

    length_points = min(length, 20) * 2
    diversity_points = len(character_classes) * 7.5
    pattern_points = max(0, 30 - 10 * len(patterns))
    common_password_penalty = 60 if common_password else 0
    personal_information_penalty = 60 if personal_information_detected else 0
    score = round(
        max(
            0,
            min(
                100,
                length_points
                + diversity_points
                + pattern_points
                - common_password_penalty
                - personal_information_penalty,
            ),
        )
    )

    if common_password or personal_information_detected or length < 8 or patterns:
        strength: Literal["Weak", "Medium", "Strong"] = "Weak"
    elif (
        length >= 15
        and len(character_classes) >= 2
        and not excessively_long
        and score >= 75
    ):
        strength = "Strong"
    else:
        strength = "Medium"

    if strength == "Weak":
        score = min(score, 39)
        guessability: Literal["High", "Moderate", "Lower"] = "High"
    elif strength == "Medium":
        score = min(score, 74)
        guessability = "Moderate"
    else:
        guessability = "Lower"

    suggestions = generate_password_suggestions(
        password_length=length,
        character_classes=character_classes,
        is_common=common_password,
        patterns=patterns,
        personal_information_detected=personal_information_detected,
        low_guessability_resistance=guessability != "Lower",
    )

    return {
        "score": score,
        "strength": strength,
        "guessability": guessability,
        "length": length,
        "excessively_long": excessively_long,
        "character_classes": character_classes,
        "diversity_count": len(character_classes),
        "common_password": common_password,
        "personal_information_detected": personal_information_detected,
        "patterns": patterns,
        "suggestions": suggestions,
        "disclaimer": (
            "This score is an educational indicator, not a probability or guarantee "
            "of resisting an attack."
        ),
    }
