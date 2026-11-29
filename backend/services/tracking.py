import uuid
from typing import Optional
from starlette.requests import Request
from starlette.responses import Response

from db import get_conn

COOKIE_NAME = "visitor_id"
COOKIE_MAX_AGE = 30 * 24 * 60 * 60  # 30 days in seconds


def get_or_create_visitor(request: Request, response: Response) -> str:
    """
    Read visitor_id cookie from request; if missing, generate a new uuid4
    and set it as an HTTP-only cookie with a 30-day lifetime on the response.
    """
    visitor_id = request.cookies.get(COOKIE_NAME)
    if not visitor_id:
        visitor_id = str(uuid.uuid4())
        response.set_cookie(
            key=COOKIE_NAME,
            value=visitor_id,
            max_age=COOKIE_MAX_AGE,
            httponly=True,
            samesite="lax",
        )
    return visitor_id


def log_event(
    app_id: str,
    event_type: str,
    visitor_id: Optional[str] = None,
    variant_id: Optional[str] = None,
    db_path: Optional[str] = None,
) -> str:
    """
    Writes a tracking event immediately to the database.
    """
    event_id = str(uuid.uuid4())
    conn = get_conn(db_path)
    try:
        conn.execute(
            """
            INSERT INTO events (id, app_id, variant_id, visitor_id, type)
            VALUES (?, ?, ?, ?, ?)
            """,
            (event_id, app_id, variant_id, visitor_id, event_type),
        )
        conn.commit()
    finally:
        conn.close()
    return event_id
