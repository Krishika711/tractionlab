import unittest

from scoring.score import compute_score

STRONG = {
    "visitors": 200, "signups": 24, "price_clicks": 6,
    "market_discussions": 10, "persona_mean_rating": 7.3, "competitor_count": 4,
}
WEAK = {
    "visitors": 140, "signups": 3, "price_clicks": 0,
    "market_discussions": 2, "persona_mean_rating": 3.2, "competitor_count": 8,
}


class TestScore(unittest.TestCase):
    def test_strong_app_matches_brief_example(self):
        r = compute_score(STRONG)
        self.assertEqual(r["status"], "ok")
        self.assertEqual(round(r["score_mid"]), 77)
        self.assertEqual(round(r["score_low"]), 60)
        self.assertEqual(round(r["score_high"]), 77)
        self.assertEqual(r["confidence"], "Medium")

    def test_weak_app_scores_low_with_low_confidence(self):
        r = compute_score(WEAK)
        self.assertLess(r["score_mid"], 30)
        self.assertEqual(r["confidence"], "Low")

    def test_insufficient_data(self):
        r = compute_score({"visitors": 14, "signups": 2, "price_clicks": 0})
        self.assertEqual(r["status"], "insufficient_data")
        self.assertEqual(r["visitors_needed"], 16)

    def test_band_is_ordered(self):
        r = compute_score(STRONG)
        self.assertLessEqual(r["score_low"], r["score_mid"])
        self.assertLessEqual(r["score_mid"], r["score_high"])


if __name__ == "__main__":
    unittest.main()