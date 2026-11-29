MIN_VISITORS_FOR_SCORE = 30


def _check(extras):
    md = extras.get("market_discussions")
    rating = extras.get("persona_mean_rating")
    comp = extras.get("competitor_count")
    if md is not None and md < 0:
        raise ValueError("market_discussions cannot be negative")
    if comp is not None and comp < 0:
        raise ValueError("competitor_count cannot be negative")
    if rating is not None and not 1 <= rating <= 10:
        raise ValueError("persona_mean_rating must be between 1 and 10")
    return md, rating, comp


def pretest_indicator(extras):
    """Early signal for a product that has no live test yet.

    Uses only desk research and simulated persona ratings. It is NOT a Demand
    Score: a real score needs real visitors. Returns a label, not a number.
    """
    md, rating, comp = _check(extras)
    present = [v for v in (md, rating, comp) if v is not None]
    note = ("Pre-test indicator only. It uses simulated ratings and desk research, "
            f"not real demand. A Demand Score needs at least {MIN_VISITORS_FOR_SCORE} real visitors.")

    if len(present) < 2:
        return {
            "label": "Not enough info",
            "is_demand_score": False,
            "signals": {},
            "note": note,
        }

    signals = {}
    parts = []
    if md is not None:
        signals["market_pull"] = min(1.0, md / 20)
        parts.append(signals["market_pull"])
    if rating is not None:
        signals["message_resonance"] = (rating - 1) / 9
        parts.append(signals["message_resonance"])
    value = sum(parts) / len(parts) if parts else 0.5
    if comp is not None:
        signals["competition"] = min(1.0, comp / 10)
        value *= 1 - 0.3 * signals["competition"]

    label = "Promising" if value >= 0.6 else "Mixed" if value >= 0.35 else "Weak"
    return {
        "label": label,
        "is_demand_score": False,
        "signals": {k: round(v, 2) for k, v in signals.items()},
        "note": note,
    }