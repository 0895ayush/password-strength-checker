import unittest

from analyzer.strength_evaluator import evaluate_password_strength


class PasswordStrengthEvaluationTests(unittest.TestCase):
    def test_common_password_is_weak_and_recommends_a_change(self) -> None:
        result = evaluate_password_strength("password")

        self.assertTrue(result["common_password"])
        self.assertEqual(result["strength"], "Weak")
        self.assertIn("unique", " ".join(result["suggestions"]))

    def test_admin123_is_detected_as_a_common_password(self) -> None:
        result = evaluate_password_strength("admin123")

        self.assertTrue(result["common_password"])
        self.assertEqual(result["strength"], "Weak")

    def test_predictable_combination_is_weak(self) -> None:
        result = evaluate_password_strength("abc12345")

        self.assertEqual(result["strength"], "Weak")
        self.assertIn("Predictable combination", result["patterns"])

    def test_long_password_with_few_character_classes_is_medium(self) -> None:
        result = evaluate_password_strength("brightriverlantern")

        self.assertEqual(result["strength"], "Medium")
        self.assertEqual(result["guessability"], "Moderate")
        self.assertLessEqual(result["score"], 74)

    def test_long_diverse_unpredictable_password_is_strong(self) -> None:
        result = evaluate_password_strength("Cedar!Orbit7Harbor")

        self.assertEqual(result["strength"], "Strong")
        self.assertEqual(result["guessability"], "Lower")
        self.assertGreaterEqual(result["score"], 75)
        self.assertEqual(result["diversity_count"], 4)

    def test_long_passphrase_is_evaluated_as_a_whole(self) -> None:
        result = evaluate_password_strength("violet-orbit-lantern-abc-123-x7k9m2")

        self.assertEqual(result["patterns"], [])
        self.assertEqual(result["strength"], "Strong")

    def test_unicode_and_spaces_are_accepted(self) -> None:
        unicode_result = evaluate_password_strength("密码🔒")
        spaces_result = evaluate_password_strength("   ")

        self.assertEqual(unicode_result["length"], 3)
        self.assertEqual(spaces_result["length"], 3)
        self.assertEqual(unicode_result["strength"], "Weak")
        self.assertEqual(spaces_result["strength"], "Weak")

    def test_score_is_bounded_and_explained(self) -> None:
        for password in ("", "password", "bright-river-lantern", "Cedar!Orbit7Harbor"):
            with self.subTest(password_length=len(password)):
                result = evaluate_password_strength(password)
                self.assertGreaterEqual(result["score"], 0)
                self.assertLessEqual(result["score"], 100)
                self.assertIn("not a probability", result["disclaimer"])

    def test_overlong_password_is_not_classified_as_strong(self) -> None:
        result = evaluate_password_strength("Aa1!" * 33)

        self.assertTrue(result["excessively_long"])
        self.assertNotEqual(result["strength"], "Strong")

    def test_suggestions_target_short_common_sequential_and_repeated_passwords(self) -> None:
        short = evaluate_password_strength("abc")
        common = evaluate_password_strength("password")
        sequential = evaluate_password_strength("abc12345")
        repeated = evaluate_password_strength("aaaaaa")

        self.assertIn("too short", " ".join(short["suggestions"]).lower())
        self.assertIn("commonly used", " ".join(common["suggestions"]).lower())
        self.assertIn("sequential numbers", " ".join(sequential["suggestions"]).lower())
        self.assertIn("predictable repetitions", " ".join(repeated["suggestions"]).lower())

    def test_personal_information_is_checked_only_when_caller_provides_it(self) -> None:
        without_context = evaluate_password_strength("Alice1990!")
        with_context = evaluate_password_strength(
            "Alice1990!",
            personal_information=["Alice", "1990"],
        )

        self.assertFalse(without_context["personal_information_detected"])
        self.assertTrue(with_context["personal_information_detected"])
        self.assertEqual(with_context["strength"], "Weak")
        self.assertIn("personal details", " ".join(with_context["suggestions"]).lower())

    def test_medium_result_suggests_improving_guessability(self) -> None:
        result = evaluate_password_strength("brightriverlantern")

        self.assertIn("less predictable", " ".join(result["suggestions"]).lower())


if __name__ == "__main__":
    unittest.main()
