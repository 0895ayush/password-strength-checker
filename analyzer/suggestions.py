from .password_checker import MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH


def generate_password_suggestions(
    *,
    password_length: int,
    character_classes: list[str],
    is_common: bool,
    patterns: list[str],
    personal_information_detected: bool = False,
    low_guessability_resistance: bool = False,
) -> list[str]:
    """Build practical suggestions from the checks used by the evaluator."""
    suggestions = []

    if is_common:
        suggestions.append("Avoid commonly used passwords; choose a unique alternative.")
    if password_length > MAX_PASSWORD_LENGTH:
        suggestions.append(
            f"Keep the password within the supported {MAX_PASSWORD_LENGTH}-character limit."
        )
    elif password_length < 15:
        if password_length < MIN_PASSWORD_LENGTH:
            suggestions.append(
                "Password is too short. Use a longer password or passphrase, "
                "at least 8 characters."
            )
        else:
            suggestions.append("Use a longer password or passphrase; aim for at least 15 characters.")
    if len(character_classes) < 2:
        suggestions.append(
            "Consider adding another character type or choosing a longer passphrase."
        )
    if any(pattern in patterns for pattern in (
        "Sequential numerical pattern",
        "Sequential alphabetical pattern",
        "Predictable combination",
    )):
        suggestions.append("Avoid sequential numbers or letters and predictable combinations.")
    if any(pattern in patterns for pattern in ("Repeated characters", "Repeated words")):
        suggestions.append("Avoid predictable repetitions.")
    if "Common keyboard sequence" in patterns:
        suggestions.append("Avoid common keyboard sequences.")
    if personal_information_detected:
        suggestions.append("Avoid names, birthdays, or other personal details.")
    if (
        low_guessability_resistance
        and not is_common
        and not patterns
        and not personal_information_detected
        and password_length >= MIN_PASSWORD_LENGTH
    ):
        suggestions.append("Choose a longer, less predictable password.")
    if not suggestions:
        suggestions.append("Keep this password unique to this account and do not reuse it.")

    return suggestions