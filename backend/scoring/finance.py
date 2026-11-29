from scoring.score import MIN_VISITORS, _rate_triplet

# Starting assumptions (brief section 6.2). Change them here only.
K_FACTOR = 0.25            # share of price-clickers who would really pay
DEFAULT_MARGIN = 0.60
MULTIPLE_LOW_MID = 2.62    # Flippa H1 2026 average, x annual net profit
MULTIPLE_HIGH = 5.46       # Flippa H1 2026 top quartile
PRE_REVENUE_DISCOUNT = 0.50


def revenue_and_value(data, reachable_audience, price, margin=DEFAULT_MARGIN):
    """Low/mid/high monthly revenue and value, from the measured funnel."""
    zeros = {
        "revenue_low": 0, "revenue_mid": 0, "revenue_high": 0,
        "value_low": 0, "value_mid": 0, "value_high": 0,
    }
    if data["visitors"] < MIN_VISITORS:
        return zeros

    waitlist = _rate_triplet(data["signups"], data["visitors"])
    price_click = _rate_triplet(data["price_clicks"], data["signups"])
    multiples = (MULTIPLE_LOW_MID, MULTIPLE_LOW_MID, MULTIPLE_HIGH)

    revenue, value = [], []
    for i in range(3):  # 0 = low, 1 = mid, 2 = high
        customers = reachable_audience * waitlist[i] * price_click[i] * K_FACTOR
        monthly = customers * price
        annual_profit = monthly * 12 * margin
        revenue.append(round(monthly))
        value.append(round(annual_profit * multiples[i] * PRE_REVENUE_DISCOUNT))

    return {
        "revenue_low": revenue[0], "revenue_mid": revenue[1], "revenue_high": revenue[2],
        "value_low": value[0], "value_mid": value[1], "value_high": value[2],
    }