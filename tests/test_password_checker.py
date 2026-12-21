import unittest
import tempfile
from pathlib import Path

from analyzer.password_checker import (
    MAX_PASSWORD_LENGTH,
    MIN_PASSWORD_LENGTH,
    analyze_password_characters,
    check_common_password,
    check_password_length,
    get_password_length,
    load_common_passwords,
)


class CommonPasswordTests(unittest.TestCase):
    def test_loads_and_normalizes_blocklist_entries(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            blocklist_path = Path(directory) / "common_passwords.txt"
            blocklist_path.write_text("  Password  \n\nWELCOME\n", encoding="utf-8")

            self.assertEqual(load_common_passwords(blocklist_path), {"password", "welcome"})

    def test_case_insensitive_full_password_match_recommends_unique_password(self) -> None:
        result = check_common_password("PASSWORD")

        self.assertTrue(result["is_common"])
        self.assertIn("unique", result["recommendation"])

    def test_partial_match_is_not_flagged(self) -> None:
        self.assertFalse(check_common_password("password1234")["is_common"])

    def test_entered_password_whitespace_is_not_trimmed(self) -> None:
        self.assertFalse(check_common_password(" password")["is_common"])

    def test_custom_blocklist_entries_are_normalized(self) -> None:
        result = check_common_password("welcome", common_passwords=[" Welcome "])

        self.assertTrue(result["is_common"])


class PasswordCharacterAnalysisTests(unittest.TestCase):
    def test_reports_character_classes_and_length(self) -> None:
        result = analyze_password_characters("Hel1o0123")

        self.assertEqual(result["length"], 9)
        self.assertTrue(result["uppercase"])
        self.assertTrue(result["lowercase"])
        self.assertTrue(result["numbers"])
        self.assertFalse(result["special_characters"])

    def test_symbol_counts_but_whitespace_does_not(self) -> None:
        result = analyze_password_characters("Aa 1!")

        self.assertTrue(result["special_characters"])
        self.assertEqual(result["length"], 5)

    def test_empty_password_has_no_character_classes(self) -> None:
        result = analyze_password_characters("")

        self.assertEqual(result["length"], 0)
        self.assertFalse(result["uppercase"])
        self.assertFalse(result["lowercase"])
        self.assertFalse(result["numbers"])
        self.assertFalse(result["special_characters"])


class PasswordLengthTests(unittest.TestCase):
    def test_get_password_length_counts_characters(self) -> None:
        self.assertEqual(get_password_length("p@ss word"), 9)
        self.assertEqual(get_password_length(""), 0)

    def test_length_assessment_categories(self) -> None:
        cases = (
            ("a" * 7, "Weak"),
            ("a" * MIN_PASSWORD_LENGTH, "Needs improvement"),
            ("a" * 11, "Needs improvement"),
            ("a" * 12, "Evaluate further"),
            ("a" * 15, "Evaluate further"),
        )

        for password, expected in cases:
            with self.subTest(length=len(password)):
                self.assertEqual(check_password_length(password)["assessment"], expected)

    def test_minimum_length_flag_at_boundary(self) -> None:
        self.assertFalse(check_password_length("a" * (MIN_PASSWORD_LENGTH - 1))["minimum_met"])
        self.assertTrue(check_password_length("a" * MIN_PASSWORD_LENGTH)["minimum_met"])

    def test_excessive_length_boundary(self) -> None:
        within_limit = check_password_length("a" * MAX_PASSWORD_LENGTH)
        over_limit = check_password_length("a" * (MAX_PASSWORD_LENGTH + 1))

        self.assertFalse(within_limit["excessively_long"])
        self.assertTrue(over_limit["excessively_long"])
        self.assertEqual(over_limit["assessment"], "Too long")

    def test_empty_password_has_no_assessment(self) -> None:
        result = check_password_length("")

        self.assertEqual(result["assessment"], "No password entered")
        self.assertFalse(result["minimum_met"])

    def test_non_string_input_is_rejected(self) -> None:
        with self.assertRaises(TypeError):
            get_password_length(None)  # type: ignore[arg-type]


if __name__ == "__main__":
    unittest.main()