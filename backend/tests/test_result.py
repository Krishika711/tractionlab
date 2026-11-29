import unittest

from scoring.result import build_result

STRONG = {
    "visitors": 200, "signups": 24, "price_clicks": 6,
    "market_discussions": 10, "persona_mean_rating": 7.3, "competitor_count": 4,
}
WEAK = {
    "visitors": 140, "signups": 3, "price_clicks": 0,
    "market_discussions": 2, "persona_mean_rating": 3.2, "competitor_count": 8,
}
THIN = {"visitors": 14, "signups": 2, "price_clicks": 0}

# Every field the frontend's DemandScoreResult type requires.
REQUIRED_KEYS = {
    "id", "app_id", "computed_at", "score_low", "score_mid", "score_high",
    "confidence", "inputs", "revenue_low", "revenue_mid", "revenue_high",
    "value_low", "value_mid", "value_high", "components",
    "recommendation", "recommendation_reason",
}
COMPONENT_KEYS = {
    "real_intent", "willingness_to_pay", "market_pull",
    "message_resonance", "competition_factor",
}


class TestResult(unittest.TestCase):
    def test_shape_matches_frontend_contract(self):
        for data in (STRONG, WEAK, THIN):
            r = build_result("app-x", data, 5000, 499)
            self.assertTrue(REQUIRED_KEYS <= set(r))
            self.assertEqual(set(r["components"]), COMPONENT_KEYS)

    def test_strong_app_is_pushed(self):
        r = build_result("app-strong-demand", STRONG, 5000, 499)
        self.assertEqual(r["recommendation"], "Push")
        self.assertEqual(round(r["score_mid"]), 77)
        self.assertEqual(r["components"]["real_intent"]["contribution"], 40.0)
        self.assertEqual(r["components"]["willingness_to_pay"]["contribution"], 30.0)
        self.assertEqual(r["components"]["market_pull"]["contribution"], 10.0)
        self.assertEqual(r["components"]["message_resonance"]["contribution"], 7.0)
        self.assertEqual(r["components"]["competition_factor"], 0.4)

    def test_weak_app_pivots(self):
        r = build_result("app-weak-demand", WEAK, 5000, 499)
        self.assertEqual(r["recommendation"], "Pivot")

    def test_thin_data_is_flagged(self):
        r = build_result("app-insufficient-data", THIN, 5000, 499)
        self.assertTrue(r["is_insufficient_data"])
        self.assertEqual(r["score_mid"], 0)
        self.assertIn("16 more", r["recommendation_reason"])


if __name__ == "__main__":
    unittest.main()