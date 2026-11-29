import math
import re
from datetime import datetime, timezone

STOPWORDS = {
    "a", "an", "the", "and", "or", "for", "to", "of", "in", "on", "with", "that",
    "is", "are", "it", "this", "my", "our", "your", "i", "we", "you", "need",
    "want", "looking", "find", "get", "buy", "sell", "product",
}


def _tokens(text):
    words = re.findall(r"[a-z0-9]+", text.lower())
    out = []
    for w in words:
        if w in STOPWORDS:
            continue
        if len(w) > 3 and w.endswith("s"):
            w = w[:-1]  # crude plural strip: bottles -> bottle
        out.append(w)
    return out


def similarities(query, docs):
    """TF-IDF cosine similarity of one query text against many doc texts (0 to 1)."""
    corpus = [_tokens(t) for t in [query] + list(docs)]
    n = len(corpus)
    df = {}
    for toks in corpus:
        for w in set(toks):
            df[w] = df.get(w, 0) + 1
    idf = {w: math.log((1 + n) / (1 + c)) + 1 for w, c in df.items()}

    def vec(toks):
        v = {}
        for w in toks:
            v[w] = v.get(w, 0) + 1
        return {w: c * idf[w] for w, c in v.items()}

    def cosine(a, b):
        dot = sum(a[w] * b[w] for w in a if w in b)
        na = math.sqrt(sum(x * x for x in a.values()))
        nb = math.sqrt(sum(x * x for x in b.values()))
        return dot / (na * nb) if na and nb else 0.0

    q = vec(corpus[0])
    return [cosine(q, vec(t)) for t in corpus[1:]]


def budget_fit(value, budget_min, budget_max):
    """1 if inside the budget, then fades smoothly the further outside it is."""
    if value <= 0:
        return 0.0
    if budget_min <= value <= budget_max:
        return 1.0
    bound = budget_min if value < budget_min else budget_max
    gap = abs(value - bound) / max(bound, 1)
    return math.exp(-gap)


def _match(app, need, sim):
    fit = budget_fit(app.get("value_mid", 0), need["budget_min"], need["budget_max"])
    score = 100 * sim * (app.get("score_mid", 0) / 100) * fit
    return {
        "id": f"match-{app['id']}-{need['id']}",
        "app_id": app["id"],
        "need_id": need["id"],
        "match_score": round(score, 1),
        "similarity": round(sim, 2),
        "budget_fit": round(fit, 2),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }


def _need_text(need):
    return f"{need['text']} {need.get('category', '')}"


def rank_apps_for_need(need, apps):
    """Buyer -> sellers: best apps for one buyer need. app = {id, text, score_mid, value_mid}."""
    sims = similarities(_need_text(need), [a["text"] for a in apps])
    matches = [_match(a, need, s) for a, s in zip(apps, sims)]
    return sorted(matches, key=lambda m: m["match_score"], reverse=True)


def rank_needs_for_app(app, needs):
    """Seller -> buyers: best buyer needs for one app."""
    sims = similarities(app["text"], [_need_text(n) for n in needs])
    matches = [_match(app, n, s) for n, s in zip(needs, sims)]
    return sorted(matches, key=lambda m: m["match_score"], reverse=True)