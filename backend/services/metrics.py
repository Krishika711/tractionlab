from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional
from db import get_conn


def get_app_metrics(app_id: str, db_path: Optional[str] = None) -> Dict[str, int]:
    """
    Returns aggregate metrics for an app:
    {visitors, signups, price_clicks, ad_clicks, replies}
    Uses COUNT(DISTINCT visitor_id) for unique visitors.
    """
    conn = get_conn(db_path)
    try:
        row = conn.execute(
            """
            SELECT
                COUNT(DISTINCT CASE WHEN visitor_id IS NOT NULL THEN visitor_id END) AS visitors,
                COUNT(DISTINCT CASE WHEN type = 'signup' THEN visitor_id END) AS signups,
                COUNT(CASE WHEN type = 'price_click' THEN 1 END) AS price_clicks,
                COUNT(CASE WHEN type = 'ad_click' THEN 1 END) AS ad_clicks,
                COUNT(CASE WHEN type = 'reply' THEN 1 END) AS replies
            FROM events
            WHERE app_id = ?
            """,
            (str(app_id),),
        ).fetchone()

        if not row:
            return {
                "visitors": 0,
                "signups": 0,
                "price_clicks": 0,
                "ad_clicks": 0,
                "replies": 0,
            }

        return {
            "visitors": row["visitors"] or 0,
            "signups": row["signups"] or 0,
            "price_clicks": row["price_clicks"] or 0,
            "ad_clicks": row["ad_clicks"] or 0,
            "replies": row["replies"] or 0,
        }
    finally:
        conn.close()


def get_detailed_metrics(app_id: str, db_path: Optional[str] = None) -> Dict[str, Any]:
    """
    Detailed metrics for builder dashboard polling:
    {visitors, signups, price_clicks, ad_clicks, replies, waitlist_rate, price_click_rate, daily, recent_events}
    """
    conn = get_conn(db_path)
    try:
        basic = get_app_metrics(app_id, db_path=db_path)
        visitors = basic["visitors"]
        signups = basic["signups"]
        price_clicks = basic["price_clicks"]

        waitlist_rate = round(signups / max(1, visitors), 4) if visitors > 0 else 0.0
        price_click_rate = round(price_clicks / max(1, signups), 4) if signups > 0 else 0.0

        # Build 14-day timeline
        today = datetime.now(timezone.utc).date()
        daily_dict: Dict[str, Dict[str, int]] = {}
        for i in range(13, -1, -1):
            d_str = (today - timedelta(days=i)).isoformat()
            daily_dict[d_str] = {"date": d_str, "views": 0, "signups": 0, "price_clicks": 0}

        fourteen_days_ago = (today - timedelta(days=14)).isoformat()
        daily_rows = conn.execute(
            """
            SELECT date(created_at) AS event_date, type, COUNT(*) AS count
            FROM events
            WHERE app_id = ? AND date(created_at) >= ?
            GROUP BY event_date, type
            """,
            (str(app_id), fourteen_days_ago),
        ).fetchall()

        for r in daily_rows:
            d_str = r["event_date"]
            if d_str in daily_dict:
                etype = r["type"]
                cnt = r["count"]
                if etype == "view":
                    daily_dict[d_str]["views"] = cnt
                elif etype == "signup":
                    daily_dict[d_str]["signups"] = cnt
                elif etype == "price_click":
                    daily_dict[d_str]["price_clicks"] = cnt

        daily_list = list(daily_dict.values())

        # Recent events (last 20)
        recent_rows = conn.execute(
            """
            SELECT id, app_id, variant_id, visitor_id, type, created_at
            FROM events
            WHERE app_id = ?
            ORDER BY created_at DESC, rowid DESC
            LIMIT 20
            """,
            (str(app_id),),
        ).fetchall()

        recent_events = []
        for r in recent_rows:
            recent_events.append({
                "id": str(r["id"]),
                "app_id": str(r["app_id"]),
                "variant_id": str(r["variant_id"]) if r["variant_id"] else None,
                "visitor_id": str(r["visitor_id"]) if r["visitor_id"] else "unknown",
                "type": r["type"],
                "created_at": r["created_at"],
            })

        return {
            "visitors": visitors,
            "signups": signups,
            "price_clicks": price_clicks,
            "ad_clicks": basic["ad_clicks"],
            "replies": basic["replies"],
            "waitlist_rate": waitlist_rate,
            "price_click_rate": price_click_rate,
            "daily": daily_list,
            "recent_events": recent_events,
        }
    finally:
        conn.close()
