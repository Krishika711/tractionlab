import json
import uuid
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, HTTPException, Query, status
from pydantic import BaseModel, Field

from db import get_conn
from integrations.generators import (
    LLMServiceError,
    UnsafeURLError,
    extract_intake,
    generate_marketing,
    run_resonance,
)
from scoring.matching import rank_apps_for_need, rank_needs_for_app
from services.metrics import get_detailed_metrics
from routers.scoring import get_latest_demand_score

router = APIRouter(prefix="/apps", tags=["apps"])


def serialize_app(row: Any) -> Dict[str, Any]:
    raw_features = row["features"] if "features" in row.keys() else None
    if isinstance(raw_features, str):
        try:
            features = json.loads(raw_features)
        except Exception:
            features = [raw_features]
    elif isinstance(raw_features, list):
        features = raw_features
    else:
        features = []

    return {
        "id": str(row["id"]),
        "owner_id": str(row["owner_id"]) if row["owner_id"] else "user-builder-1",
        "name": str(row["name"]),
        "url": str(row["url"]) if row["url"] else "",
        "summary": str(row["summary"]) if row["summary"] else "",
        "target_user": str(row["target_user"]) if row["target_user"] else "",
        "features": features,
        "price": float(row["price"]) if row["price"] is not None else 499.0,
        "reachable_audience": int(row["reachable_audience"]) if row["reachable_audience"] is not None else 5000,
        "margin": float(row["margin"]) if row["margin"] is not None else 0.60,
        "status": str(row["status"]) if row["status"] else "draft",
        "category": str(row["category"]) if "category" in row.keys() and row["category"] else "Productivity & SaaS",
        "created_at": str(row["created_at"]) if "created_at" in row.keys() and row["created_at"] else "",
    }


def get_app_or_404(conn, app_id: str) -> dict:
    row = conn.execute("SELECT * FROM apps WHERE id = ?", (str(app_id),)).fetchone()
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"App with id '{app_id}' not found",
        )
    return dict(row)


class AppCreate(BaseModel):
    owner_id: Optional[str] = "user-builder-1"
    name: str
    url: Optional[str] = ""
    summary: Optional[str] = ""
    target_user: Optional[str] = ""
    features: Optional[Any] = []
    price: Optional[float] = 499.0
    reachable_audience: Optional[int] = 5000
    margin: Optional[float] = 0.60
    status: Optional[str] = "draft"
    category: Optional[str] = "Productivity & SaaS"


class AppPatch(BaseModel):
    name: Optional[str] = None
    url: Optional[str] = None
    summary: Optional[str] = None
    target_user: Optional[str] = None
    features: Optional[Any] = None
    price: Optional[float] = None
    reachable_audience: Optional[int] = None
    margin: Optional[float] = None
    status: Optional[str] = None
    category: Optional[str] = None


class IntakeRequest(BaseModel):
    url: Optional[str] = None
    description: Optional[str] = None
    raw_text: Optional[str] = None


