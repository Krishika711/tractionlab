import json
import uuid
import datetime
from fastapi import APIRouter, HTTPException
from db import get_conn
# REPLACE WITH SAANVI'S MODULE — single import point for scoring
from integrations.scoring_stub import compute_score

router = APIRouter(tags=["scoring"])


@router.post("/apps/{app_id}/score")
def score_app(app_id: str):
    conn = get_conn()
    try:
        app_row = conn.execute("SELECT * FROM apps WHERE id=?", (app_id,)).fetchone()
        if not app_row:
            raise HTTPException(status_code=404, detail=f"App '{app_id}' not found")

        events = conn.execute(
            "SELECT type, visitor_id FROM events WHERE app_id=?", (app_id,)
        ).fetchall()

        # Gather optional extras from persona ratings
        ratings = conn.execute(
            """SELECT AVG(pr.rating) as mean_rating
               FROM personas_ratings pr
               JOIN variants v ON pr.variant_id = v.id
               WHERE v.app_id=?""",
            (app_id,),
        ).fetchone()
        persona_mean = ratings["mean_rating"] if ratings and ratings["mean_rating"] else 1.0

        inputs = {
            "app": {
                "id": app_row["id"],
                "price": app_row["price"],
                "reachable_audience": app_row["reachable_audience"],
                "margin": app_row["margin"],
            },
            "events": [dict(e) for e in events],
            "extras": {"persona_mean_rating": persona_mean},
        }

        result = compute_score(inputs)

        score_id = str(uuid.uuid4())
        now = datetime.datetime.utcnow().isoformat()
        conn.execute(
            """INSERT INTO scores
               (id, app_id, computed_at, score_low, score_mid, score_high, confidence,
                inputs, revenue_low, revenue_mid, revenue_high, value_low, value_mid, value_high)
               VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
            (
                score_id, app_id, now,
                result.get("score_low", 0),
                result.get("score_mid", 0),
                result.get("score_high", 0),
                result.get("confidence", "Low"),
                json.dumps(inputs),
                result.get("revenue_low", 0),
                result.get("revenue_mid", 0),
                result.get("revenue_high", 0),
                result.get("value_low", 0),
                result.get("value_mid", 0),
                result.get("value_high", 0),
            ),
        )
        conn.execute("UPDATE apps SET status='scored' WHERE id=?", (app_id,))
        conn.commit()
    finally:
        conn.close()
    return result
