import unittest

from app import create_app
from database.models import AnalysisHistory, ApplicationSetting, CommonPassword, db


class FlaskIntegrationTests(unittest.TestCase):
    def setUp(self) -> None:
        self.app = create_app(
            {
                "TESTING": True,
                "SQLALCHEMY_DATABASE_URI": "sqlite://",
                "HISTORY_LIMIT": 2,
            }
        )
        self.client = self.app.test_client()

    def tearDown(self) -> None:
        with self.app.app_context():
            db.session.remove()
            db.engine.dispose()

    def test_pages_render_and_frontend_has_analysis_endpoint(self) -> None:
        response = self.client.get("/")

        self.assertEqual(response.status_code, 200)
        self.assertIn(b'data-analysis-endpoint="/analyze"', response.data)
        self.assertEqual(self.client.get("/about").status_code, 200)
        self.assertEqual(self.client.get("/history").status_code, 200)
        self.assertEqual(self.client.get("/settings").status_code, 200)
        self.assertEqual(self.client.get("/dashboard").status_code, 200)

    def test_database_seeds_blocklist_digests_and_non_sensitive_setting(self) -> None:
        with self.app.app_context():
            self.assertEqual(db.session.query(CommonPassword).count(), 8)
            self.assertEqual(
                set(CommonPassword.__table__.columns.keys()),
                {"sha256_digest"},
            )
            self.assertEqual(
                set(ApplicationSetting.__table__.columns.keys()),
                {"key", "value"},
            )
            self.assertIsNotNone(db.session.get(ApplicationSetting, "history_enabled"))

    def test_history_accepts_only_score_and_strength_metadata(self) -> None:
        response = self.client.post(
            "/analyze",
            json={"score": 88, "strength": "Strong"},
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json, {"saved": True})
        with self.app.app_context():
            entry = db.session.query(AnalysisHistory).one()
            self.assertEqual((entry.score, entry.strength), (88, "Strong"))
            self.assertEqual(
                set(AnalysisHistory.__table__.columns.keys()),
                {"id", "created_at", "score", "strength"},
            )
        history_page = self.client.get("/history")
        self.assertIn(b"88/100", history_page.data)

    def test_history_rejects_payloads_containing_a_password(self) -> None:
        response = self.client.post(
            "/analyze",
            json={
                "score": 20,
                "strength": "Weak",
                "password": "must-not-be-stored",
            },
        )

        self.assertEqual(response.status_code, 400)
        with self.app.app_context():
            self.assertEqual(db.session.query(AnalysisHistory).count(), 0)

    def test_history_rejects_invalid_or_inconsistent_scores(self) -> None:
        invalid_score = self.client.post(
            "/analyze",
            json={"score": True, "strength": "Strong"},
        )
        inconsistent = self.client.post(
            "/analyze",
            json={"score": 90, "strength": "Weak"},
        )

        self.assertEqual(invalid_score.status_code, 400)
        self.assertEqual(inconsistent.status_code, 400)
        with self.app.app_context():
            self.assertEqual(db.session.query(AnalysisHistory).count(), 0)

    def test_history_is_limited_to_configured_recent_entries(self) -> None:
        entries = (
            {"score": 20, "strength": "Weak"},
            {"score": 55, "strength": "Medium"},
            {"score": 85, "strength": "Strong"},
        )
        for entry in entries:
            response = self.client.post("/analyze", json=entry)
            self.assertEqual(response.status_code, 201)

        with self.app.app_context():
            self.assertEqual(db.session.query(AnalysisHistory).count(), 2)

    def test_dashboard_aggregates_only_anonymous_history_metadata(self) -> None:
        self.client.post("/analyze", json={"score": 20, "strength": "Weak"})
        self.client.post("/analyze", json={"score": 80, "strength": "Strong"})

        response = self.client.get("/dashboard")

        self.assertEqual(response.status_code, 200)
        self.assertIn(b"Total saved analyses", response.data)
        self.assertIn(b">2</strong>", response.data)
        self.assertIn(b"Average educational score", response.data)
        self.assertIn(b">50</strong>", response.data)
        self.assertIn(b"No passwords, identities", response.data)

    def test_settings_validate_and_apply_policy_values(self) -> None:
        invalid = self.client.post(
            "/settings",
            data={
                "minimum_length": "12",
                "target_length": "11",
                "maximum_length": "128",
                "minimum_character_types": "2",
            },
        )
        self.assertEqual(invalid.status_code, 400)
        self.assertIn(b"Set a minimum", invalid.data)

        updated = self.client.post(
            "/settings",
            data={
                "minimum_length": "9",
                "target_length": "16",
                "maximum_length": "96",
                "minimum_character_types": "3",
                "history_enabled": "on",
            },
        )
        self.assertEqual(updated.status_code, 302)
        home_page = self.client.get("/")
        self.assertIn(b'data-policy-minimum-length="9"', home_page.data)
        self.assertIn(b'data-policy-target-length="16"', home_page.data)
        self.assertIn(b'data-policy-maximum-length="96"', home_page.data)
        with self.app.app_context():
            saved = {
                setting.key: setting.value
                for setting in db.session.query(ApplicationSetting).all()
            }
        self.assertEqual(saved["minimum_character_types"], "3")

    def test_disabling_history_prevents_metadata_saves(self) -> None:
        response = self.client.post(
            "/settings",
            data={
                "minimum_length": "8",
                "target_length": "15",
                "maximum_length": "128",
                "minimum_character_types": "2",
            },
        )
        self.assertEqual(response.status_code, 302)

        rejected = self.client.post(
            "/analyze",
            json={"score": 80, "strength": "Strong"},
        )

        self.assertEqual(rejected.status_code, 403)
        with self.app.app_context():
            self.assertEqual(db.session.query(AnalysisHistory).count(), 0)


if __name__ == "__main__":
    unittest.main()
