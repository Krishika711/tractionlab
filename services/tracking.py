import uuid
import sqlite3
from db import get_conn


COOKIE_NAME = "visitor_id"
COOKIE_MAX_AGE = 30 * 24 * 60 * 60  # 30 days in seconds


def get_or_create_visitor(request, response) -> str:
    """Read visitor_id cookie; set a new one if missing. Returns visitor_id."""
    vid = request.cookies.get(COOKIE_NAME)
    if not vid:
        vid = str(uuid.uuid4())
        response.set_cookie(
            key=COOKIE_NAME,
            value=vid,
            max_age=COOKIE_MAX_AGE,
            httponly=True,
            samesite="lax",
        )
    return vid


def log_event(app_id: str, event_type: str, visitor_id: str = None, variant_id: str = None):
    """Write a tracking event to the DB immediately."""
    event_id = str(uuid.uuid4())
    conn = get_conn()
    try:
        conn.execute(
            """INSERT INTO events (id, app_id, variant_id, visitor_id, type)
               VALUES (?, ?, ?, ?, ?)""",
            (event_id, app_id, variant_id, visitor_id, event_type),
        )
        conn.commit()
    finally:
        conn.close()
    return event_id
