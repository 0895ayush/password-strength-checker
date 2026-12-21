from hashlib import sha256
from pathlib import Path
from typing import Mapping

from flask import Flask, jsonify, redirect, render_template, request, url_for
from sqlalchemy import func

from analyzer.password_checker import load_common_passwords
from config import Config
from database.models import (
    AnalysisHistory,
    ApplicationSetting,
    CommonPassword,
    db,
)

DEFAULT_POLICY = {
    "minimum_length": "8",
    "target_length": "15",
    "maximum_length": "128",
    "minimum_character_types": "2",
}


def create_app(test_config: Mapping[str, object] | None = None) -> Flask:
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(Config)
    if test_config is not None:
        app.config.update(test_config)
    Path(app.instance_path).mkdir(parents=True, exist_ok=True)
    db.init_app(app)

    @app.get("/")
    def index():
        return render_template("index.html", policy=load_policy())

    @app.get("/about")
    def about():
        return render_template("about.html")

    @app.get("/history")
    def history():
        limit = int(app.config["HISTORY_LIMIT"])
        entries = db.session.execute(
            db.select(AnalysisHistory)
            .order_by(AnalysisHistory.id.desc())
            .limit(limit)
        ).scalars()
        return render_template("history.html", entries=entries)

    @app.get("/dashboard")
    def dashboard():
        counts = dict(
            db.session.execute(
                db.select(AnalysisHistory.strength, func.count())
                .group_by(AnalysisHistory.strength)
            ).all()
        )
        total = sum(counts.values())
        average_score = db.session.scalar(
            db.select(func.avg(AnalysisHistory.score))
        )
        ratings = [
            {
                "label": rating,
                "count": counts.get(rating, 0),
                "percentage": round(counts.get(rating, 0) * 100 / total) if total else 0,
            }
            for rating in ("Weak", "Medium", "Strong")
        ]
        return render_template(
            "dashboard.html",
            total=total,
            average_score=round(average_score) if average_score is not None else None,
            ratings=ratings,
        )

    @app.route("/settings", methods=["GET", "POST"])
    def settings():
        if request.method == "POST":
            try:
                minimum_length = int(request.form.get("minimum_length", ""))
                target_length = int(request.form.get("target_length", ""))
                maximum_length = int(request.form.get("maximum_length", ""))
                minimum_character_types = int(
                    request.form.get("minimum_character_types", "")
                )
            except ValueError:
                return render_template(
                    "settings.html",
                    policy=load_policy(),
                    history_enabled=history_is_enabled(),
                    error="Policy values must be whole numbers.",
                ), 400

            if not (
                8 <= minimum_length <= 64
                and minimum_length <= target_length <= 64
                and target_length <= maximum_length <= 128
                and 1 <= minimum_character_types <= 4
            ):
                return render_template(
                    "settings.html",
                    policy=load_policy(),
                    history_enabled=history_is_enabled(),
                    error="Set a minimum of 8–64, a target no smaller than the minimum, a maximum up to 128, and 1–4 character types.",
                ), 400

            values = {
                "minimum_length": str(minimum_length),
                "target_length": str(target_length),
                "maximum_length": str(maximum_length),
                "minimum_character_types": str(minimum_character_types),
                "history_enabled": (
                    "true" if request.form.get("history_enabled") == "on" else "false"
                ),
            }
            for key, value in values.items():
                setting = db.session.get(ApplicationSetting, key)
                if setting is None:
                    db.session.add(ApplicationSetting(key=key, value=value))
                else:
                    setting.value = value
            db.session.commit()
            return redirect(url_for("settings"))

        return render_template(
            "settings.html",
            policy=load_policy(),
            history_enabled=history_is_enabled(),
            error=None,
        )

    @app.post("/analyze")
    def analyze():
        payload = request.get_json(silent=True)
        if not isinstance(payload, dict) or set(payload) != {"score", "strength"}:
            return jsonify(error="Only score and strength metadata are accepted."), 400

        score = payload["score"]
        strength = payload["strength"]
        if type(score) is not int or not 0 <= score <= 100:
            return jsonify(error="Score must be an integer from 0 to 100."), 400
        if not isinstance(strength, str) or strength not in {"Weak", "Medium", "Strong"}:
            return jsonify(error="Strength must be Weak, Medium, or Strong."), 400

        valid_ranges = {
            "Weak": 0 <= score <= 39,
            "Medium": 40 <= score <= 74,
            "Strong": 75 <= score <= 100,
        }
        if not valid_ranges[strength]:
            return jsonify(error="Score does not match the strength category."), 400

        history_setting = db.session.get(ApplicationSetting, "history_enabled")
        if history_setting is not None and history_setting.value.lower() != "true":
            return jsonify(error="Anonymous analysis history is disabled."), 403

        db.session.add(AnalysisHistory(score=score, strength=strength))
        db.session.flush()
        history_limit = int(app.config["HISTORY_LIMIT"])
        excess_ids = db.session.scalars(
            db.select(AnalysisHistory.id)
            .order_by(AnalysisHistory.id.desc())
            .offset(history_limit)
        ).all()
        if excess_ids:
            db.session.execute(
                db.delete(AnalysisHistory).where(AnalysisHistory.id.in_(excess_ids))
            )
        db.session.commit()
        return jsonify(saved=True), 201

    with app.app_context():
        db.create_all()
        for password in load_common_passwords():
            digest = sha256(password.encode("utf-8")).hexdigest()
            if db.session.get(CommonPassword, digest) is None:
                db.session.add(CommonPassword(sha256_digest=digest))

        default_settings = {
            "history_enabled": "true",
            **DEFAULT_POLICY,
        }
        for key, value in default_settings.items():
            if db.session.get(ApplicationSetting, key) is None:
                db.session.add(ApplicationSetting(key=key, value=value))
        db.session.commit()

    return app


def load_policy() -> dict[str, int]:
    values = DEFAULT_POLICY.copy()
    rows = db.session.execute(
        db.select(ApplicationSetting).where(
            ApplicationSetting.key.in_(DEFAULT_POLICY.keys())
        )
    ).scalars()
    for row in rows:
        values[row.key] = row.value
    return {
        "minimum_length": int(values["minimum_length"]),
        "target_length": int(values["target_length"]),
        "maximum_length": int(values["maximum_length"]),
        "minimum_character_types": int(values["minimum_character_types"]),
    }


def history_is_enabled() -> bool:
    setting = db.session.get(ApplicationSetting, "history_enabled")
    return setting is None or setting.value.lower() == "true"


app = create_app()


if __name__ == "__main__":
    app.run()