@router.post("", status_code=status.HTTP_201_CREATED)
def create_app(body: AppCreate):
    conn = get_conn()
    try:
        app_id = str(uuid.uuid4())
        features_json = json.dumps(body.features if isinstance(body.features, list) else [])

        conn.execute(
            """
            INSERT INTO apps (
                id, owner_id, name, url, summary, target_user,
                features, price, reachable_audience, margin, status, category
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                app_id,
                body.owner_id or "user-builder-1",
                body.name,
                body.url or "",
                body.summary or "",
                body.target_user or "",
                features_json,
                body.price if body.price is not None else 499.0,
                body.reachable_audience if body.reachable_audience is not None else 5000,
                body.margin if body.margin is not None else 0.60,
                body.status or "draft",
                body.category or "Productivity & SaaS",
            ),
        )
        conn.commit()

        row = conn.execute("SELECT * FROM apps WHERE id = ?", (app_id,)).fetchone()
        return serialize_app(row)
    finally:
        conn.close()


@router.get("")
def list_apps(
    owner_id: Optional[str] = None,
    status: Optional[str] = None,
    include_score: bool = Query(default=False),
):
    conn = get_conn()
    try:
        query = "SELECT * FROM apps WHERE 1=1"
        params: List[Any] = []
        if owner_id:
            query += " AND owner_id = ?"
            params.append(owner_id)
        if status:
            query += " AND status = ?"
            params.append(status)
        query += " ORDER BY created_at DESC, rowid DESC"

        rows = conn.execute(query, params).fetchall()
        result = []
        for r in rows:
            app_dict = serialize_app(r)
            if include_score:
                app_dict["score"] = get_latest_demand_score(conn, app_dict["id"])
            result.append(app_dict)
        return result
    finally:
        conn.close()


@router.get("/{app_id}")
def get_app(app_id: str):
    conn = get_conn()
    try:
        row = conn.execute("SELECT * FROM apps WHERE id = ?", (str(app_id),)).fetchone()
        if not row:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"App with id '{app_id}' not found",
            )
        return serialize_app(row)
    finally:
        conn.close()


@router.patch("/{app_id}")
def update_app(app_id: str, body: AppPatch):
    conn = get_conn()
    try:
        app = get_app_or_404(conn, app_id)
        updates = []
        params = []

        if body.name is not None:
            updates.append("name = ?")
            params.append(body.name)
        if body.url is not None:
            updates.append("url = ?")
            params.append(body.url)
        if body.summary is not None:
            updates.append("summary = ?")
            params.append(body.summary)
        if body.target_user is not None:
            updates.append("target_user = ?")
            params.append(body.target_user)
        if body.features is not None:
            updates.append("features = ?")
            params.append(json.dumps(body.features if isinstance(body.features, list) else [body.features]))
        if body.price is not None:
            updates.append("price = ?")
            params.append(body.price)
        if body.reachable_audience is not None:
            updates.append("reachable_audience = ?")
            params.append(body.reachable_audience)
        if body.margin is not None:
            updates.append("margin = ?")
            params.append(body.margin)
        if body.status is not None:
            updates.append("status = ?")
            params.append(body.status)
        if body.category is not None:
            updates.append("category = ?")
            params.append(body.category)

        if updates:
            params.append(str(app_id))
            conn.execute(f"UPDATE apps SET {', '.join(updates)} WHERE id = ?", params)
            conn.commit()

        row = conn.execute("SELECT * FROM apps WHERE id = ?", (str(app_id),)).fetchone()
        return serialize_app(row)
    finally:
        conn.close()


@router.post("/intake")
def extract_intake_only(body: IntakeRequest):
    url = body.url
    description = body.description or body.raw_text

    try:
        extracted = extract_intake(url=url, description=description)
    except UnsafeURLError as ue:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ue),
        )
    except LLMServiceError as le:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(le),
        )
    return extracted


@router.post("/{app_id}/intake")
def run_intake(app_id: str, body: IntakeRequest):
    conn = get_conn()
    try:
        app = get_app_or_404(conn, app_id)
        url = body.url
        description = body.description or body.raw_text

        try:
            extracted = extract_intake(url=url, description=description)
        except UnsafeURLError as ue:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(ue),
            )
        except LLMServiceError as le:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=str(le),
            )

        features_json = json.dumps(extracted["features"])
        conn.execute(
            """
            UPDATE apps
            SET name = ?, category = ?, summary = ?, target_user = ?,
                features = ?, price = ?, reachable_audience = ?, margin = ?
            WHERE id = ?
            """,
            (
                extracted["name"],
                extracted["category"],
                extracted["summary"],
                extracted["target_user"],
                features_json,
                extracted["price"],
                extracted["reachable_audience"],
                extracted["margin"],
                str(app_id),
            ),
        )
        conn.commit()

        return extracted
    finally:
        conn.close()


@router.post("/{app_id}/generate")
def run_generate(app_id: str):
    conn = get_conn()
    try:
        app = get_app_or_404(conn, app_id)
        try:
            mktg = generate_marketing(app)
        except LLMServiceError as le:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=str(le),
            )

        # Replace older variants for that app
        conn.execute("DELETE FROM variants WHERE app_id = ?", (str(app_id),))

        # Insert Landing variant
        conn.execute(
            "INSERT INTO variants (id, app_id, kind, content) VALUES (?, ?, 'landing', ?)",
            (str(uuid.uuid4()), str(app_id), json.dumps(mktg["landing"])),
        )

        # Insert Ad variants (storing frontend ad id inside content JSON)
        for ad in mktg["ads"]:
            ad_id = str(ad.get("id") or uuid.uuid4())
            ad["id"] = ad_id
            conn.execute(
                "INSERT INTO variants (id, app_id, kind, content) VALUES (?, ?, 'ad', ?)",
                (str(uuid.uuid4()), str(app_id), json.dumps(ad)),
            )

        # Insert Community Posts
        for post in mktg["community_posts"]:
            conn.execute(
                "INSERT INTO variants (id, app_id, kind, content) VALUES (?, ?, 'post', ?)",
                (str(uuid.uuid4()), str(app_id), json.dumps(post)),
            )

        conn.execute("UPDATE apps SET status = 'testing' WHERE id = ?", (str(app_id),))
        conn.commit()

        return mktg
    finally:
        conn.close()


@router.post("/{app_id}/resonance")
def run_resonance_endpoint(app_id: str):
    conn = get_conn()
    try:
        app = get_app_or_404(conn, app_id)

        # Fetch saved ad variants
        ad_rows = conn.execute(
            "SELECT id, content FROM variants WHERE app_id = ? AND kind = 'ad'",
            (str(app_id),),
        ).fetchall()

        ads: List[Dict[str, Any]] = []
        variant_db_ids: Dict[str, str] = {}
        for r in ad_rows:
            try:
                ad_obj = json.loads(r["content"])
                ads.append(ad_obj)
                variant_db_ids[ad_obj.get("id", str(r["id"]))] = str(r["id"])
            except Exception:
                pass

        if not ads:
            # Fallback ads if generate hasn't been run yet
            ads = [
                {"id": "ad-variant-1", "headline": app["name"], "supporting_copy": app.get("summary", "")},
                {"id": "ad-variant-2", "headline": f"Why {app['name']}?", "supporting_copy": "Empirical pre-launch demand testing"},
                {"id": "ad-variant-3", "headline": f"Try {app['name']}", "supporting_copy": "Zero risk validation"},
            ]

        try:
            all_ratings, variant_means = run_resonance(app, ads)
        except LLMServiceError as le:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail=str(le),
            )

        # Clear older ratings for this app's variants
        conn.execute(
            """
            DELETE FROM personas_ratings
            WHERE variant_id IN (SELECT id FROM variants WHERE app_id = ?)
            """,
            (str(app_id),),
        )

        for pr in all_ratings:
            pr_id = str(uuid.uuid4())
            var_key = pr.get("variant_id", "")
            target_variant_id = variant_db_ids.get(var_key, str(app_id))
            pr["id"] = pr_id
            pr["variant_id"] = target_variant_id
            conn.execute(
                """
                INSERT INTO personas_ratings (id, variant_id, persona, persona_role, rating, reason)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    pr_id,
                    target_variant_id,
                    pr.get("persona", ""),
                    pr.get("persona_role", ""),
                    pr.get("rating", 7),
                    pr.get("reason", ""),
                ),
            )

        # Update variants resonance_mean
        for var_key, mean_val in variant_means.items():
            if var_key in variant_db_ids:
                conn.execute(
                    "UPDATE variants SET resonance_mean = ? WHERE id = ?",
                    (mean_val, variant_db_ids[var_key]),
                )

        conn.commit()
        return all_ratings
    finally:
        conn.close()


