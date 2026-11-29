# REPLACE WITH SAANVI'S MODULE
# When Saanvi's module is ready, replace this entire file and update the import
# in routers/scoring.py to: from scoring.pipeline import analyze_app, rank_apps_for_need

# This stub wraps the REAL scoring module that already lives in scoring/
# so integration is already wired — no fake numbers needed.
from scoring.pipeline import analyze_app
from scoring.matching import rank_apps_for_need


def compute_score(inputs: dict) -> dict:
    """Thin wrapper around Saanvi's real scoring pipeline.

    inputs must contain: app (dict with id/price/reachable_audience/margin),
    events (list of event dicts), extras (optional dict).
    """
    app = inputs["app"]
    events = inputs.get("events", [])
    extras = inputs.get("extras", {})
    return analyze_app(app, events, extras)


def rank_matches(need: dict, apps: list) -> list:
    """Wrapper around Saanvi's real matching engine."""
    return rank_apps_for_need(need, apps)
