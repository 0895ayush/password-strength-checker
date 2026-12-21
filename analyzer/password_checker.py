from collections.abc import Collection
from pathlib import Path


MIN_PASSWORD_LENGTH = 8
MAX_PASSWORD_LENGTH = 128
COMMON_PASSWORDS_FILE = Path(__file__).resolve().parent.parent / "data" / "common_passwords.txt"


def get_password_length(password: str) -> int:
    """Return the number of characters in a password string."""
    if not isinstance(password, str):
        raise TypeError("password must be a string")
    return len(password)


def analyze_password_characters(password: str) -> dict[str, int | bool]:
    """Report character classes present; whitespace is not treated as a symbol."""
    length = get_password_length(password)
    return {
        "length": length,
        "uppercase": any(character.isupper() for character in password),
        "lowercase": any(character.islower() for character in password),
        "numbers": any(character.isdigit() for character in password),
        "special_characters": any(
            not character.isalnum() and not character.isspace()
            for character in password
        ),
    }


def load_common_passwords(path: str | Path = COMMON_PASSWORDS_FILE) -> set[str]:
    """Load and normalize one common-password entry per line."""
    entries = set()
    for line in Path(path).read_text(encoding="utf-8").splitlines():
        normalized_entry = line.strip().casefold()
        if normalized_entry:
            entries.add(normalized_entry)
    return entries


def check_common_password(
    password: str,
    common_passwords: Collection[str] | None = None,
) -> dict[str, bool | str]:
    """Check for a full, case-insensitive match in the local blocklist."""
    get_password_length(password)
    entries = (
        load_common_passwords()
        if common_passwords is None
        else {entry.strip().casefold() for entry in common_passwords if entry.strip()}
    )
    is_common = password.casefold() in entries

    return {
        "is_common": is_common,
        "recommendation": (
            "Use a password manager to create a unique password for this account."
            if is_common
            else "No match in the local list; this does not guarantee the password is strong."
        ),
    }


def check_password_length(password: str) -> dict[str, int | bool | str]:
    """Return a length-only assessment and input-boundary flags."""
    length = get_password_length(password)

    if length == 0:
        assessment = "No password entered"
    elif length > MAX_PASSWORD_LENGTH:
        assessment = "Too long"
    elif length <= 7:
        assessment = "Weak"
    elif length <= 11:
        assessment = "Needs improvement"
    else:
        assessment = "Evaluate further"

    return {
        "length": length,
        "minimum_met": length >= MIN_PASSWORD_LENGTH,
        "excessively_long": length > MAX_PASSWORD_LENGTH,
        "assessment": assessment,
    }