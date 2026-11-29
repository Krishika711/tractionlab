from scoring.wilson import wilson_interval

# Starting assumptions (see brief section 6.1). Change them here only.
WEIGHTS = {"intent": 0.40, "wtp": 0.30, "market": 0.20, "resonance": 0.10}
TARGETS = {"waitlist": 0.10, "ad_ctr": 0.02, "reply": 0.10, "price_click": 0.20}
MIN_VISITORS = 30
COMPETITION_PENALTY = 0.30


def _rate_triplet(successes, trials):
    """(low, mid, high) rate. With no trials we know nothing: (0, 0, 1)."""
    if trials <= 0:
        return (0.0, 0.0, 1.0)
    low, high = wilson_interval(successes, trials)
    return (low, successes / trials, high)


def _scaled(rate, target):
    """Rate as a 0 to 1 score. Full marks at the target."""
    return min(1.0, rate / target)


def _confidence(width):
    if width <= 15:
        return "High"
    if width <= 30:
        return "Medium"
    return "Low"


def compute_score(data):
    """Demand Score with a confidence band.

    data keys: visitors, signups, price_clicks (required);
    ad_impressions, ad_clicks, outreach_sent, outreach_replies,
    market_discussions, persona_mean_rating (1 to 10), competitor_count (optional).
    Names match the frontend's ScoreInputs type.
    """
    visitors = data["visitors"]
    if visitors < MIN_VISITORS:
        return {
            "status": "insufficient_data",
            "visitors_needed": MIN_VISITORS - visitors,
        }

    signups = data["signups"]
    waitlist = _rate_triplet(signups, visitors)
    price = _rate_triplet(data["price_clicks"], signups)

    # Real intent: average of whichever sub-rates we have data for.
    intent_parts = [(waitlist, TARGETS["waitlist"])]
    if data.get("ad_impressions"):
        intent_parts.append(
            (_rate_triplet(data.get("ad_clicks", 0), data["ad_impressions"]), TARGETS["ad_ctr"])
        )
    if data.get("outreach_sent"):
        intent_parts.append(
            (_rate_triplet(data.get("outreach_replies", 0), data["outreach_sent"]), TARGETS["reply"])
        )

    market = min(1.0, data.get("market_discussions", 0) / 20)
    resonance = max(0.0, (data.get("persona_mean_rating", 1) - 1) / 9)
    competition = min(1.0, data.get("competitor_count", 0) / 10)
    multiplier = 1 - COMPETITION_PENALTY * competition

    scores = []
    mid_parts = {}
    for i in range(3):  # 0 = low, 1 = mid, 2 = high
        intent = sum(_scaled(r[i], t) for r, t in intent_parts) / len(intent_parts)
        wtp = _scaled(price[i], TARGETS["price_click"])
        raw = (
            WEIGHTS["intent"] * intent
            + WEIGHTS["wtp"] * wtp
            + WEIGHTS["market"] * market
            + WEIGHTS["resonance"] * resonance
        )
        scores.append(100 * raw * multiplier)
        if i == 1:
            mid_parts = {"intent": intent, "wtp": wtp}

    low, mid, high = scores
    return {
        "status": "ok",
        "score_low": round(low, 1),
        "score_mid": round(mid, 1),
        "score_high": round(high, 1),
        "confidence": _confidence(high - low),
        "component_scores": {
            "intent": mid_parts["intent"],
            "wtp": mid_parts["wtp"],
            "market": market,
            "resonance": resonance,
        },
        "competition_factor": competition,
    }