@router.get("/{app_id}/generated")
def get_generated(app_id: str):
    conn = get_conn()
    try:
        get_app_or_404(conn, app_id)

        # Landing
        landing_row = conn.execute(
            "SELECT content FROM variants WHERE app_id = ? AND kind = 'landing' ORDER BY rowid DESC LIMIT 1",
            (str(app_id),),
        ).fetchone()
        landing_content = json.loads(landing_row["content"]) if landing_row and landing_row["content"] else None

        # Ads
        ad_rows = conn.execute(
            "SELECT content FROM variants WHERE app_id = ? AND kind = 'ad' ORDER BY rowid ASC",
            (str(app_id),),
        ).fetchall()
        ads = [json.loads(r["content"]) for r in ad_rows if r["content"]]

        # Community Posts
        post_rows = conn.execute(
            "SELECT content FROM variants WHERE app_id = ? AND kind = 'post' ORDER BY rowid ASC",
            (str(app_id),),
        ).fetchall()
        posts = [json.loads(r["content"]) for r in post_rows if r["content"]]

        # Personas
        persona_rows = conn.execute(
            """
            SELECT pr.id, pr.variant_id, pr.persona, pr.persona_role, pr.rating, pr.reason
            FROM personas_ratings pr
            JOIN variants v ON pr.variant_id = v.id
            WHERE v.app_id = ?
            ORDER BY pr.rowid ASC
            """,
            (str(app_id),),
        ).fetchall()
        personas = [
            {
                "id": str(r["id"]),
                "variant_id": str(r["variant_id"]),
                "persona": str(r["persona"]),
                "persona_role": str(r["persona_role"] or ""),
                "rating": int(r["rating"]),
                "reason": str(r["reason"]),
            }
            for r in persona_rows
        ]

        return {
            "landing": landing_content,
            "ads": ads,
            "community_posts": posts,
            "personas": personas,
        }
    finally:
        conn.close()


