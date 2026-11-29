from datetime import datetime, timezone
import json
from typing import Optional
import uuid
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

from db import get_conn
from services.metrics import get_app_metrics

# REPLACE WITH SAANVI'S MODULE — single import point for scoring
from integrations.scoring_stub import compute_score

router = APIRouter(tags=["scoring"])


class ScoreRequest(BaseModel):
    ad_impressions: Optional[int] = None
    messages_sent: Optional[int] = None
    market_pull_discussions: Optional[int] = None
    competitor_count: Optional[int] = None
    resonance_mean: Optional[float] = None


@router.post("/apps/{app_id}/score")
def score_app(app_id: str, body: Optional[ScoreRequest] = None):
    conn = get_conn()
    try:
        app_row = conn.execute("SELECT * FROM apps WHERE id = ?", (app_id,)).fetchone()
        if not app_row:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"App with id '{app_id}' not found",
            )
        app = dict(app_row)

        # 1. Build inputs from events table
        metrics = get_app_metrics(app_id)

        # Persona ratings fallback from variants if not manually provided
        persona_fallback = 1.0
        rating_row = conn.execute(
            """
            SELECT AVG(pr.rating) AS mean_rating
            FROM personas_ratings pr
            JOIN variants v ON pr.variant_id = v.id
            WHERE v.app_id = ?
            """,
            (app_id,),
        ).fetchone()
        if rating_row and rating_row["mean_rating"] is not None:
            persona_fallback = float(rating_row["mean_rating"])

        # 2. Build the inputs dict
        inputs = {
            "app_id": app_id,
            "visitors": metrics["visitors"],
            "signups": metrics["signups"],
            "price_clicks": metrics["price_clicks"],
            "ad_clicks": metrics["ad_clicks"],
            "replies": metrics["replies"],
            "outreach_replies": metrics["replies"],
            "price": app["price"],
            "reachable_audience": app["reachable_audience"],
            "margin": app["margin"],
            "persona_mean_rating": persona_fallback,
        }

        # 3. Incorporate optional builder-supplied fields
        if body:
            if body.ad_impressions is not None:
                inputs["ad_impressions"] = body.ad_impressions
            if body.messages_sent is not None:
                inputs["messages_sent"] = body.messages_sent
                inputs["outreach_sent"] = body.messages_sent
            if body.market_pull_discussions is not None:
                inputs["market_pull_discussions"] = body.market_pull_discussions
                inputs["market_discussions"] = body.market_pull_discussions
            if body.competitor_count is not None:
                inputs["competitor_count"] = body.competitor_count
            if body.resonance_mean is not None:
                inputs["resonance_mean"] = body.resonance_mean
                inputs["persona_mean_rating"] = body.resonance_mean

        # 4. Compute score
        result = compute_score(inputs)

        # 5. Save the result in the scores table
        score_id = str(uuid.uuid4())
        computed_at = datetime.now(timezone.utc).isoformat()

        conn.execute(
            """
            INSERT INTO scores (
                id, app_id, computed_at, score_low, score_mid, score_high,
                confidence, inputs, revenue_low, revenue_mid, revenue_high,
                value_low, value_mid, value_high
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                score_id,
                app_id,
                computed_at,
                result.get("score_low", 0.0),
                result.get("score_mid", 0.0),
                result.get("score_high", 0.0),
                result.get("confidence", "Low"),
                json.dumps(inputs),
                result.get("revenue_low", 0.0),
                result.get("revenue_mid", 0.0),
                result.get("revenue_high", 0.0),
                result.get("value_low", 0.0),
                result.get("value_mid", 0.0),
                result.get("value_high", 0.0),
            ),
        )

        # 6. Set apps.status to 'scored'
        conn.execute("UPDATE apps SET status = 'scored' WHERE id = ?", (app_id,))
        conn.commit()

        # 7. Return the result plus the inputs used
        result_copy = dict(result)
        result_copy["id"] = score_id
        result_copy["app_id"] = app_id
        result_copy["computed_at"] = computed_at
        result_copy["inputs"] = inputs
        return result_copy
    finally:
        conn.close()
