import unittest

from scoring.pipeline import analyze_app, count_events

APP = {"id": "app-1", "price": 499, "reachable_audience": 5000}
EXTRAS = {"market_discussions": 10, "persona_mean_rating": 7.3, "competitor_count": 4}


def funnel(visitors, signups, clicks):
    events = [{"type": "view", "visitor_id": f"v{i}"} for i in range(visitors)]
    events += [{"type": "signup", "visitor_id": f"v{i}"} for i in range(signups)]
    events += [{"type": "price_click", "visitor_id": f"v{i}"} for i in range(clicks)]
    return events


class TestCounting(unittest.TestCase):
    def test_counts_unique_visitors(self):
        events = funnel(10, 3, 1) + funnel(10, 3, 1)  # everything duplicated
        counts, _ = count_events(events)
        self.assertEqual(counts, {"visitors": 10, "signups": 3, "price_clicks": 1})

    def test_price_click_needs_a_signup(self):
        events = [
            {"type": "view", "visitor_id": "a"},
            {"type": "price_click", "visitor_id": "a"},
        ]
        counts, report = count_events(events)
        self.assertEqual(counts["price_clicks"], 0)
        self.assertEqual(report["price_clicks_without_signup"], 1)

    def test_signup_without_view_still_counts_as_visit(self):
        counts, _ = count_events([{"type": "signup", "visitor_id": "a"}])
        self.assertEqual(counts["visitors"], 1)
        self.assertEqual(counts["signups"], 1)

    def test_bad_rows_are_reported_not_crashing(self):
        events = [
            {"type": "view"},                       # no visitor id
            {"type": "teleport", "visitor_id": "a"},  # unknown type
            "garbage",
            {"type": "view", "visitor_id": "b"},
        ]
        counts, report = count_events(events)
        self.assertEqual(counts["visitors"], 1)
        self.assertEqual(report["skipped_missing_visitor_id"], 1)
        self.assertEqual(report["ignored_unknown_type"], 2)

    def test_ad_and_outreach_counts(self):
        events = funnel(5, 1, 0)
        events += [{"type": "ad_impression"}] * 100 + [{"type": "ad_click"}] * 3
        events += [{"type": "outreach_sent"}] * 20 + [{"type": "reply"}] * 2
        counts, _ = count_events(events)
        self.assertEqual(counts["ad_impressions"], 100)
        self.assertEqual(counts["ad_clicks"], 3)
        self.assertEqual(counts["outreach_sent"], 20)
        self.assertEqual(counts["outreach_replies"], 2)


class TestAnalyze(unittest.TestCase):
    def test_brief_example_end_to_end(self):
        r = analyze_app(APP, funnel(200, 24, 6), EXTRAS)
        self.assertEqual(round(r["score_mid"]), 77)
        self.assertEqual(r["recommendation"], "Push")
        self.assertEqual(r["inputs"]["visitors"], 200)

    def test_too_few_visitors(self):
        r = analyze_app(APP, funnel(14, 2, 0), EXTRAS)
        self.assertTrue(r["is_insufficient_data"])

    def test_no_events_does_not_crash(self):
        r = analyze_app(APP, [], EXTRAS)
        self.assertTrue(r["is_insufficient_data"])

    def test_validation(self):
        with self.assertRaises(ValueError):
            analyze_app(dict(APP, price=0), [], EXTRAS)
        with self.assertRaises(ValueError):
            analyze_app({"id": "x", "price": 10}, [], EXTRAS)
        with self.assertRaises(ValueError):
            analyze_app(APP, [], {"persona_mean_rating": 11})


if __name__ == "__main__":
    unittest.main()