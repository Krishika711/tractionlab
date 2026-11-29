import uuid
import json
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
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


@router.post("/needs", status_code=201)
def create_need(body: NeedCreate):
    need_id = str(uuid.uuid4())
    conn = get_conn()
    try:
        conn.execute(
            "INSERT INTO buyers_needs (id,buyer_id,text,budget_min,budget_max,category) VALUES (?,?,?,?,?,?)",
            (need_id, body.buyer_id, body.text, body.budget_min, body.budget_max, body.category),
        )
        conn.commit()
    finally:
        conn.close()
    return {"id": need_id}


@router.get("/needs/{need_id}/matches")
def matches_for_need(need_id: str):
    conn = get_conn()
    try:
        need = conn.execute("SELECT * FROM buyers_needs WHERE id=?", (need_id,)).fetchone()
        if not need:
            raise HTTPException(status_code=404, detail=f"Need '{need_id}' not found")
        # Fetch scored apps
        apps = conn.execute(
            """SELECT a.id, a.name||' '||COALESCE(a.summary,'') AS text,
                      s.score_mid, s.value_mid
               FROM apps a
               JOIN scores s ON s.app_id = a.id
               WHERE a.status IN ('scored','listed')
               GROUP BY a.id""",
        ).fetchall()
        app_list = [dict(a) for a in apps]
        ranked = rank_matches(dict(need), app_list)
        # Persist matches
        for m in ranked:
            mid = str(uuid.uuid4())
            conn.execute(
                "INSERT OR REPLACE INTO matches (id,app_id,need_id,match_score) VALUES (?,?,?,?)",
                (mid, m["app_id"], need_id, m["match_score"]),
            )
        conn.commit()
    finally:
        conn.close()
    return ranked


@router.get("/apps/{app_id}/matches")
def matches_for_app(app_id: str):
    conn = get_conn()
    try:
        app_row = conn.execute("SELECT * FROM apps WHERE id=?", (app_id,)).fetchone()
        if not app_row:
            raise HTTPException(status_code=404, detail=f"App '{app_id}' not found")
        needs = conn.execute("SELECT * FROM buyers_needs").fetchall()
        app_entry = {
            "id": app_row["id"],
            "text": (app_row["name"] or "") + " " + (app_row["summary"] or ""),
            "score_mid": 0,
            "value_mid": 0,
        }
        score_row = conn.execute(
            "SELECT score_mid, value_mid FROM scores WHERE app_id=? ORDER BY computed_at DESC LIMIT 1",
            (app_id,),
        ).fetchone()
        if score_row:
            app_entry["score_mid"] = score_row["score_mid"] or 0
            app_entry["value_mid"] = score_row["value_mid"] or 0

        results = []
        for need in needs:
            ranked = rank_matches(dict(need), [app_entry])
            if ranked:
                results.append({**ranked[0], "need_id": need["id"], "need_text": need["text"]})
        results.sort(key=lambda x: x["match_score"], reverse=True)
    finally:
        conn.close()
    return results
