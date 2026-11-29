import math


def wilson_interval(successes, trials, z=1.96):
    """95% Wilson score interval for a rate.

    Returns (low, high) as fractions between 0 and 1.
    With no trials we know nothing, so the range is the full 0 to 1.
    """
    if trials <= 0:
        return (0.0, 1.0)

    p = successes / trials
    denom = 1 + z**2 / trials
    center = (p + z**2 / (2 * trials)) / denom
    half = z * math.sqrt(p * (1 - p) / trials + z**2 / (4 * trials**2)) / denom

    return (max(0.0, center - half), min(1.0, center + half))