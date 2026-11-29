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


def resolve_and_set_visitor(
    request: Request,
    response: Response,
    body_visitor_id: Optional[str] = None,
) -> str:
    """
    Resolve visitor_id using priority:
    1. body_visitor_id (if non-empty)
    2. request cookie 'visitor_id'
    3. newly generated uuid4
    Always sets or refreshes the cookie on the response.
    """
    candidate = (body_visitor_id or "").strip()
    if not candidate:
        candidate = request.cookies.get(COOKIE_NAME, "").strip()
    if not candidate:
        candidate = str(uuid.uuid4())

    response.set_cookie(
        key=COOKIE_NAME,
        value=candidate,
        max_age=COOKIE_MAX_AGE,
        httponly=True,
        samesite="lax",
    )
    return candidate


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
            (event_id, str(app_id), variant_id, visitor_id, event_type),
        )
        conn.commit()
    finally:
        conn.close()
    return event_id
