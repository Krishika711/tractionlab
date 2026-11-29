"""Runs the whole scoring pipeline on sample events. Usage: python demo.py"""
from scoring.pipeline import analyze_app
from scoring.matching import rank_apps_for_need


def make_events(visitors, signups, clicks):
    ev = [{"type": "view", "visitor_id": f"v{i}"} for i in range(visitors)]
    ev += [{"type": "signup", "visitor_id": f"v{i}"} for i in range(signups)]
    ev += [{"type": "price_click", "visitor_id": f"v{i}"} for i in range(clicks)]
    return ev


products = [
    ("bottle", "Insulated steel water bottle keeps drinks cold", 499, 200, 24, 6, 4),
    ("mat", "Eco friendly non slip yoga mat", 899, 140, 3, 0, 8),
    ("candle", "Hand poured soy candle gift set", 349, 14, 2, 0, 5),
]
apps = []
for pid, text, price, vis, sig, clk, comp in products:
    app = {"id": pid, "price": price, "reachable_audience": 5000}
    extras = {"market_discussions": 10, "persona_mean_rating": 6.5, "competitor_count": comp}
    r = analyze_app(app, make_events(vis, sig, clk), extras)
    print(f"{pid:8} score {r['score_low']:.0f}-{r['score_high']:.0f} "
          f"({r['confidence']}), {r['recommendation']}, "
          f"revenue/month Rs {r['revenue_low']:,}-{r['revenue_high']:,}")
    apps.append({"id": pid, "text": text, "score_mid": r["score_mid"], "value_mid": r["value_mid"]})

need = {"id": "n1", "text": "steel water bottle for the gym", "category": "fitness",
        "budget_min": 50000, "budget_max": 400000}
print("\nBest matches for a buyer who wants a steel water bottle:")
for m in rank_apps_for_need(need, apps):
    print(f"  {m['app_id']:8} match {m['match_score']}")