@router.get("/{app_id}/metrics")
def get_metrics_endpoint(app_id: str):
    conn = get_conn()
    try:
        get_app_or_404(conn, app_id)
        return get_detailed_metrics(str(app_id))
    finally:
        conn.close()


@router.get("/{app_id}/listing")
def get_listing(app_id: str):
    conn = get_conn()
    try:
        app_dict = serialize_app(get_app_or_404(conn, app_id))
        score_dict = get_latest_demand_score(conn, app_id)
        if not score_dict:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"No verified score found for app '{app_id}'",
            )
        return {
            "app": app_dict,
            "score": score_dict,
        }
    finally:
        conn.close()


@router.get("/{app_id}/matches")
def get_app_matches(app_id: str):
    conn = get_conn()
    try:
        app_raw = get_app_or_404(conn, app_id)
        app_dict = serialize_app(app_raw)
        latest_score = get_latest_demand_score(conn, app_id)

        needs_rows = conn.execute("SELECT * FROM buyers_needs ORDER BY created_at DESC").fetchall()
        if not needs_rows:
            return []

        app_item = {
            "id": str(app_dict["id"]),
            "text": f"{app_dict['name']} {app_dict['summary']} {' '.join(app_dict['features'])}",
            "score_mid": latest_score["score_mid"] if latest_score else 0.0,
            "value_mid": latest_score["value_mid"] if latest_score else 0.0,
        }

        needs_list = [dict(n) for n in needs_rows]
        ranked_matches = rank_needs_for_app(app_item, needs_list)

        results = []
        for m in ranked_matches:
            match_id = str(m.get("id") or uuid.uuid4())
            results.append({
                "id": match_id,
                "app_id": str(app_dict["id"]),
                "need_id": str(m["need_id"]),
                "match_score": float(m["match_score"]),
                "similarity": float(m.get("similarity", 0.0)),
                "budget_fit": float(m.get("budget_fit", 0.0)),
                "app": app_dict,
                "score": latest_score,
                "created_at": m.get("created_at") or "",
            })

        return results
    finally:
        conn.close()
