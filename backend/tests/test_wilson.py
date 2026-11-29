import unittest

from scoring.wilson import wilson_interval


class TestWilson(unittest.TestCase):
    def test_waitlist_rate(self):
        low, high = wilson_interval(24, 200)
        self.assertAlmostEqual(low, 0.082, places=3)
        self.assertAlmostEqual(high, 0.172, places=3)

    def test_price_click_rate(self):
        low, high = wilson_interval(6, 24)
        self.assertAlmostEqual(low, 0.120, places=3)
        self.assertAlmostEqual(high, 0.449, places=3)

    def test_small_sample_is_wider(self):
        small = wilson_interval(1, 10)
        big = wilson_interval(100, 1000)
        self.assertGreater(small[1] - small[0], big[1] - big[0])

    def test_no_trials(self):
        self.assertEqual(wilson_interval(0, 0), (0.0, 1.0))


if __name__ == "__main__":
    unittest.main()