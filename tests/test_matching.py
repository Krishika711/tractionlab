import unittest

from scoring.matching import budget_fit, rank_apps_for_need, rank_needs_for_app

BOTTLE = {"id": "bottle", "text": "insulated steel water bottle keeps drinks cold",
          "score_mid": 77, "value_mid": 176000}
YOGA = {"id": "yoga", "text": "eco friendly yoga mat non slip", "score_mid": 77, "value_mid": 150000}
WEAK_BOTTLE = {"id": "weak", "text": "steel bottle", "score_mid": 20, "value_mid": 90000}
UNSCORED = {"id": "thin", "text": "insulated steel water bottle", "score_mid": 0, "value_mid": 0}

NEED = {"id": "n1", "text": "steel water bottle for the gym", "category": "fitness",
        "budget_min": 100000, "budget_max": 300000}
YOGA_NEED = {"id": "n2", "text": "non slip yoga mat", "category": "fitness",
             "budget_min": 100000, "budget_max": 300000}


class TestMatching(unittest.TestCase):
    def test_buyer_gets_relevant_app_first(self):
        ranked = rank_apps_for_need(NEED, [YOGA, WEAK_BOTTLE, BOTTLE])
        self.assertEqual([m["app_id"] for m in ranked][0], "bottle")
        self.assertEqual(ranked[-1]["app_id"], "yoga")

    def test_higher_demand_score_wins_at_similar_relevance(self):
        ranked = rank_apps_for_need(NEED, [WEAK_BOTTLE, BOTTLE])
        self.assertEqual(ranked[0]["app_id"], "bottle")

    def test_seller_gets_relevant_buyer_first(self):
        ranked = rank_needs_for_app(BOTTLE, [YOGA_NEED, NEED])
        self.assertEqual(ranked[0]["need_id"], "n1")

    def test_unscored_app_does_not_match(self):
        ranked = rank_apps_for_need(NEED, [UNSCORED])
        self.assertEqual(ranked[0]["match_score"], 0)

    def test_budget_fit(self):
        self.assertEqual(budget_fit(200000, 100000, 300000), 1.0)
        self.assertLess(budget_fit(600000, 100000, 300000), 0.5)
        self.assertEqual(budget_fit(0, 100000, 300000), 0.0)

    def test_over_budget_lowers_match(self):
        pricey = dict(BOTTLE, id="pricey", value_mid=900000)
        ranked = rank_apps_for_need(NEED, [pricey, BOTTLE])
        self.assertEqual(ranked[0]["app_id"], "bottle")

    def test_shape_matches_frontend_contract(self):
        m = rank_apps_for_need(NEED, [BOTTLE])[0]
        for key in ("id", "app_id", "need_id", "match_score", "similarity",
                    "budget_fit", "created_at"):
            self.assertIn(key, m)
        self.assertTrue(0 <= m["match_score"] <= 100)


if __name__ == "__main__":
    unittest.main()