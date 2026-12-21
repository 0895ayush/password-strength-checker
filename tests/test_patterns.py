import unittest

from analyzer.pattern_detector import analyze_password_patterns


class PasswordPatternTests(unittest.TestCase):
    def test_detects_sequential_number_pattern_and_combination(self) -> None:
        result = analyze_password_patterns("abc12345")

        self.assertIn("Sequential numerical pattern", result["patterns"])
        self.assertIn("Predictable combination", result["patterns"])
        self.assertEqual(result["recommendation"], "Password requires improvement.")

    def test_detects_alphabetical_sequence(self) -> None:
        result = analyze_password_patterns("abcdef")

        self.assertIn("Sequential alphabetical pattern", result["patterns"])

    def test_detects_repeated_characters(self) -> None:
        for password in ("aaaaaa", "111111"):
            with self.subTest(password=password):
                result = analyze_password_patterns(password)
                self.assertIn("Repeated characters", result["patterns"])

    def test_detects_keyboard_sequence(self) -> None:
        result = analyze_password_patterns("qwerty")

        self.assertIn("Common keyboard sequence", result["patterns"])

    def test_detects_repeated_words(self) -> None:
        result = analyze_password_patterns("hello-hello")

        self.assertIn("Repeated words", result["patterns"])

    def test_short_fragments_in_long_passphrase_are_not_flagged(self) -> None:
        result = analyze_password_patterns("violet-orbit-lantern-abc-123-x7k9m2")

        self.assertFalse(result["detected"])
        self.assertEqual(result["patterns"], [])

    def test_empty_password_has_no_patterns(self) -> None:
        result = analyze_password_patterns("")

        self.assertFalse(result["detected"])
        self.assertEqual(result["patterns"], [])


if __name__ == "__main__":
    unittest.main()