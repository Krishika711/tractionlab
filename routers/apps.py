import json
import uuid
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, List
from db import get_conn
# REPLACE WITH BASANT'S MODULE — single import point for generators
from integrations.generators_stub import extract_intake, generate_variants

router = APIRouter(prefix="/apps", tags=["apps"])


class AppCreate(BaseModel):
    owner_id: str
    name: str
    url: Optional[str] = None
    price: float = Field(gt=0)
    reachable_audience: int = Field(ge=0)
    margin: float = Field(default=0.60, gt=0, le=1)


class IntakeBody(BaseModel):
    raw_text: str


def _get_app_or_404(conn, app_id: str):
    row = conn.execute("SELECT * FROM apps WHERE id = ?", (app_id,)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail=f"App '{app_id}' not found")
    return row


@router.post("", status_code=201)
def create_app(body: AppCreate):
    app_id = str(uuid.uuid4())
    conn = get_conn()
    try:
        conn.execute(
            """INSERT INTO apps (id, owner_id, name, url, price, reachable_audience, margin)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (app_id, body.owner_id, body.name, body.url,
             body.price, body.reachable_audience, body.margin),
        )
        conn.commit()
    finally:
        conn.close()
    return {"id": app_id}


@router.post("/{app_id}/intake")
def run_intake(app_id: str, body: IntakeBody):
    conn = get_conn()
    try:
        app = _get_app_or_404(conn, app_id)
        extracted = extract_intake(body.raw_text, app["name"])
        conn.execute(
            """UPDATE apps SET summary=?, target_user=?, features=? WHERE id=?""",
            (extracted["summary"], extracted["target_user"],
             extracted["features"], app_id),
        )
        conn.commit()
    finally:
        conn.close()
    return {"status": "ok", "extracted": extracted}


@router.post("/{app_id}/generate")
def generate(app_id: str):
    conn = get_conn()
    try:
        app = _get_app_or_404(conn, app_id)
        variants = generate_variants(
            app_id, app["name"],
            app["summary"] or "", app["target_user"] or "",
        )
        ids = []
        for v in variants:
            vid = str(uuid.uuid4())
            conn.execute(
                "INSERT INTO variants (id, app_id, kind, content) VALUES (?,?,?,?)",
                (vid, app_id, v["kind"], v["content"]),
            )
            ids.append(vid)
        conn.execute("UPDATE apps SET status='testing' WHERE id=?", (app_id,))
        conn.commit()
    finally:
        conn.close()
    return {"status": "ok", "variant_ids": ids}


@router.get("/{app_id}/listing")
def listing(app_id: str):
    conn = get_conn()
    try:
        _get_app_or_404(conn, app_id)
        score = conn.execute(
            "SELECT * FROM scores WHERE app_id=? ORDER BY computed_at DESC LIMIT 1",
            (app_id,),
        ).fetchone()
        if not score:
            raise HTTPException(status_code=404, detail="No score computed yet")
        metrics_row = conn.execute(
            """SELECT
                COUNT(DISTINCT CASE WHEN type='view'        THEN visitor_id END) AS visitors,
                COUNT(DISTINCT CASE WHEN type='signup'      THEN visitor_id END) AS signups,
                COUNT(CASE        WHEN type='price_click'   THEN 1 END)          AS price_clicks
               FROM events WHERE app_id=?""",
            (app_id,),
        ).fetchone()
        return {
            "app_id": app_id,
            "score_low":    score["score_low"],
            "score_mid":    score["score_mid"],
            "score_high":   score["score_high"],
            "confidence":   score["confidence"],
            "computed_at":  score["computed_at"],
            "revenue_low":  score["revenue_low"],
            "revenue_mid":  score["revenue_mid"],
            "revenue_high": score["revenue_high"],
            "value_low":    score["value_low"],
            "value_mid":    score["value_mid"],
            "value_high":   score["value_high"],
            "raw_metrics": {
                "visitors":     metrics_row["visitors"]     or 0,
                "signups":      metrics_row["signups"]       or 0,
                "price_clicks": metrics_row["price_clicks"]  or 0,
            },
        }
    finally:
        conn.close()


@router.get("/{app_id}/matches")
def app_matches(app_id: str):
    conn = get_conn()
    try:
        _get_app_or_404(conn, app_id)
        rows = conn.execute(
            "SELECT * FROM matches WHERE app_id=? ORDER BY match_score DESC",
            (app_id,),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()
