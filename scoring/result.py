from datetime import datetime, timezone

from scoring.finance import (
    K_FACTOR, MULTIPLE_HIGH, MULTIPLE_LOW_MID, PRE_REVENUE_DISCOUNT,
    DEFAULT_MARGIN, revenue_and_value,
)
from scoring.score import MIN_VISITORS, TARGETS, WEIGHTS, compute_score

# Decision thresholds (assumptions, change here only).
PUSH_MIN_MID = 60
PUSH_MIN_LOW = 45
PIVOT_MAX_MID = 40


def _recommendation(mid, low):
    if mid >= PUSH_MIN_MID and low >= PUSH_MIN_LOW:
        return "Push"
    if mid < PIVOT_MAX_MID:
        return "Pivot"
    return "Consider listing for sale"


def build_result(app_id, data, reachable_audience, price, margin=DEFAULT_MARGIN):
    """Full score result in the exact shape the frontend's DemandScoreResult expects."""
    inputs = dict(data)
    inputs.update({
        "k_assumption": K_FACTOR,
        "margin_assumption": margin,
        "discount_assumption": PRE_REVENUE_DISCOUNT,
        "multiple_low_mid": MULTIPLE_LOW_MID,
        "multiple_high": MULTIPLE_HIGH,
    })
    base = {
        "id": f"score-{app_id}",
        "app_id": app_id,
        "computed_at": datetime.now(timezone.utc).isoformat(),
        "inputs": inputs,
    }

    score = compute_score(data)
    if score["status"] == "insufficient_data":
        need = score["visitors_needed"]
        zero = {"score": 0, "weight": 0, "contribution": 0}
        base.update({
            "score_low": 0, "score_mid": 0, "score_high": 0,
            "confidence": "Low",
            "revenue_low": 0, "revenue_mid": 0, "revenue_high": 0,
            "value_low": 0, "value_mid": 0, "value_high": 0,
            "components": {
                "real_intent": {**zero, "weight": WEIGHTS["intent"]},
                "willingness_to_pay": {**zero, "weight": WEIGHTS["wtp"]},
                "market_pull": {**zero, "weight": WEIGHTS["market"]},
                "message_resonance": {**zero, "weight": WEIGHTS["resonance"]},
                "competition_factor": 0,
            },
            "recommendation": "Need more data",
            "recommendation_reason": (
                f"Only {data['visitors']} visitors so far. The minimum is {MIN_VISITORS}, "
                f"so {need} more are needed before a score can be trusted."
            ),
            "is_insufficient_data": True,
        })
        return base

    money = revenue_and_value(data, reachable_audience, price, margin)
    cs = score["component_scores"]

    def part(key, name):
        return {
            "score": round(cs[key], 2),
            "weight": WEIGHTS[name],
            "contribution": round(100 * WEIGHTS[name] * cs[key], 1),
        }

    rec = _recommendation(score["score_mid"], score["score_low"])
    wl = 100 * data["signups"] / data["visitors"]
    pc = 100 * data["price_clicks"] / data["signups"] if data["signups"] else 0.0
    reason = (
        f"{wl:.1f}% waitlist conversion (target {TARGETS['waitlist']*100:.0f}%) and "
        f"{pc:.1f}% price-click rate (target {TARGETS['price_click']*100:.0f}%). "
        f"Score band {score['score_low']:.0f} to {score['score_high']:.0f}, "
        f"{score['confidence'].lower()} confidence."
    )

    base.update({
        "score_low": score["score_low"],
        "score_mid": score["score_mid"],
        "score_high": score["score_high"],
        "confidence": score["confidence"],
        **money,
        "components": {
            "real_intent": part("intent", "intent"),
            "willingness_to_pay": part("wtp", "wtp"),
            "market_pull": part("market", "market"),
            "message_resonance": part("resonance", "resonance"),
            "competition_factor": round(score["competition_factor"], 2),
        },
        "recommendation": rec,
        "recommendation_reason": reason,
        "is_insufficient_data": False,
    })
    return base