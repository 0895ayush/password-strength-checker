from datetime import datetime, timezone

from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import CheckConstraint


db = SQLAlchemy()


class CommonPassword(db.Model):
    __tablename__ = "common_passwords"

    sha256_digest = db.Column(db.String(64), primary_key=True)


class AnalysisHistory(db.Model):
    __tablename__ = "analysis_history"
    __table_args__ = (
        CheckConstraint("score BETWEEN 0 AND 100", name="check_analysis_score"),
        CheckConstraint(
            "strength IN ('Weak', 'Medium', 'Strong')",
            name="check_analysis_strength",
        ),
    )

    id = db.Column(db.Integer, primary_key=True)
    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
    score = db.Column(db.Integer, nullable=False)
    strength = db.Column(db.String(10), nullable=False)


class ApplicationSetting(db.Model):
    __tablename__ = "application_settings"

    key = db.Column(db.String(64), primary_key=True)
    value = db.Column(db.String(128), nullable=False)