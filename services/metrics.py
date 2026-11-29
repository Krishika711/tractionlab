from db import get_conn


def get_app_metrics(app_id: str) -> dict:
    """Return aggregate demand-test metrics for an app.

    Uses COUNT(DISTINCT visitor_id) for unique-visitor counts.
    """
    conn = get_conn()
    try:
        row = conn.execute(
            """SELECT
                COUNT(DISTINCT CASE WHEN type = 'view'        THEN visitor_id END) AS visitors,
                COUNT(DISTINCT CASE WHEN type = 'signup'      THEN visitor_id END) AS signups,
                COUNT(CASE        WHEN type = 'price_click'   THEN 1 END)          AS price_clicks,
                COUNT(CASE        WHEN type = 'ad_click'      THEN 1 END)          AS ad_clicks,
                COUNT(CASE        WHEN type = 'reply'         THEN 1 END)          AS replies
               FROM events
               WHERE app_id = ?""",
            (app_id,),
        ).fetchone()
        return {
            "visitors":     row["visitors"]     or 0,
            "signups":      row["signups"]       or 0,
            "price_clicks": row["price_clicks"]  or 0,
            "ad_clicks":    row["ad_clicks"]     or 0,
            "replies":      row["replies"]       or 0,
        }
    finally:
        conn.close()
