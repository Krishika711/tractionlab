from scoring.finance import DEFAULT_MARGIN
from scoring.indicator import pretest_indicator
from scoring.result import build_result

KNOWN_EVENTS = {
    "view", "signup", "price_click",
    "ad_impression", "ad_click", "outreach_sent", "reply",
}
NEEDS_VISITOR = {"view", "signup", "price_click"}


def count_events(events):
    """Turn raw tracking events into the counts the score needs.

    Rules (so one person cannot inflate the numbers):
    - visitors, signups and price clicks are counted once per visitor_id;
    - a price click only counts if that visitor also signed up;
    - a signup or click with no view still counts as a visit.
    Returns (counts, report).
    """
    viewers, signed, clickers = set(), set(), set()
    ad_impressions = ad_clicks = sent = replies = 0
    skipped = ignored = 0

    for e in events:
        kind = e.get("type") if isinstance(e, dict) else None
        if kind not in KNOWN_EVENTS:
            ignored += 1
            continue
        if kind in NEEDS_VISITOR:
            vid = e.get("visitor_id")
            if not vid:
                skipped += 1
                continue
            {"view": viewers, "signup": signed, "price_click": clickers}[kind].add(vid)
        elif kind == "ad_impression":
            ad_impressions += 1
        elif kind == "ad_click":
            ad_clicks += 1
        elif kind == "outreach_sent":
            sent += 1
        else:  # reply
            replies += 1

    visitors = viewers | signed | clickers
    counts = {
        "visitors": len(visitors),
        "signups": len(signed),
        "price_clicks": len(clickers & signed),
    }
    if ad_impressions:
        counts["ad_impressions"] = ad_impressions
        counts["ad_clicks"] = min(ad_clicks, ad_impressions)
    if sent:
        counts["outreach_sent"] = sent
        counts["outreach_replies"] = min(replies, sent)

    report = {
        "skipped_missing_visitor_id": skipped,
        "ignored_unknown_type": ignored,
        "price_clicks_without_signup": len(clickers - signed),
    }
    return counts, report


def _validate(app, extras):
    for key in ("id", "price", "reachable_audience"):
        if key not in app:
            raise ValueError(f"app is missing '{key}'")
    if app["price"] <= 0:
        raise ValueError("price must be greater than 0")
    if app["reachable_audience"] < 0:
        raise ValueError("reachable_audience cannot be negative")
    if not 0 < app.get("margin", DEFAULT_MARGIN) <= 1:
        raise ValueError("margin must be between 0 and 1")
    if extras.get("market_discussions", 0) < 0:
        raise ValueError("market_discussions cannot be negative")
    if extras.get("competitor_count", 0) < 0:
        raise ValueError("competitor_count cannot be negative")
    if not 1 <= extras.get("persona_mean_rating", 1) <= 10:
        raise ValueError("persona_mean_rating must be between 1 and 10")


def analyze_app(app, events, extras=None):
    """One call: raw events in, full frontend-shaped score result out.

    app    = {id, price, reachable_audience, margin (optional)}
    events = list of {type, visitor_id, ...} rows from the tracking table
    extras = optional market_discussions, persona_mean_rating, competitor_count
    """
    extras = extras or {}
    _validate(app, extras)
    counts, report = count_events(events)
    data = {**counts, **extras}
    result = build_result(
        app["id"], data, app["reachable_audience"], app["price"],
        app.get("margin", DEFAULT_MARGIN),
    )
    result["data_quality"] = report
    if result["is_insufficient_data"]:
        result["pre_test_indicator"] = pretest_indicator(extras)
    return result