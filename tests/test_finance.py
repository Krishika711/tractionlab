import unittest

from scoring.finance import revenue_and_value

STRONG = {"visitors": 200, "signups": 24, "price_clicks": 6}


class TestFinance(unittest.TestCase):
    def test_matches_brief_example(self):
        r = revenue_and_value(STRONG, reachable_audience=5000, price=499)
        self.assertAlmostEqual(r["revenue_low"], 6100, delta=100)
        self.assertAlmostEqual(r["revenue_mid"], 18700, delta=100)
        self.assertAlmostEqual(r["revenue_high"], 48300, delta=300)
        self.assertAlmostEqual(r["value_low"], 58000, delta=1500)
        self.assertAlmostEqual(r["value_mid"], 176500, delta=3000)
        self.assertAlmostEqual(r["value_high"], 949000, delta=15000)

    def test_ordered_low_mid_high(self):
        r = revenue_and_value(STRONG, 5000, 499)
        self.assertLessEqual(r["revenue_low"], r["revenue_mid"])
        self.assertLessEqual(r["revenue_mid"], r["revenue_high"])
        self.assertLessEqual(r["value_low"], r["value_mid"])
        self.assertLessEqual(r["value_mid"], r["value_high"])

    def test_double_price_doubles_revenue(self):
        a = revenue_and_value(STRONG, 5000, 499)
        b = revenue_and_value(STRONG, 5000, 998)
        self.assertAlmostEqual(b["revenue_mid"], 2 * a["revenue_mid"], delta=2)

    def test_insufficient_data_gives_zeros(self):
        r = revenue_and_value({"visitors": 14, "signups": 2, "price_clicks": 0}, 5000, 499)
        self.assertTrue(all(v == 0 for v in r.values()))


if __name__ == "__main__":
    unittest.main()