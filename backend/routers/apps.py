import json
import uuid
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field

from db import get_conn
from services.metrics import get_app_metrics

# REPLACE WITH BASANT'S MODULE — single import point for generators
from integrations.generators_stub import extract_intake, generate_variants
# REPLACE WITH SAANVI'S MODULE — single import point for matching
from integrations.scoring_stub import rank_matches

router = APIRouter(prefix="/apps", tags=["apps"])


class AppCreate(BaseModel):
    owner_id: str
    name: str
    url: Optional[str] = None
    summary: Optional[str] = None
    target_user: Optional[str] = None
    features: Optional[Any] = None
    price: float = Field(gt=0, description="Price must be greater than 0")
    reachable_audience: int = Field(default=0, ge=0)
    margin: float = Field(default=0.60, gt=0, le=1)
    status: Optional[str] = "draft"


class IntakeRequest(BaseModel):
    raw_text: Optional[str] = None
    description: Optional[str] = None
    url: Optional[str] = None


def get_app_or_404(conn, app_id: str) -> dict:
    row = conn.execute("SELECT * FROM apps WHERE id = ?", (app_id,)).fetchone()
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"App with id '{app_id}' not found",
        )
    return dict(row)


@router.post("", status_code=status.HTTP_201_CREATED)
def create_app(body: AppCreate):
    conn = get_conn()
    try:
        app_id = str(uuid.uuid4())
        features_json = None
        if body.features is not None:
            if isinstance(body.features, (list, dict)):
                features_json = json.dumps(body.features)
            else:
                features_json = str(body.features)

        conn.execute(
            """
            INSERT INTO apps (
                id, owner_id, name, url, summary, target_user,
                features, price, reachable_audience, margin, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                app_id,
                body.owner_id,
                body.name,
                body.url,
                body.summary,
                body.target_user,
                features_json,
                body.price,
                body.reachable_audience,
                body.margin,
                body.status or "draft",
            ),
        )
        conn.commit()
        return {"id": app_id}
    finally:
        conn.close()


@router.post("/{app_id}/intake")
def run_intake(app_id: str, body: IntakeRequest):
    conn = get_conn()
    try:
        app = get_app_or_404(conn, app_id)
        raw_text = body.raw_text or body.description or body.url or ""
        extracted = extract_intake(raw_text, app["name"])

        conn.execute(
            """
            UPDATE apps
            SET summary = ?, target_user = ?, features = ?
            WHERE id = ?
            """,
            (
                extracted["summary"],
                extracted["target_user"],
                extracted["features"],
                app_id,
            ),
        )
        conn.commit()
        return {
            "id": app_id,
            "status": "ok",
            "extracted": extracted,
        }
    finally:
        conn.close()


@router.post("/{app_id}/generate")
def run_generate(app_id: str):
    conn = get_conn()
    try:
        app = get_app_or_404(conn, app_id)
        variants = generate_variants(
            app_id=app_id,
            app_name=app["name"],
            summary=app["summary"] or "",
            target_user=app["target_user"] or "",
        )

        variant_ids = []
        for v in variants:
            var_id = str(uuid.uuid4())
            conn.execute(
                """
                INSERT INTO variants (id, app_id, kind, content, resonance_mean)
                VALUES (?, ?, ?, ?, ?)
                """,
                (
                    var_id,
                    app_id,
                    v["kind"],
                    v["content"],
                    v.get("resonance_mean"),
                ),
            )
            variant_ids.append(var_id)

        conn.execute("UPDATE apps SET status = 'testing' WHERE id = ?", (app_id,))
        conn.commit()
        return {
            "status": "ok",
            "variant_ids": variant_ids,
        }
    finally:
        conn.close()


@router.get("/{app_id}/metrics")
def get_metrics(app_id: str):
    conn = get_conn()
    try:
        app = get_app_or_404(conn, app_id)
        raw_metrics = get_app_metrics(app_id)
        return {
            "app_id": app_id,
            "status": app["status"],
            "visitors": raw_metrics["visitors"],
            "signups": raw_metrics["signups"],
            "price_clicks": raw_metrics["price_clicks"],
            "ad_clicks": raw_metrics["ad_clicks"],
            "replies": raw_metrics["replies"],
            "metrics": raw_metrics,
        }
    finally:
        conn.close()


@router.get("/{app_id}/listing")
def get_listing(app_id: str):
    conn = get_conn()
    try:
        app = get_app_or_404(conn, app_id)
        score_row = conn.execute(
            """
            SELECT * FROM scores
            WHERE app_id = ?
            ORDER BY computed_at DESC
            LIMIT 1
            """,
            (app_id,),
        ).fetchone()

        if not score_row:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"No verified score found for app '{app_id}'",
            )

        raw_metrics = get_app_metrics(app_id)

        return {
            "app_id": app_id,
            "name": app["name"],
            "url": app["url"],
            "summary": app["summary"],
            "target_user": app["target_user"],
            "price": app["price"],
            "reachable_audience": app["reachable_audience"],
            "margin": app["margin"],
            "status": app["status"],
            "score_low": score_row["score_low"],
            "score_mid": score_row["score_mid"],
            "score_high": score_row["score_high"],
            "confidence": score_row["confidence"],
            "computed_at": score_row["computed_at"],
            "revenue_low": score_row["revenue_low"],
            "revenue_mid": score_row["revenue_mid"],
            "revenue_high": score_row["revenue_high"],
            "value_low": score_row["value_low"],
            "value_mid": score_row["value_mid"],
            "value_high": score_row["value_high"],
            "raw_metrics": raw_metrics,
        }
    finally:
        conn.close()


@router.get("/{app_id}/matches")
def get_app_matches(app_id: str):
    conn = get_conn()
    try:
        app = get_app_or_404(conn, app_id)
        score_row = conn.execute(
            """
            SELECT score_mid, value_mid
            FROM scores
            WHERE app_id = ?
            ORDER BY computed_at DESC
            LIMIT 1
            """,
            (app_id,),
        ).fetchone()

        score_mid = score_row["score_mid"] if score_row else 0.0
        value_mid = score_row["value_mid"] if score_row else 0.0

        needs_rows = conn.execute("SELECT * FROM buyers_needs").fetchall()
        if not needs_rows:
            return []

        app_item = {
            "id": app["id"],
            "text": f"{app['name']} {app.get('summary') or ''} {app.get('features') or ''}",
            "score_mid": score_mid,
            "value_mid": value_mid,
        }

        matches_list = []
        for n in needs_rows:
            need_dict = dict(n)
            ranked = rank_matches(need_dict, [app_item])
            if ranked:
                match_data = ranked[0]
                matches_list.append({
                    "id": match_data.get("id", str(uuid.uuid4())),
                    "app_id": app_id,
                    "need_id": need_dict["id"],
                    "match_score": match_data["match_score"],
                    "similarity": match_data.get("similarity", 0.0),
                    "budget_fit": match_data.get("budget_fit", 0.0),
                    "need_text": need_dict["text"],
                    "category": need_dict.get("category"),
                })

        matches_list.sort(key=lambda m: m["match_score"], reverse=True)
        return matches_list
    finally:
        conn.close()
