from datetime import datetime, timezone
import uuid
from typing import Optional
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

from db import get_conn

# REPLACE WITH SAANVI'S MODULE — single import point for matching
from integrations.scoring_stub import rank_matches

router = APIRouter(tags=["needs"])


class NeedCreate(BaseModel):
    buyer_id: Optional[str] = None
    text: str
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    category: Optional[str] = None


@router.post("/needs", status_code=status.HTTP_201_CREATED)
def create_need(body: NeedCreate):
    conn = get_conn()
    try:
        need_id = str(uuid.uuid4())
        conn.execute(
            """
            INSERT INTO buyers_needs (id, buyer_id, text, budget_min, budget_max, category)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                need_id,
                body.buyer_id,
                body.text,
                body.budget_min,
                body.budget_max,
                body.category,
            ),
        )
        conn.commit()
        return {"id": need_id}
    finally:
        conn.close()


@router.get("/needs/{need_id}/matches")
def get_need_matches(need_id: str):
    conn = get_conn()
    try:
        need_row = conn.execute("SELECT * FROM buyers_needs WHERE id = ?", (need_id,)).fetchone()
        if not need_row:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Need with id '{need_id}' not found",
            )
        need = dict(need_row)

        app_rows = conn.execute(
            """
            SELECT a.id, a.name, a.summary, a.features, s.score_mid, s.value_mid
            FROM apps a
            JOIN scores s ON s.app_id = a.id
            WHERE a.status IN ('scored', 'listed', 'testing')
            GROUP BY a.id
            """
        ).fetchall()

        app_candidates = []
        for r in app_rows:
            app_dict = dict(r)
            text = f"{app_dict.get('name') or ''} {app_dict.get('summary') or ''} {app_dict.get('features') or ''}"
            app_candidates.append({
                "id": app_dict["id"],
                "text": text,
                "score_mid": app_dict.get("score_mid") or 0.0,
                "value_mid": app_dict.get("value_mid") or 0.0,
            })

        ranked = rank_matches(need, app_candidates)

        # Store matches in database
        for m in ranked:
            match_id = str(uuid.uuid4())
            now_iso = datetime.now(timezone.utc).isoformat()
            conn.execute(
                """
                INSERT OR REPLACE INTO matches (id, app_id, need_id, match_score, created_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (match_id, m["app_id"], need_id, m["match_score"], now_iso),
            )
        conn.commit()

        return ranked
    finally:
        conn.close()
