import unittest

from scoring.indicator import pretest_indicator
from scoring.pipeline import analyze_app


class TestIndicator(unittest.TestCase):
    def test_promising(self):
        r = pretest_indicator({"market_discussions": 15, "persona_mean_rating": 8, "competitor_count": 2})
        self.assertEqual(r["label"], "Promising")

    def test_mixed(self):
        r = pretest_indicator({"market_discussions": 8, "persona_mean_rating": 6, "competitor_count": 5})
        self.assertEqual(r["label"], "Mixed")

    def test_weak(self):
        r = pretest_indicator({"market_discussions": 1, "persona_mean_rating": 3, "competitor_count": 9})
        self.assertEqual(r["label"], "Weak")

    def test_not_enough_info(self):
        self.assertEqual(pretest_indicator({})["label"], "Not enough info")
        self.assertEqual(pretest_indicator({"competitor_count": 3})["label"], "Not enough info")

    def test_never_claims_to_be_a_demand_score(self):
        r = pretest_indicator({"market_discussions": 15, "persona_mean_rating": 8})
        self.assertFalse(r["is_demand_score"])
        self.assertIn("30 real visitors", r["note"])

    def test_bad_input(self):
        with self.assertRaises(ValueError):
            pretest_indicator({"persona_mean_rating": 11})

    def test_attached_when_no_test_data(self):
        app = {"id": "new", "price": 499, "reachable_audience": 5000}
        extras = {"market_discussions": 15, "persona_mean_rating": 8, "competitor_count": 2}
        r = analyze_app(app, [], extras)
        self.assertTrue(r["is_insufficient_data"])
        self.assertEqual(r["pre_test_indicator"]["label"], "Promising")

    def test_not_attached_when_score_exists(self):
        app = {"id": "old", "price": 499, "reachable_audience": 5000}
        events = [{"type": "view", "visitor_id": f"v{i}"} for i in range(50)]
        r = analyze_app(app, events, {"market_discussions": 15, "persona_mean_rating": 8})
        self.assertNotIn("pre_test_indicator", r)


if __name__ == "__main__":
    unittest.main()